import { PROFILE_CONFIG } from '../config.ts'

const GITHUB_GRAPHQL_URL = 'https://api.github.com/graphql'
const GITHUB_REST_URL = 'https://api.github.com'

export type ContributionDay = {
  date: string
  count: number
}

export type LanguageUsage = {
  name: string
  bytes: number
  share: number
  color: string
}

export type RepoSummary = {
  nameWithOwner: string
  name: string
  owner: string
  description: string
  url: string
  stars: number
  forks: number
  language: { name: string; color: string }
}

export type GithubData = {
  login: string
  source: 'graphql' | 'rest' | 'fallback'
  followers: number
  publicRepoCount: number
  totalRepoCount: number
  totalContributionsPastYear: number
  currentStreakDays: number
  longestStreakDays: number
  dailyCounts: ContributionDay[]
  languages: LanguageUsage[]
  repos: RepoSummary[]
}

export async function fetchGithubData(): Promise<GithubData> {
  const token = process.env.PROFILE_PAT || process.env.GITHUB_TOKEN
  const login = PROFILE_CONFIG.username

  if (token) {
    try {
      return await fetchViaGraphql(login, token)
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error)
      console.warn(`GraphQL fetch failed (${msg}), falling back to REST...`)
    }
  }

  try {
    return await fetchViaPublicRest(login)
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    console.warn(`REST fetch failed (${msg}), using local fallback snapshot.`)
    return buildFallbackData(login)
  }
}

async function fetchViaGraphql(login: string, token: string): Promise<GithubData> {
  const repoAliases = PROFILE_CONFIG.featuredRepos
    .map((repo, idx) => {
      const [owner, name] = repo.nameWithOwner.split('/')
      return `repo_${idx}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) {
        nameWithOwner
        name
        owner { login }
        description
        url
        stargazerCount
        forkCount
        primaryLanguage { name color }
      }`
    })
    .join('\n')

  const query = `
    query($login: String!) {
      user(login: $login) {
        login
        followers { totalCount }
        publicRepos: repositories(ownerAffiliations: OWNER, privacy: PUBLIC) { totalCount }
        allRepos: repositories(ownerAffiliations: OWNER, first: 100, isFork: false, orderBy: { field: UPDATED_AT, direction: DESC }) {
          totalCount
          nodes {
            languages(first: 6, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node { name color }
              }
            }
          }
        }
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
      ${repoAliases}
    }
  `

  const res = await fetch(GITHUB_GRAPHQL_URL, {
    method: 'POST',
    headers: {
      authorization: `bearer ${token}`,
      'content-type': 'application/json',
      'user-agent': `${login}-profile-generator`,
    },
    body: JSON.stringify({ query, variables: { login } }),
  })

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`)
  }

  const json = (await res.json()) as {
    data?: Record<string, unknown>
    errors?: { message: string }[]
  }
  if (json.errors?.length || !json.data?.user) {
    throw new Error(json.errors?.map((e) => e.message).join('; ') || 'No user data')
  }

  const user = json.data.user as {
    login: string
    followers: { totalCount: number }
    publicRepos: { totalCount: number }
    allRepos: {
      totalCount: number
      nodes: {
        languages: {
          edges: { size: number; node: { name: string; color: string | null } }[]
        }
      }[]
    }
    contributionsCollection: {
      contributionCalendar: {
        totalContributions: number
        weeks: { contributionDays: { date: string; contributionCount: number }[] }[]
      }
    }
  }

  const dailyCounts: ContributionDay[] = user.contributionsCollection.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .map((d) => ({ date: d.date, count: d.contributionCount }))

  const { currentStreakDays, longestStreakDays } = computeStreaks(dailyCounts)
  const languages = aggregateLanguages(user.allRepos.nodes)

  const repos: RepoSummary[] = PROFILE_CONFIG.featuredRepos.map((cfg, idx) => {
    const raw = json.data?.[`repo_${idx}`] as
      | {
          nameWithOwner: string
          name: string
          owner: { login: string }
          description: string | null
          url: string
          stargazerCount: number
          forkCount: number
          primaryLanguage: { name: string; color: string | null } | null
        }
      | null
      | undefined

    const [fallbackOwner, fallbackName] = cfg.nameWithOwner.split('/')
    return {
      nameWithOwner: raw?.nameWithOwner ?? cfg.nameWithOwner,
      name: raw?.name ?? fallbackName,
      owner: raw?.owner?.login ?? fallbackOwner,
      description: raw?.description?.trim() || cfg.fallbackDescription,
      url: raw?.url ?? `https://github.com/${cfg.nameWithOwner}`,
      stars: raw?.stargazerCount ?? 0,
      forks: raw?.forkCount ?? 0,
      language: {
        name: raw?.primaryLanguage?.name ?? cfg.fallbackLanguage.name,
        color: raw?.primaryLanguage?.color ?? cfg.fallbackLanguage.color,
      },
    }
  })

  return {
    login: user.login,
    source: 'graphql',
    followers: user.followers.totalCount,
    publicRepoCount: user.publicRepos.totalCount,
    totalRepoCount: user.allRepos.totalCount,
    totalContributionsPastYear:
      user.contributionsCollection.contributionCalendar.totalContributions,
    currentStreakDays,
    longestStreakDays,
    dailyCounts,
    languages,
    repos,
  }
}

