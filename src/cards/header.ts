import { PROFILE_CONFIG } from '../config.ts'
import {
  CARD_PADDING_X,
  CARD_WIDTH,
  COLORS,
  FONT_SIZE,
  PROMPT_GLYPH,
  PROMPT_LABEL_OFFSET_X,
  TITLE_BASELINE_Y,
  cardFrame,
  escapeXml,
  separator,
  svgText,
} from '../theme.ts'

const CARD_HEIGHT = 200
const KICKER_RULE_Y = TITLE_BASELINE_Y + 12
const HERO_BASELINE_Y = 104
const HERO_SIZE = 28
const SUBTITLE_BASELINE_Y = 144
const TAGLINE_BASELINE_Y = 172

const MONO_WIDTH_RATIO = 0.605
const CARET_WIDTH = 10
const CARET_HEIGHT = 24
const CARET_GAP = 4
const CARET_BLINK_SECONDS = 1.05
const TYPE_STEP_SECONDS = 0.065
const HOLD_SECONDS = 1.6
const DELETE_STEP_SECONDS = 0.03
const DELETE_CHARS_PER_STEP = 3
const CLEAR_SECONDS = 0.3
const SHUTTER_TOP_Y = 68
const SHUTTER_HEIGHT = 48
const SHUTTER_RIGHT_EDGE = 620

type TypingFrame = {
  seconds: number
  lineIndex: number
  charCount: number
}

type TypingTimeline = {
  frames: TypingFrame[]
  totalSeconds: number
}

export function renderHeader(): string {
  const lines = PROFILE_CONFIG.typedLines
  const timeline = buildTimeline(lines)
  const contentWidth = CARD_WIDTH.FULL - CARD_PADDING_X * 2
  const keyTimes = timeline.frames.map((f) =>
    round(f.seconds / timeline.totalSeconds, 5),
  )

  const body = [
    svgText({
      content: PROMPT_GLYPH,
      x: CARD_PADDING_X,
      y: TITLE_BASELINE_Y,
      fill: 'accentAlt',
      size: FONT_SIZE.label,
      font: 'mono',
    }),
    svgText({
      content: PROFILE_CONFIG.sectorLabel,
      x: CARD_PADDING_X + PROMPT_LABEL_OFFSET_X,
      y: TITLE_BASELINE_Y,
      fill: 'accent',
      size: FONT_SIZE.label,
      font: 'mono',
      letterSpacing: 1.6,
      opacity: 0.92,
    }),
    svgText({
      content: `${PROFILE_CONFIG.japaneseName} · @${PROFILE_CONFIG.username}`,
      x: CARD_WIDTH.FULL - CARD_PADDING_X,
      y: TITLE_BASELINE_Y,
      size: FONT_SIZE.label,
      font: 'mono',
      anchor: 'end',
      fill: 'body',
      opacity: 0.8,
    }),
    separator({ y: KICKER_RULE_Y, x: CARD_PADDING_X, width: contentWidth }),
    renderTypedLines({ lines, timeline, keyTimes }),
    renderShutter({ lines, timeline, keyTimes }),
    renderCaret({ lines, timeline, keyTimes }),
    svgText({
      content: PROFILE_CONFIG.subtitle,
      x: CARD_PADDING_X,
      y: SUBTITLE_BASELINE_Y,
      fill: 'value',
      size: 14.5,
      weight: 500,
      letterSpacing: 0.3,
    }),
    svgText({
      content: 'EXPLORING: TOPOGRAPHY · AI SYSTEMS · ANIME-INSPIRED INTERFACES',
      x: CARD_PADDING_X,
      y: TAGLINE_BASELINE_Y,
      fill: 'accentAlt',
      size: 10.5,
      font: 'mono',
      letterSpacing: 1.4,
      opacity: 0.75,
    }),
  ]

  return cardFrame({
    width: CARD_WIDTH.FULL,
    height: CARD_HEIGHT,
    topoSeed: 21.4,
    topoLevels: 9,
    topoOpacity: 0.16,
    defs: renderHeaderDefs(),
    extraBackdrop: renderAnimeRidgeEmblem(),
    ariaLabel: `${PROFILE_CONFIG.displayName} — ${PROFILE_CONFIG.subtitle}`,
    body: body.join('\n'),
  })
}

