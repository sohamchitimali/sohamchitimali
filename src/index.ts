import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { renderActivityGraph } from './cards/activity-graph.ts'
import { ACTION_BUTTONS, renderActionButton } from './cards/buttons.ts'
import { renderDivider } from './cards/divider.ts'
import { renderHeader } from './cards/header.ts'
import { renderLanguages } from './cards/languages.ts'
import { renderLoadout } from './cards/loadout.ts'
import { renderAllRepoPins } from './cards/repo-pin.ts'
import { renderStats } from './cards/stats.ts'
import { fetchGithubData } from './fetch/github.ts'

const OUTPUT_DIR = resolve(import.meta.dirname, '..', 'output')
const README_PATH = resolve(import.meta.dirname, '..', 'README.md')
const DATA_FILE_NAME = 'profile-data.json'
const PIN_REFERENCE_PATTERN = /pin-[a-z0-9._-]+\.svg/g

async function pruneOutput(keep: Iterable<string>): Promise<void> {
  const allowed = new Set(keep)
  for (const entry of await readdir(OUTPUT_DIR)) {
    if (allowed.has(entry)) continue
    await rm(resolve(OUTPUT_DIR, entry), { force: true, recursive: true })
  }
}

async function findMissingReadmePins(written: string[]): Promise<string[]> {
  try {
    const readme = await readFile(README_PATH, 'utf8')
    const referenced = new Set(readme.match(PIN_REFERENCE_PATTERN) ?? [])
    const rendered = new Set(written)
    return [...referenced].filter((f) => !rendered.has(f))
  } catch {
    return []
  }
}

async function main(): Promise<void> {
  const github = await fetchGithubData()
  await mkdir(OUTPUT_DIR, { recursive: true })

  await writeFile(
    resolve(OUTPUT_DIR, DATA_FILE_NAME),
    `${JSON.stringify(github, null, 2)}\n`,
    'utf8',
  )

  const artifacts: { fileName: string; svg: string }[] = [
    { fileName: 'header.svg', svg: renderHeader() },
    { fileName: 'divider.svg', svg: renderDivider() },
    { fileName: 'stats.svg', svg: renderStats(github) },
    { fileName: 'languages.svg', svg: renderLanguages(github) },
    { fileName: 'activity-graph.svg', svg: renderActivityGraph(github) },
    { fileName: 'loadout.svg', svg: renderLoadout() },
    ...ACTION_BUTTONS.map((btn) => ({
      fileName: btn.fileName,
      svg: renderActionButton(btn),
    })),
    ...renderAllRepoPins(github),
  ]

  const written: string[] = []
  for (const item of artifacts) {
    await writeFile(resolve(OUTPUT_DIR, item.fileName), item.svg, 'utf8')
    written.push(item.fileName)
  }

  await pruneOutput([...written, DATA_FILE_NAME])

  const missingPins = await findMissingReadmePins(written)
  for (const missing of missingPins) {
    console.warn(`warning: README.md references ${missing}, which was not generated`)
  }

  console.log(
    [
      `source: ${github.source}`,
      `user: @${github.login}`,
      `repos: ${github.totalRepoCount} (${github.repos.length} featured pins)`,
      `contributions(1y): ${github.totalContributionsPastYear}`,
      `streak: ${github.currentStreakDays}d (best ${github.longestStreakDays}d)`,
      `svgs written: ${written.length}`,
    ].join('\n'),
  )
}

await main()