async function fetchViaPublicRest(login: string): Promise<GithubData> {
  const headers = {
    accept: 'application/vnd.github+json',
    'user-agent': `${login}-profile-generator`,
  }

  const userRes = await fetch(`${GITHUB_REST_URL}/users/${login}`, { headers })
  if (!userRes.ok) throw new Error(`User REST ${userRes.status}`)
  const userJson = (await userRes.json()) as {
    login: string
    followers: number
    public_repos: number
  }

  const reposListRes = await fetch(
    `${GITHUB_REST_URL}/users/${login}/repos?per_page=100&type=owner`,
    { headers },
  )
  const reposList = reposListRes.ok
    ? ((await reposListRes.json()) as { language: string | null; fork: boolean }[])
    : []

  const langCounts = new Map<string, number>()
  for (const r of reposList) {
    if (r.fork || !r.language) continue
    langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1)
  }
  const totalLangRepos = [...langCounts.values()].reduce((a, b) => a + b, 0) || 1
  const languages: LanguageUsage[] = [...langCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({
      name,
      bytes: count,
      share: count / totalLangRepos,
      color: languageColor(name),
    }))

  const repos: RepoSummary[] = await Promise.all(
    PROFILE_CONFIG.featuredRepos.map(async (cfg) => {
      const [fallbackOwner, fallbackName] = cfg.nameWithOwner.split('/')
      try {
        const res = await fetch(`${GITHUB_REST_URL}/repos/${cfg.nameWithOwner}`, {
          headers,
        })
        if (!res.ok) throw new Error(`${res.status}`)
        const data = (await res.json()) as {
          full_name: string
          name: string
          owner: { login: string }
          description: string | null
          html_url: string
          stargazers_count: number
          forks_count: number
          language: string | null
        }
        return {
          nameWithOwner: data.full_name,
          name: data.name,
          owner: data.owner.login,
          description: data.description?.trim() || cfg.fallbackDescription,
          url: data.html_url,
          stars: data.stargazers_count,
          forks: data.forks_count,
          language: {
            name: data.language ?? cfg.fallbackLanguage.name,
            color: languageColor(data.language ?? cfg.fallbackLanguage.name),
          },
        }
      } catch {
        return {
          nameWithOwner: cfg.nameWithOwner,
          name: fallbackName,
          owner: fallbackOwner,
          description: cfg.fallbackDescription,
          url: `https://github.com/${cfg.nameWithOwner}`,
          stars: 0,
          forks: 0,
          language: cfg.fallbackLanguage,
        }
      }
    }),
  )

  const fallback = buildFallbackData(login)
  return {
    ...fallback,
    login: userJson.login,
    source: 'rest',
    followers: userJson.followers,
    publicRepoCount: userJson.public_repos,
    totalRepoCount: userJson.public_repos,
    languages: languages.length > 0 ? languages : fallback.languages,
    repos,
  }
}

