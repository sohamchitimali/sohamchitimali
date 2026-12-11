export type TopoOptions = {
  width: number
  height: number
  levels?: number
  cols?: number
  rows?: number
  seed?: number
  stroke?: string
  accentStroke?: string
  baseOpacity?: number
  strokeWidth?: number
  /** Horizontal offset applied to elevation peaks (useful to frame text on the left). */
  peakBiasX?: number
  /** Enable SMIL traveling flow animation along contour isolines. */
  animated?: boolean
}

type Segment = {
  x1: number
  y1: number
  x2: number
  y2: number
}

/**
 * Generates deterministic, smooth cartographic contour lines via marching squares
 * over a multi-octave trigonometric elevation field, with optional SMIL dash-flow
 * animations so topographic lines drift across the card background.
 */
export function renderTopographicPaths(options: TopoOptions): string {
  const {
    width,
    height,
    levels = 7,
    cols = 44,
    rows = 18,
    seed = 13.37,
    stroke = '#38bdf8',
    accentStroke = '#ff5e7e',
    baseOpacity = 0.11,
    strokeWidth = 1,
    peakBiasX = 0.72,
    animated = true,
  } = options

  const field = buildElevationField({ width, height, cols, rows, seed, peakBiasX })
  const cellW = width / cols
  const cellH = height / rows

  let minVal = Infinity
  let maxVal = -Infinity
  for (let r = 0; r <= rows; r += 1) {
    for (let c = 0; c <= cols; c += 1) {
      const v = field[r][c]
      if (v < minVal) minVal = v
      if (v > maxVal) maxVal = v
    }
  }

  const paths: string[] = []
  const span = Math.max(1e-6, maxVal - minVal)

  for (let l = 1; l <= levels; l += 1) {
    const t = l / (levels + 1)
    const threshold = minVal + span * t
    const segments = extractSegments({ field, cols, rows, cellW, cellH, threshold })
    const polylines = stitchSegments(segments)
    if (polylines.length === 0) continue

    const isAccent = l === Math.ceil(levels * 0.65) || l === levels - 1
    const color = isAccent ? accentStroke : stroke
    const opacity = round(baseOpacity * (isAccent ? 1.3 : 0.72 + t * 0.52), 3)
    const sw = isAccent ? round(strokeWidth * 1.2, 2) : strokeWidth

    const d = polylines
      .map((line) => polylineToSmoothPath(line))
      .filter(Boolean)
      .join(' ')

    if (!d) continue

    // Static base contour line
    paths.push(
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round" />`,
    )

    // Traveling luminous contour pulse along alternating elevation bands
    if (animated && (l % 2 === 0 || isAccent)) {
      const dashLen = width > 500 ? 34 : 22
      const gapLen = width > 500 ? 78 : 54
      const cycle = dashLen + gapLen
      const dir = l % 4 === 0 ? -1 : 1
      const dur = 8 + (l % 4) * 2.5
      const pulseOpacity = round(Math.min(0.45, opacity * 2.15), 3)

      paths.push(
        `<path d="${d}" fill="none" stroke="${color}" stroke-width="${round(sw * 1.35, 2)}" stroke-opacity="${pulseOpacity}" stroke-dasharray="${dashLen} ${gapLen}" stroke-linecap="round" stroke-linejoin="round">` +
          `<animate attributeName="stroke-dashoffset" from="0" to="${dir * cycle}" dur="${dur}s" repeatCount="indefinite" />` +
          `</path>`,
      )
    }
  }

  return `<g class="topo-contours">${paths.join('\n')}</g>`
}

function buildElevationField(options: {
  width: number
  height: number
  cols: number
  rows: number
  seed: number
  peakBiasX: number
}): number[][] {
  const { cols, rows, seed, peakBiasX } = options
  const field: number[][] = []

  for (let r = 0; r <= rows; r += 1) {
    const row: number[] = []
    const ny = r / rows
    for (let c = 0; c <= cols; c += 1) {
      const nx = c / cols

      const dx1 = nx - peakBiasX
      const dy1 = ny - 0.48
      const ridge1 = Math.exp(-(dx1 * dx1 * 6.5 + dy1 * dy1 * 9.5))

      const dx2 = nx - (1 - peakBiasX * 0.68)
      const dy2 = ny - 0.78
      const ridge2 = 0.72 * Math.exp(-(dx2 * dx2 * 8.0 + dy2 * dy2 * 10.0))

      const wave =
        0.22 * Math.sin(nx * 6.2 + seed) * Math.cos(ny * 4.8 - seed * 0.4) +
        0.11 * Math.sin((nx * 1.7 + ny * 2.1) * 5.3 + seed * 1.9) +
        0.06 * Math.cos((nx * 3.1 - ny * 2.4) * 6.0)

      row.push(ridge1 + ridge2 + wave)
    }
    field.push(row)
  }

  return field
}

