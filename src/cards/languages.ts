import type { GithubData } from '../fetch/github.ts'
import {
  CARD_PADDING_X,
  CARD_WIDTH,
  FONT_SIZE,
  TITLE_BASELINE_Y,
  cardFrame,
  svgText,
} from '../theme.ts'

const BAR_Y = TITLE_BASELINE_Y + 26
const BAR_HEIGHT = 10
const LIST_START_Y = BAR_Y + 34
const ROW_HEIGHT = 30
const CARD_BOTTOM_PADDING = 18

export function renderLanguages(github: GithubData): string {
  const langs = github.languages.slice(0, 5)
  const contentWidth = CARD_WIDTH.HALF - CARD_PADDING_X * 2
  const body: string[] = []

  // Segmented language bar
  const clipId = 'lang-bar-clip'
  let cursorX = CARD_PADDING_X
  const segments: string[] = []
  const totalShare = langs.reduce((acc, l) => acc + l.share, 0) || 1

  for (const [idx, lang] of langs.entries()) {
    const segWidth =
      idx === langs.length - 1
        ? CARD_PADDING_X + contentWidth - cursorX
        : Math.max(4, Math.round((lang.share / totalShare) * contentWidth))
    segments.push(
      `<rect x="${cursorX}" y="${BAR_Y}" width="${segWidth}" height="${BAR_HEIGHT}" fill="${lang.color}" />`,
    )
    cursorX += segWidth
  }

  body.push(
    `<g clip-path="url(#${clipId})">${segments.join('')}</g>`,
  )

  // Language list rows
  let y = LIST_START_Y
  for (const lang of langs) {
    const pct = `${(lang.share * 100).toFixed(1)}%`
    body.push(
      `<circle cx="${CARD_PADDING_X + 5}" cy="${y - 4}" r="4" fill="${lang.color}" />`,
    )
    body.push(
      svgText({
        content: lang.name,
        x: CARD_PADDING_X + 18,
        y,
        fill: 'value',
        size: FONT_SIZE.body,
        weight: 600,
      }),
    )
    body.push(
      svgText({
        content: pct,
        x: CARD_WIDTH.HALF - CARD_PADDING_X,
        y,
        fill: 'body',
        size: FONT_SIZE.body,
        font: 'mono',
        anchor: 'end',
      }),
    )
    y += ROW_HEIGHT
  }

  return cardFrame({
    width: CARD_WIDTH.HALF,
    height: y + CARD_BOTTOM_PADDING - 12,
    title: 'languages',
    jpTag: '言語',
    meta: `top ${langs.length}`,
    topoSeed: 11.7,
    defs: `<clipPath id="${clipId}"><rect x="${CARD_PADDING_X}" y="${BAR_Y}" width="${contentWidth}" height="${BAR_HEIGHT}" rx="5" /></clipPath>`,
    ariaLabel: `Top languages for ${github.login}`,
    body: body.join('\n'),
  })
}
