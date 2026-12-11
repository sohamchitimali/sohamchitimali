import type { GithubData, RepoSummary } from '../fetch/github.ts'
import {
  CARD_PADDING_X,
  CARD_WIDTH,
  COLORS,
  FONT_SIZE,
  cardFrame,
  escapeXml,
  formatNumber,
  separator,
  svgText,
} from '../theme.ts'

const WIDTH = CARD_WIDTH.HALF
const CONTENT_WIDTH = WIDTH - CARD_PADDING_X * 2
const FIXED_HEIGHT = 154
const DESC_START_Y = 62
const DESC_LINE_HEIGHT = 18
const FOOTER_RULE_Y = 112
const FOOTER_BASELINE_Y = 136

export type RepoPinFile = {
  fileName: string
  svg: string
}

export function renderAllRepoPins(github: GithubData): RepoPinFile[] {
  return github.repos.map((repo, index) => ({
    fileName: repoPinFileName(repo.name),
    svg: renderRepoPin(repo, github.login, index),
  }))
}

export function repoPinFileName(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
  return `pin-${slug}.svg`
}

function renderRepoPin(repo: RepoSummary, login: string, index: number): string {
  const showOwner = repo.owner.toLowerCase() !== login.toLowerCase()
  const title = showOwner ? `${repo.owner}/${repo.name}` : repo.name
  const lines = wrapLines(repo.description, 48, 2)

  const descMarkup = lines
    .map((line, i) =>
      svgText({
        content: line,
        x: CARD_PADDING_X,
        y: DESC_START_Y + i * DESC_LINE_HEIGHT,
        fill: 'body',
        size: FONT_SIZE.body,
      }),
    )
    .join('\n')

  const rightX = WIDTH - CARD_PADDING_X
  const forkText = formatNumber(repo.forks, { compact: true })
  const starText = formatNumber(repo.stars, { compact: true })

  const forkTextX = rightX
  const forkIconX = forkTextX - forkText.length * 7.5 - 16
  const starTextX = forkIconX - 14
  const starIconX = starTextX - starText.length * 7.5 - 16

  const body = [
    descMarkup,
    separator({ y: FOOTER_RULE_Y, width: CONTENT_WIDTH }),
    // Language indicator
    `<circle cx="${CARD_PADDING_X + 5}" cy="${FOOTER_BASELINE_Y - 4}" r="4" fill="${repo.language.color}" />`,
    svgText({
      content: repo.language.name,
      x: CARD_PADDING_X + 16,
      y: FOOTER_BASELINE_Y,
      fill: 'value',
      size: FONT_SIZE.body,
      weight: 600,
    }),
    // Star icon + count
    starGlyph(starIconX, FOOTER_BASELINE_Y - 4),
    svgText({
      content: starText,
      x: starTextX,
      y: FOOTER_BASELINE_Y,
      fill: 'value',
      size: FONT_SIZE.body,
      font: 'mono',
      anchor: 'end',
    }),
    // Fork icon + count
    forkGlyph(forkIconX, FOOTER_BASELINE_Y - 4),
    svgText({
      content: forkText,
      x: forkTextX,
      y: FOOTER_BASELINE_Y,
      fill: 'value',
      size: FONT_SIZE.body,
      font: 'mono',
      anchor: 'end',
    }),
  ].join('\n')

  return cardFrame({
    width: WIDTH,
    height: FIXED_HEIGHT,
    title: escapeXml(title),
    titleRaw: true,
    meta: `0${index + 1}`,
    topoSeed: 5.5 + index * 3.7,
    topoLevels: 5,
    topoOpacity: 0.1,
    ariaLabel: `${repo.nameWithOwner}: ${repo.description}`,
    body,
  })
}

function starGlyph(x: number, cy: number): string {
  const cx = x + 6
  const pts: string[] = []
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? 5.5 : 2.5
    const angle = -Math.PI / 2 + (i * Math.PI) / 5
    pts.push(`${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`)
  }
  return `<polygon points="${pts.join(' ')}" fill="${COLORS.accent}" />`
}

function forkGlyph(x: number, cy: number): string {
  const cx = x + 6
  const lx = cx - 4
  const rx = cx + 4
  const ty = cy - 4
  const by = cy + 4
  return [
    `<path d="M${lx} ${ty} V${cy} H${rx} V${ty} M${cx} ${cy} V${by}" fill="none" stroke="${COLORS.accentAlt}" stroke-width="1.4" stroke-linecap="round" />`,
    `<circle cx="${lx}" cy="${ty}" r="1.6" fill="${COLORS.accentAlt}" />`,
    `<circle cx="${rx}" cy="${ty}" r="1.6" fill="${COLORS.accentAlt}" />`,
    `<circle cx="${cx}" cy="${by}" r="1.6" fill="${COLORS.accentAlt}" />`,
  ].join('')
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ')
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (candidate.length <= maxChars) {
      current = candidate
    } else {
      if (current) lines.push(current)
      current = word
      if (lines.length === maxLines) break
    }
  }
  if (current && lines.length < maxLines) lines.push(current)

  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    const last = lines[maxLines - 1]
    lines[maxLines - 1] =
      last.length > maxChars - 1 ? `${last.slice(0, maxChars - 2).trimEnd()}…` : `${last}…`
  }

  return lines
}