function renderHeaderDefs(): string {
  return [
    `<radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">`,
    `  <stop offset="0%" stop-color="${COLORS.accent}" stop-opacity="0.45" />`,
    `  <stop offset="65%" stop-color="${COLORS.accent}" stop-opacity="0.12" />`,
    `  <stop offset="100%" stop-color="${COLORS.accent}" stop-opacity="0" />`,
    `</radialGradient>`,
    `<linearGradient id="ridgeFill" x1="0" y1="0" x2="0" y2="1">`,
    `  <stop offset="0%" stop-color="#1e293b" stop-opacity="0.9" />`,
    `  <stop offset="100%" stop-color="${COLORS.background}" stop-opacity="0.95" />`,
    `</linearGradient>`,
  ].join('\n')
}

/**
 * Right-side geometric anime landscape crest: crimson moon/sun, radar ring,
 * layered mountain silhouette, and minimalist torii gate on the ridge.
 */
function renderAnimeRidgeEmblem(): string {
  const cx = 738
  const cy = 112
  return [
    // Subtle Japanese watermark
    svgText({
      content: '領域展開',
      x: 816,
      y: 86,
      fill: 'accentAlt',
      size: 20,
      font: 'ui',
      weight: 700,
      anchor: 'end',
      opacity: 0.08,
      letterSpacing: 4,
    }),
    // Soft sun halo
    `<circle cx="${cx}" cy="${cy}" r="66" fill="url(#sunGlow)" />`,
    // Crimson sun disc
    `<circle cx="${cx}" cy="${cy}" r="34" fill="${COLORS.accent}" fill-opacity="0.88" />`,
    // Outer dashed HUD radar orbit
    `<circle cx="${cx}" cy="${cy}" r="50" fill="none" stroke="${COLORS.accentAlt}" stroke-width="1" stroke-dasharray="4 6" opacity="0.45">`,
    `  <animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="48s" repeatCount="indefinite" />`,
    `</circle>`,
    // Crosshair ticks
    `<line x1="${cx - 58}" y1="${cy}" x2="${cx - 42}" y2="${cy}" stroke="${COLORS.accentAlt}" stroke-width="1" opacity="0.5" />`,
    `<line x1="${cx + 42}" y1="${cy}" x2="${cx + 58}" y2="${cy}" stroke="${COLORS.accentAlt}" stroke-width="1" opacity="0.5" />`,
    // Mountain ridge silhouettes
    `<path d="M615 200 L674 134 L708 158 L748 118 L792 154 L840 124 L840 200 Z" fill="url(#ridgeFill)" stroke="${COLORS.accentAlt}" stroke-width="1" stroke-opacity="0.35" />`,
    `<path d="M645 200 L702 152 L738 168 L784 138 L840 174 L840 200 Z" fill="${COLORS.background}" fill-opacity="0.85" stroke="${COLORS.accent}" stroke-width="1" stroke-opacity="0.35" />`,
    // Minimalist Torii silhouette atop the central ridge
    `<g transform="translate(748, 102)" stroke="${COLORS.value}" stroke-linecap="round" opacity="0.9">`,
    `  <path d="M-12 2 Q0 5 12 2" fill="none" stroke-width="2.2" />`,
    `  <line x1="-9" y1="6" x2="9" y2="6" stroke-width="1.4" />`,
    `  <line x1="-6" y1="3" x2="-6" y2="17" stroke-width="1.8" />`,
    `  <line x1="6" y1="3" x2="6" y2="17" stroke-width="1.8" />`,
    `</g>`,
    // Twinkling star glints
    `<circle cx="672" cy="70" r="1.5" fill="${COLORS.value}" opacity="0.8">`,
    `  <animate attributeName="opacity" values="0.2;0.95;0.2" dur="3.1s" repeatCount="indefinite" />`,
    `</circle>`,
    `<circle cx="798" cy="64" r="1.8" fill="${COLORS.accentAlt}" opacity="0.85">`,
    `  <animate attributeName="opacity" values="0.9;0.25;0.9" dur="2.4s" repeatCount="indefinite" />`,
    `</circle>`,
  ].join('\n')
}

function buildTimeline(lines: readonly string[]): TypingTimeline {
  const frames: TypingFrame[] = []
  let seconds = 0

  for (const [lineIndex, line] of lines.entries()) {
    for (let charCount = 0; charCount <= line.length; charCount += 1) {
      frames.push({ seconds, lineIndex, charCount })
      seconds += TYPE_STEP_SECONDS
    }
    seconds += HOLD_SECONDS
    for (
      let charCount = line.length - DELETE_CHARS_PER_STEP;
      charCount > 0;
      charCount -= DELETE_CHARS_PER_STEP
    ) {
      frames.push({ seconds, lineIndex, charCount })
      seconds += DELETE_STEP_SECONDS
    }
    frames.push({ seconds, lineIndex, charCount: 0 })
    seconds += CLEAR_SECONDS
  }

  return { frames, totalSeconds: seconds }
}

