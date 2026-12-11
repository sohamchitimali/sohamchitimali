import type { GithubData } from '../fetch/github.ts'
import {
  CARD_PADDING_X,
  CARD_WIDTH,
  COLORS,
  FONT_SIZE,
  TITLE_BASELINE_Y,
  cardFrame,
  formatNumber,
  separator,
  svgText,
  type ColorToken,
} from '../theme.ts'

const ROWS_START_Y = TITLE_BASELINE_Y + 14
const ROW_HEIGHT = 38
const CARD_BOTTOM_PADDING = 12

type StatRow = {
  label: string
  value: string
  color?: ColorToken
  live?: boolean
}

export function renderStats(github: GithubData): string {
  const rows: StatRow[] = [
    {
      label: 'contributions (1y)',
      value: formatNumber(github.totalContributionsPastYear, { compact: true }),
      color: 'accentAlt',
    },
    {
      label: 'repositories',
      value: formatNumber(github.totalRepoCount),
      color: 'value',
    },
    {
      label: 'followers',
      value: formatNumber(github.followers),
      color: 'value',
    },
    {
      label: 'current streak',
      value: `${formatNumber(github.currentStreakDays)} days`,
      color: 'healthy',
      live: github.currentStreakDays > 0,
    },
    {
      label: 'longest streak',
      value: `${formatNumber(github.longestStreakDays)} days`,
      color: 'accent',
    },
  ]

  const contentWidth = CARD_WIDTH.HALF - CARD_PADDING_X * 2
  const body: string[] = []
  let y = ROWS_START_Y

  for (const [idx, row] of rows.entries()) {
    if (idx > 0) body.push(separator({ y, width: contentWidth }))
    const baseline = y + 24

    body.push(
      svgText({
        content: row.label,
        x: CARD_PADDING_X,
        y: baseline,
        fill: 'body',
        size: FONT_SIZE.body,
        font: 'mono',
      }),
    )

    const rightX = CARD_WIDTH.HALF - CARD_PADDING_X
    if (row.live) {
      const dotX = rightX - row.value.length * 9 - 12
      body.push(
        `<circle cx="${dotX}" cy="${baseline - 4}" r="3.5" fill="${COLORS.healthy}">` +
          `<animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />` +
          `</circle>`,
      )
    }

    body.push(
      svgText({
        content: row.value,
        x: rightX,
        y: baseline,
        fill: row.color ?? 'value',
        size: FONT_SIZE.value,
        font: 'mono',
        weight: 700,
        anchor: 'end',
      }),
    )

    y += ROW_HEIGHT
  }

  return cardFrame({
    width: CARD_WIDTH.HALF,
    height: y + CARD_BOTTOM_PADDING,
    title: 'telemetry',
    jpTag: '統計',
    meta: github.source === 'graphql' ? 'live' : github.source,
    topoSeed: 4.2,
    ariaLabel: `GitHub telemetry for ${github.login}`,
    body: body.join('\n'),
  })
}
