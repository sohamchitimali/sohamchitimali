import { renderTopographicPaths } from './topo.ts'

export const COLORS = {
  background: '#0b0e14',
  surface: '#111622',
  border: '#38bdf8',
  accent: '#ff5e7e',
  accentAlt: '#38bdf8',
  violet: '#c084fc',
  body: '#94a3b8',
  value: '#f1f5f9',
  healthy: '#34d399',
  muted: '#475569',
} as const

export type ColorToken = keyof typeof COLORS

export const FONTS = {
  mono: "SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace",
  ui: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
} as const

export type FontToken = keyof typeof FONTS

export const CARD_WIDTH = {
  FULL: 840,
  HALF: 410,
} as const

export const CARD_PADDING_X = 20
export const TITLE_BASELINE_Y = 28
export const BODY_START_Y = 56
export const PROMPT_GLYPH = '◈'
export const PROMPT_LABEL_OFFSET_X = 18

export const FONT_SIZE = {
  title: 13,
  label: 11,
  body: 12,
  summary: 13.5,
  value: 15,
  hero: 28,
} as const

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function resolveColor(fill: ColorToken | string): string {
  return fill in COLORS ? COLORS[fill as ColorToken] : fill
}

export function formatNumber(
  value: number,
  options: { compact?: boolean; decimals?: number } = {},
): string {
  const { compact = false, decimals = 1 } = options
  const abs = Math.abs(value)
  if (!compact || abs < 1000) {
    return Math.round(value).toLocaleString('en-US')
  }
  const units = [
    { t: 1_000_000_000, s: 'B' },
    { t: 1_000_000, s: 'M' },
    { t: 1_000, s: 'k' },
  ]
  for (const u of units) {
    if (abs >= u.t) {
      const v = (value / u.t).toFixed(decimals).replace(/\.0+$/, '')
      return `${v}${u.s}`
    }
  }
  return String(value)
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return `${text.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`
}

export type SvgTextOptions = {
  content: string
  x: number
  y: number
  fill?: ColorToken | string
  size?: number
  font?: FontToken
  weight?: number | 'normal' | 'bold'
  anchor?: 'start' | 'middle' | 'end'
  opacity?: number
  letterSpacing?: number
  children?: string
  raw?: boolean
}

export function svgText(options: SvgTextOptions): string {
  const {
    content,
    x,
    y,
    fill = 'body',
    size = FONT_SIZE.body,
    font = 'ui',
    weight,
    anchor,
    opacity,
    letterSpacing,
    children,
    raw = false,
  } = options

  const attrs = [
    `x="${x}"`,
    `y="${y}"`,
    `fill="${resolveColor(fill)}"`,
    `font-family="${FONTS[font]}"`,
    `font-size="${size}"`,
  ]
  if (weight !== undefined) attrs.push(`font-weight="${weight}"`)
  if (anchor) attrs.push(`text-anchor="${anchor}"`)
  if (opacity !== undefined) attrs.push(`opacity="${opacity}"`)
  if (letterSpacing !== undefined) attrs.push(`letter-spacing="${letterSpacing}"`)

  const body = raw ? content : escapeXml(content)
  return `<text ${attrs.join(' ')}>${body}${children ?? ''}</text>`
}

export function separator(options: {
  y: number
  x?: number
  width: number
  color?: ColorToken | string
  opacity?: number
}): string {
  const {
    y,
    x = CARD_PADDING_X,
    width,
    color = 'accentAlt',
    opacity = 0.16,
  } = options
  return `<line x1="${x}" y1="${y}" x2="${x + width}" y2="${y}" stroke="${resolveColor(color)}" stroke-width="1" opacity="${opacity}" />`
}

/**
 * Chamfered polygon path for anime/mecha HUD framing.
 */
export function chamferedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  cut = 12,
): string {
  return [
    `M${x + cut} ${y}`,
    `L${x + w} ${y}`,
    `L${x + w} ${y + h - cut}`,
    `L${x + w - cut} ${y + h}`,
    `L${x} ${y + h}`,
    `L${x} ${y + cut}`,
    'Z',
  ].join(' ')
}

