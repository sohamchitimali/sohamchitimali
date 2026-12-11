import { CARD_WIDTH, COLORS } from '../theme.ts'

const WIDTH = CARD_WIDTH.FULL
const HEIGHT = 24

/**
 * Minimalist topographic contour wave divider with an anime-HUD center diamond.
 */
export function renderDivider(): string {
  const mid = WIDTH / 2
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="presentation">`,
    `<path d="M0 12 Q140 3 280 12 T560 12 T840 12" fill="none" stroke="${COLORS.accentAlt}" stroke-width="1" stroke-opacity="0.35" />`,
    `<path d="M0 12 Q140 21 280 12 T560 12 T840 12" fill="none" stroke="${COLORS.accent}" stroke-width="1" stroke-opacity="0.28" />`,
    `<rect x="${mid - 16}" y="4" width="32" height="16" fill="#0d1117" />`,
    `<polygon points="${mid},6 ${mid + 6},12 ${mid},18 ${mid - 6},12" fill="${COLORS.accent}" fill-opacity="0.9" />`,
    `<circle cx="${mid - 14}" cy="12" r="1.5" fill="${COLORS.accentAlt}" />`,
    `<circle cx="${mid + 14}" cy="12" r="1.5" fill="${COLORS.accentAlt}" />`,
    `</svg>`,
  ].join('\n')
}
