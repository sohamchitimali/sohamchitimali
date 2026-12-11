import { CARD_WIDTH, COLORS } from '../theme.ts'

const WIDTH = CARD_WIDTH.FULL
const HEIGHT = 24

/**
 * Topographic contour wave divider with traveling SMIL pulse and center diamond reticle.
 */
export function renderDivider(): string {
  const mid = WIDTH / 2
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="presentation">`,
    `<path d="M0 12 Q140 3 280 12 T560 12 T840 12" fill="none" stroke="${COLORS.accentAlt}" stroke-width="1" stroke-opacity="0.28" />`,
    `<path d="M0 12 Q140 21 280 12 T560 12 T840 12" fill="none" stroke="${COLORS.accent}" stroke-width="1" stroke-opacity="0.24" />`,
    `<path d="M0 12 Q140 3 280 12 T560 12 T840 12" fill="none" stroke="${COLORS.accentAlt}" stroke-width="1.4" stroke-opacity="0.7" stroke-dasharray="48 160">`,
    `  <animate attributeName="stroke-dashoffset" from="0" to="-208" dur="7s" repeatCount="indefinite" />`,
    `</path>`,
    `<path d="M0 12 Q140 21 280 12 T560 12 T840 12" fill="none" stroke="${COLORS.accent}" stroke-width="1.4" stroke-opacity="0.65" stroke-dasharray="48 160">`,
    `  <animate attributeName="stroke-dashoffset" from="0" to="208" dur="8.5s" repeatCount="indefinite" />`,
    `</path>`,
    `<rect x="${mid - 16}" y="4" width="32" height="16" fill="#0d1117" />`,
    `<polygon points="${mid},6 ${mid + 6},12 ${mid},18 ${mid - 6},12" fill="${COLORS.accent}" fill-opacity="0.92" />`,
    `<circle cx="${mid - 14}" cy="12" r="1.5" fill="${COLORS.accentAlt}" />`,
    `<circle cx="${mid + 14}" cy="12" r="1.5" fill="${COLORS.accentAlt}" />`,
    `</svg>`,
  ].join('\n')
}
