import type { ContributionDay, GithubData } from '../fetch/github.ts'
import {
  CARD_PADDING_X,
  CARD_WIDTH,
  COLORS,
  FONT_SIZE,
  cardFrame,
  formatNumber,
  separator,
  svgText,
} from '../theme.ts'

const CARD_HEIGHT = 212
const WINDOW_DAYS = 31
const SUMMARY_BASELINE_Y = 64
const PLOT_TOP_Y = 88
const PLOT_BOTTOM_Y = 172
const AXIS_BASELINE_Y = 192

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

type Point = {
  date: string
  count: number
  x: number
  y: number
}

export function renderActivityGraph(github: GithubData): string {
  const days = github.dailyCounts.slice(-WINDOW_DAYS)
  if (days.length < 2) {
    return cardFrame({
      width: CARD_WIDTH.FULL,
      height: 112,
      title: 'elevation log',
      jpTag: '活動推移',
      meta: '31d',
      topoSeed: 16.2,
      body: svgText({
        content: 'Activity data unavailable on this run.',
        x: CARD_PADDING_X,
        y: 74,
      }),
    })
  }

  const innerWidth = CARD_WIDTH.FULL - CARD_PADDING_X * 2
  const maxCount = Math.max(1, ...days.map((d) => d.count)) * 1.18
  const plotHeight = PLOT_BOTTOM_Y - PLOT_TOP_Y

  const points: Point[] = days.map((d, idx) => {
    const x = CARD_PADDING_X + (idx / (days.length - 1)) * innerWidth
    const y = PLOT_BOTTOM_Y - (d.count / maxCount) * plotHeight
    return { date: d.date, count: d.count, x: round(x), y: round(y) }
  })

  const total = days.reduce((acc, d) => acc + d.count, 0)
  const dailyAvg = (total / days.length).toFixed(1)
  const peak = points.reduce((best, p) => (p.count > best.count ? p : best), points[0])
  const today = points[points.length - 1]

  const linePath = smoothPath(points)
  const areaPath = `${linePath} L${today.x} ${PLOT_BOTTOM_Y} L${points[0].x} ${PLOT_BOTTOM_Y} Z`

  // Horizontal contour elevation gridlines
  const gridLines = [0.25, 0.5, 0.75].map((ratio) => {
    const gy = round(PLOT_TOP_Y + plotHeight * ratio)
    return `<line x1="${CARD_PADDING_X}" y1="${gy}" x2="${CARD_PADDING_X + innerWidth}" y2="${gy}" stroke="${COLORS.accentAlt}" stroke-width="1" stroke-dasharray="3 5" opacity="0.14" />`
  })

  const peakLabel = `PEAK ${peak.count} (${shortDate(peak.date)})`
  const peakAnchor = peak.x > CARD_WIDTH.FULL - 140 ? 'end' : peak.x < 140 ? 'start' : 'middle'

  const body = [
    svgText({
      content: `${formatNumber(total)} commits`,
      x: CARD_PADDING_X,
      y: SUMMARY_BASELINE_Y,
      fill: 'value',
      size: FONT_SIZE.value,
      font: 'mono',
      weight: 700,
    }),
    svgText({
      content: `avg ${dailyAvg}/day · peak ${peak.count}`,
      x: CARD_WIDTH.FULL - CARD_PADDING_X,
      y: SUMMARY_BASELINE_Y,
      fill: 'body',
      size: FONT_SIZE.label,
      font: 'mono',
      anchor: 'end',
    }),
    ...gridLines,
    `<path d="${areaPath}" fill="url(#elevationGradient)" />`,
    `<path d="${linePath}" fill="none" stroke="${COLORS.accentAlt}" stroke-width="2.2" stroke-linecap="round" />`,
    // Peak elevation marker
    `<line x1="${peak.x}" y1="${peak.y}" x2="${peak.x}" y2="${PLOT_BOTTOM_Y}" stroke="${COLORS.accent}" stroke-width="1" stroke-dasharray="2 3" opacity="0.55" />`,
    `<circle cx="${peak.x}" cy="${peak.y}" r="3.5" fill="${COLORS.accent}" />`,
    svgText({
      content: peakLabel,
      x: peak.x,
      y: Math.max(PLOT_TOP_Y - 2, peak.y - 8),
      fill: 'accent',
      size: 10,
      font: 'mono',
      anchor: peakAnchor,
    }),
    separator({ y: PLOT_BOTTOM_Y, width: innerWidth }),
    // Live beacon on today's point
    `<circle cx="${today.x}" cy="${today.y}" r="8" fill="${COLORS.accentAlt}" opacity="0.25">` +
      `<animate attributeName="r" values="4;11;4" dur="2.5s" repeatCount="indefinite" />` +
      `<animate attributeName="opacity" values="0.4;0.05;0.4" dur="2.5s" repeatCount="indefinite" />` +
      `</circle>`,
    `<circle cx="${today.x}" cy="${today.y}" r="3.5" fill="${COLORS.accentAlt}" />`,
    // X-axis dates
    svgText({
      content: shortDate(days[0].date),
      x: CARD_PADDING_X,
      y: AXIS_BASELINE_Y,
      fill: 'body',
      size: FONT_SIZE.label,
      font: 'mono',
      opacity: 0.75,
    }),
    svgText({
      content: shortDate(days[Math.floor(days.length / 2)].date),
      x: CARD_WIDTH.FULL / 2,
      y: AXIS_BASELINE_Y,
      fill: 'body',
      size: FONT_SIZE.label,
      font: 'mono',
      anchor: 'middle',
      opacity: 0.75,
    }),
    svgText({
      content: shortDate(days[days.length - 1].date),
      x: CARD_WIDTH.FULL - CARD_PADDING_X,
      y: AXIS_BASELINE_Y,
      fill: 'accentAlt',
      size: FONT_SIZE.label,
      font: 'mono',
      anchor: 'end',
    }),
  ].join('\n')

  return cardFrame({
    width: CARD_WIDTH.FULL,
    height: CARD_HEIGHT,
    title: 'elevation log',
    jpTag: '活動推移',
    meta: `${days.length}d window`,
    topoSeed: 16.2,
    topoOpacity: 0.08,
    defs: [
      `<linearGradient id="elevationGradient" x1="0" y1="0" x2="0" y2="1">`,
      `  <stop offset="0%" stop-color="${COLORS.accentAlt}" stop-opacity="0.38" />`,
      `  <stop offset="65%" stop-color="${COLORS.accent}" stop-opacity="0.12" />`,
      `  <stop offset="100%" stop-color="${COLORS.background}" stop-opacity="0" />`,
      `</linearGradient>`,
    ].join('\n'),
    ariaLabel: `31-day contribution elevation log: ${total} commits`,
    body,
  })
}

function smoothPath(points: Point[]): string {
  if (points.length === 0) return ''
  const parts = [`M${points[0].x} ${points[0].y}`]
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[Math.min(points.length - 1, i + 2)]

    const c1x = round(p1.x + (p2.x - p0.x) / 6)
    const c1y = round(p1.y + (p2.y - p0.y) / 6)
    const c2x = round(p2.x - (p3.x - p1.x) / 6)
    const c2y = round(p2.y - (p3.y - p1.y) / 6)

    parts.push(`C${c1x} ${c1y} ${c2x} ${c2y} ${p2.x} ${p2.y}`)
  }
  return parts.join(' ')
}

function shortDate(iso: string): string {
  const [, m, d] = iso.split('-')
  const month = MONTH_LABELS[Number(m) - 1] ?? m
  return `${month} ${Number(d)}`
}

function round(v: number): number {
  return Math.round(v * 10) / 10
}

export type { ContributionDay }