function renderTypedLines(options: {
  lines: readonly string[]
  timeline: TypingTimeline
  keyTimes: number[]
}): string {
  const { lines, timeline, keyTimes } = options
  return lines
    .map((line, lineIndex) =>
      svgText({
        content: line,
        x: CARD_PADDING_X,
        y: HERO_BASELINE_Y,
        fill: 'accent',
        size: HERO_SIZE,
        font: 'mono',
        weight: 700,
        opacity: lineIndex === 0 ? 1 : 0,
        children: renderVisibilityAnimation({ timeline, keyTimes, lineIndex }),
      }),
    )
    .join('\n')
}

function renderVisibilityAnimation(options: {
  timeline: TypingTimeline
  keyTimes: number[]
  lineIndex: number
}): string {
  const { timeline, keyTimes, lineIndex } = options
  const firstFrame = timeline.frames.findIndex((f) => f.lineIndex === lineIndex)
  const nextFrame = timeline.frames.findIndex((f) => f.lineIndex === lineIndex + 1)

  const start = keyTimes[firstFrame] ?? 0
  const points: { keyTime: number; value: number }[] =
    start === 0
      ? [{ keyTime: 0, value: 1 }]
      : [
          { keyTime: 0, value: 0 },
          { keyTime: start, value: 1 },
        ]

  if (nextFrame !== -1) {
    points.push({ keyTime: keyTimes[nextFrame] ?? 1, value: 0 })
  }

  return discreteAnimation({
    attributeName: 'opacity',
    values: points.map((p) => p.value),
    keyTimes: points.map((p) => p.keyTime),
    durSeconds: timeline.totalSeconds,
  })
}

function renderShutter(options: {
  lines: readonly string[]
  timeline: TypingTimeline
  keyTimes: number[]
}): string {
  const { lines, timeline, keyTimes } = options
  const edges = timeline.frames.map((f) =>
    round(Math.min(SHUTTER_RIGHT_EDGE, CARD_PADDING_X + typedWidth(f.charCount)), 2),
  )
  const restEdge = restingCaretEdge(lines[0] ?? '')

  return [
    `<rect x="${restEdge}" y="${SHUTTER_TOP_Y}" width="${round(SHUTTER_RIGHT_EDGE - restEdge, 2)}" height="${SHUTTER_HEIGHT}" fill="${COLORS.background}" fill-opacity="0.96">`,
    discreteAnimation({
      attributeName: 'x',
      values: edges,
      keyTimes,
      durSeconds: timeline.totalSeconds,
    }),
    discreteAnimation({
      attributeName: 'width',
      values: edges.map((e) => round(Math.max(0, SHUTTER_RIGHT_EDGE - e), 2)),
      keyTimes,
      durSeconds: timeline.totalSeconds,
    }),
    '</rect>',
  ].join('')
}

function renderCaret(options: {
  lines: readonly string[]
  timeline: TypingTimeline
  keyTimes: number[]
}): string {
  const { lines, timeline, keyTimes } = options
  const positions = timeline.frames.map((f) =>
    round(CARD_PADDING_X + typedWidth(f.charCount) + CARET_GAP, 2),
  )

  return [
    `<rect x="${round(restingCaretEdge(lines[0] ?? '') + CARET_GAP, 2)}" y="${HERO_BASELINE_Y - CARET_HEIGHT + 2}" width="${CARET_WIDTH}" height="${CARET_HEIGHT}" rx="2" fill="${COLORS.accentAlt}" opacity="0.9">`,
    discreteAnimation({
      attributeName: 'x',
      values: positions,
      keyTimes,
      durSeconds: timeline.totalSeconds,
    }),
    `<animate attributeName="opacity" values="0.9;0.15" keyTimes="0;0.5" calcMode="discrete" dur="${CARET_BLINK_SECONDS}s" repeatCount="indefinite" />`,
    '</rect>',
  ].join('')
}

function discreteAnimation(options: {
  attributeName: string
  values: number[]
  keyTimes: number[]
  durSeconds: number
}): string {
  const { attributeName, values, keyTimes, durSeconds } = options
  return `<animate attributeName="${attributeName}" values="${values.join(';')}" keyTimes="${keyTimes.join(';')}" calcMode="discrete" dur="${round(durSeconds, 3)}s" repeatCount="indefinite" />`
}

function typedWidth(charCount: number): number {
  return charCount * HERO_SIZE * MONO_WIDTH_RATIO
}

function restingCaretEdge(firstLine: string): number {
  return round(CARD_PADDING_X + typedWidth(firstLine.length), 2)
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

export { escapeXml }