function extractSegments(options: {
  field: number[][]
  cols: number
  rows: number
  cellW: number
  cellH: number
  threshold: number
}): Segment[] {
  const { field, cols, rows, cellW, cellH, threshold } = options
  const segments: Segment[] = []

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const tl = field[r][c]
      const tr = field[r][c + 1]
      const br = field[r + 1][c + 1]
      const bl = field[r + 1][c]

      const code =
        (tl >= threshold ? 8 : 0) |
        (tr >= threshold ? 4 : 0) |
        (br >= threshold ? 2 : 0) |
        (bl >= threshold ? 1 : 0)

      if (code === 0 || code === 15) continue

      const x = c * cellW
      const y = r * cellH

      const top = { x: x + interp(tl, tr, threshold) * cellW, y }
      const right = { x: x + cellW, y: y + interp(tr, br, threshold) * cellH }
      const bottom = { x: x + interp(bl, br, threshold) * cellW, y: y + cellH }
      const left = { x, y: y + interp(tl, bl, threshold) * cellH }

      const push = (a: { x: number; y: number }, b: { x: number; y: number }) => {
        segments.push({
          x1: round(a.x, 1),
          y1: round(a.y, 1),
          x2: round(b.x, 1),
          y2: round(b.y, 1),
        })
      }

      switch (code) {
        case 1:
        case 14:
          push(left, bottom)
          break
        case 2:
        case 13:
          push(bottom, right)
          break
        case 3:
        case 12:
          push(left, right)
          break
        case 4:
        case 11:
          push(top, right)
          break
        case 5:
          push(top, left)
          push(bottom, right)
          break
        case 6:
        case 9:
          push(top, bottom)
          break
        case 7:
        case 8:
          push(top, left)
          break
        case 10:
          push(top, right)
          push(left, bottom)
          break
      }
    }
  }

  return segments
}

function interp(v1: number, v2: number, threshold: number): number {
  const diff = v2 - v1
  if (Math.abs(diff) < 1e-6) return 0.5
  return Math.max(0, Math.min(1, (threshold - v1) / diff))
}

function stitchSegments(segments: Segment[]): { x: number; y: number }[][] {
  const key = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`
  const used = new Array<boolean>(segments.length).fill(false)
  const adjacency = new Map<string, number[]>()

  for (let i = 0; i < segments.length; i += 1) {
    const s = segments[i]
    const k1 = key(s.x1, s.y1)
    const k2 = key(s.x2, s.y2)
    adjacency.set(k1, [...(adjacency.get(k1) ?? []), i])
    adjacency.set(k2, [...(adjacency.get(k2) ?? []), i])
  }

  const polylines: { x: number; y: number }[][] = []

  for (let i = 0; i < segments.length; i += 1) {
    if (used[i]) continue
    used[i] = true
    const first = segments[i]
    const chain: { x: number; y: number }[] = [
      { x: first.x1, y: first.y1 },
      { x: first.x2, y: first.y2 },
    ]

    while (true) {
      const tail = chain[chain.length - 1]
      const nextIdx = findUnused(adjacency.get(key(tail.x, tail.y)), used)
      if (nextIdx === -1) break
      used[nextIdx] = true
      const seg = segments[nextIdx]
      const matchesStart = key(seg.x1, seg.y1) === key(tail.x, tail.y)
      chain.push(matchesStart ? { x: seg.x2, y: seg.y2 } : { x: seg.x1, y: seg.y1 })
    }

    while (true) {
      const head = chain[0]
      const prevIdx = findUnused(adjacency.get(key(head.x, head.y)), used)
      if (prevIdx === -1) break
      used[prevIdx] = true
      const seg = segments[prevIdx]
      const matchesStart = key(seg.x1, seg.y1) === key(head.x, head.y)
      chain.unshift(matchesStart ? { x: seg.x2, y: seg.y2 } : { x: seg.x1, y: seg.y1 })
    }

    if (chain.length >= 3) {
      polylines.push(chain)
    }
  }

  return polylines
}

function findUnused(candidates: number[] | undefined, used: boolean[]): number {
  if (!candidates) return -1
  for (const idx of candidates) {
    if (!used[idx]) return idx
  }
  return -1
}

function polylineToSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length < 2) return ''
  const parts = [`M${points[0].x} ${points[0].y}`]
  for (let i = 1; i < points.length - 1; i += 1) {
    const midX = round((points[i].x + points[i + 1].x) / 2, 1)
    const midY = round((points[i].y + points[i + 1].y) / 2, 1)
    parts.push(`Q${points[i].x} ${points[i].y} ${midX} ${midY}`)
  }
  const last = points[points.length - 1]
  parts.push(`L${last.x} ${last.y}`)
  return parts.join(' ')
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}