function hudCornerReticles(width: number, height: number): string {
  const len = 10
  const pad = 6
  const c1 = COLORS.accent
  const c2 = COLORS.accentAlt
  return [
    // Top-right reticle
    `<path d="M${width - pad - len} ${pad} H${width - pad} V${pad + len}" fill="none" stroke="${c1}" stroke-width="1.5" opacity="0.85" />`,
    // Bottom-left reticle
    `<path d="M${pad} ${height - pad - len} V${height - pad} H${pad + len}" fill="none" stroke="${c2}" stroke-width="1.5" opacity="0.85" />`,
  ].join('\n')
}

export type CardFrameOptions = {
  width: number
  height: number
  body: string
  title?: string
  jpTag?: string
  titleFont?: FontToken
  titleRaw?: boolean
  meta?: string
  titleRule?: boolean
  defs?: string
  ariaLabel?: string
  topoSeed?: number
  topoLevels?: number
  topoOpacity?: number
  extraBackdrop?: string
}

export function cardFrame(options: CardFrameOptions): string {
  const {
    width,
    height,
    body,
    title,
    jpTag,
    titleFont = 'mono',
    titleRaw = false,
    meta,
    defs,
    ariaLabel,
    topoSeed = 7.4,
    topoLevels = 6,
    topoOpacity = 0.09,
    extraBackdrop = '',
  } = options

  const titleRule = options.titleRule ?? Boolean(title)
  const label = ariaLabel ?? title ?? 'Profile card'
  const clipId = `clip-${Math.round(width)}-${Math.round(height)}-${Math.round(topoSeed * 100)}`
  const framePath = chamferedRectPath(0.5, 0.5, width - 1, height - 1, 12)

  const topoLayer = renderTopographicPaths({
    width,
    height,
    levels: topoLevels,
    cols: width > 500 ? 46 : 26,
    rows: Math.max(10, Math.round(height / 14)),
    seed: topoSeed,
    baseOpacity: topoOpacity,
    peakBiasX: width > 500 ? 0.78 : 0.74,
  })

  const header: string[] = []
  if (title) {
    header.push(
      svgText({
        content: PROMPT_GLYPH,
        x: CARD_PADDING_X,
        y: TITLE_BASELINE_Y,
        size: FONT_SIZE.title,
        fill: 'accentAlt',
        font: 'mono',
      }),
    )
    header.push(
      svgText({
        content: title,
        x: CARD_PADDING_X + PROMPT_LABEL_OFFSET_X,
        y: TITLE_BASELINE_Y,
        fill: 'accent',
        size: FONT_SIZE.title,
        font: titleFont,
        weight: 700,
        letterSpacing: 0.8,
        raw: titleRaw,
      }),
    )
    if (jpTag) {
      const tagX = CARD_PADDING_X + PROMPT_LABEL_OFFSET_X + title.length * 8.4 + 12
      header.push(
        svgText({
          content: `// ${jpTag}`,
          x: tagX,
          y: TITLE_BASELINE_Y,
          fill: 'muted',
          size: FONT_SIZE.label,
          font: 'mono',
        }),
      )
    }
  }

  if (meta) {
    header.push(
      svgText({
        content: meta,
        x: width - CARD_PADDING_X,
        y: TITLE_BASELINE_Y,
        size: FONT_SIZE.label,
        font: 'mono',
        anchor: 'end',
        fill: 'body',
        opacity: 0.75,
      }),
    )
  }

  if (titleRule) {
    header.push(
      separator({
        y: TITLE_BASELINE_Y + 12,
        width: width - CARD_PADDING_X * 2,
      }),
    )
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(label)}">`,
    `<title>${escapeXml(label)}</title>`,
    `<defs><clipPath id="${clipId}"><path d="${framePath}" /></clipPath>${defs ?? ''}</defs>`,
    `<path d="${framePath}" fill="${COLORS.background}" />`,
    `<g clip-path="url(#${clipId})">`,
    topoLayer,
    extraBackdrop,
    `</g>`,
    `<path d="${framePath}" fill="none" stroke="${COLORS.border}" stroke-opacity="0.32" stroke-width="1" />`,
    hudCornerReticles(width, height),
    ...header,
    body,
    '</svg>',
  ]
    .filter(Boolean)
    .join('\n')
}