function buildFallbackData(login: string): GithubData {
  const dailyCounts: ContributionDay[] = []
  const today = new Date()
  for (let i = 30; i >= 0; i -= 1) {
    const d = new Date(today)
    d.setUTCDate(today.getUTCDate() - i)
    const wave = Math.round(
      3 + 3 * Math.sin(i * 0.45) + 2 * Math.cos(i * 0.9),
    )
    dailyCounts.push({
      date: d.toISOString().slice(0, 10),
      count: Math.max(0, wave),
    })
  }

  return {
    login,
    source: 'fallback',
    followers: 12,
    publicRepoCount: 14,
    totalRepoCount: 14,
    totalContributionsPastYear: 420,
    currentStreakDays: 7,
    longestStreakDays: 21,
    dailyCounts,
    languages: [
      { name: 'TypeScript', bytes: 45, share: 0.42, color: '#3178c6' },
      { name: 'JavaScript', bytes: 24, share: 0.22, color: '#f1e05a' },
      { name: 'Java', bytes: 18, share: 0.17, color: '#b07219' },
      { name: 'Python', bytes: 13, share: 0.12, color: '#3572A5' },
      { name: 'CSS', bytes: 7, share: 0.07, color: '#563d7c' },
    ],
    repos: PROFILE_CONFIG.featuredRepos.map((cfg) => {
      const [owner, name] = cfg.nameWithOwner.split('/')
      return {
        nameWithOwner: cfg.nameWithOwner,
        name,
        owner,
        description: cfg.fallbackDescription,
        url: `https://github.com/${cfg.nameWithOwner}`,
        stars: 0,
        forks: 0,
        language: cfg.fallbackLanguage,
      }
    }),
  }
}

function aggregateLanguages(
  nodes: {
    languages: {
      edges: { size: number; node: { name: string; color: string | null } }[]
    }
  }[],
): LanguageUsage[] {
  const totals = new Map<string, { bytes: number; color: string }>()
  for (const repo of nodes) {
    for (const edge of repo.languages.edges) {
      const prev = totals.get(edge.node.name)
      totals.set(edge.node.name, {
        bytes: (prev?.bytes ?? 0) + edge.size,
        color: edge.node.color ?? languageColor(edge.node.name),
      })
    }
  }
  const sum = [...totals.values()].reduce((acc, v) => acc + v.bytes, 0) || 1
  return [...totals.entries()]
    .sort((a, b) => b[1].bytes - a[1].bytes)
    .slice(0, 6)
    .map(([name, info]) => ({
      name,
      bytes: info.bytes,
      share: info.bytes / sum,
      color: info.color,
    }))
}

function computeStreaks(days: ContributionDay[]): {
  currentStreakDays: number
  longestStreakDays: number
} {
  let longest = 0
  let run = 0
  for (const d of days) {
    if (d.count > 0) {
      run += 1
      if (run > longest) longest = run
    } else {
      run = 0
    }
  }

  let current = 0
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].count > 0) {
      current += 1
    } else if (i === days.length - 1) {
      // Today may still have 0 commits; keep yesterday's active streak intact.
      continue
    } else {
      break
    }
  }

  return { currentStreakDays: current, longestStreakDays: longest }
}

function languageColor(name: string): string {
  const palette: Record<string, string> = {
    TypeScript: '#3178c6',
    JavaScript: '#f1e05a',
    Java: '#b07219',
    Python: '#3572A5',
    HTML: '#e34c26',
    CSS: '#563d7c',
    Go: '#00ADD8',
    Rust: '#dea584',
    'Jupyter Notebook': '#DA5B0B',
  }
  return palette[name] ?? '#38bdf8'
}
