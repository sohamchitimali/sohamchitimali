import {
  COLORS,
  FONTS,
  chamferedRectPath,
  escapeXml,
} from '../theme.ts'
import { renderTopographicPaths } from '../topo.ts'

export type ActionButtonSpec = {
  fileName: string
  label: string
  subLabel?: string
  accent: string
  filled?: boolean
  iconPath: string
  width: number
}

const BUTTON_HEIGHT = 38

export const ACTION_BUTTONS: ActionButtonSpec[] = [
  {
    fileName: 'btn-portfolio.svg',
    label: 'PORTFOLIO',
    subLabel: 'サイト',
    accent: COLORS.accent,
    filled: true,
    width: 158,
    iconPath:
      'M3 5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5Zm4 0v6m-4-3h8',
  },
  {
    fileName: 'btn-resume.svg',
    label: 'RESUME.PDF',
    subLabel: '履歴書',
    accent: COLORS.accentAlt,
    width: 162,
    iconPath:
      'M8 2v7m0 0-2.5-2.5M8 9l2.5-2.5M3 11.5v1A1.5 1.5 0 0 0 4.5 14h7a1.5 1.5 0 0 0 1.5-1.5v-1',
  },
  {
    fileName: 'btn-linkedin.svg',
    label: 'LINKEDIN',
    accent: '#38bdf8',
    width: 122,
    iconPath:
      'M4 6.5v6M4 4.2v.1M7.5 12.5V6.5m0 2c0-1.3 1-2 2.2-2 1.3 0 2.3.8 2.3 2.4v3.6',
  },
  {
    fileName: 'btn-leetcode.svg',
    label: 'LEETCODE',
    accent: '#fbbf24',
    width: 124,
    iconPath:
      'M6 4 2.5 8 6 12M10 4l3.5 4L10 12M9 3.5 7 12.5',
  },
  {
    fileName: 'btn-credly.svg',
    label: 'CREDLY',
    accent: COLORS.healthy,
    width: 112,
    iconPath:
      'M8 2 13 4.2v3.5c0 3.1-2.1 5.4-5 6.3-2.9-.9-5-3.2-5-6.3V4.2L8 2Zm-2 6 1.5 1.5L10.5 6.5',
  },
  {
    fileName: 'btn-email.svg',
    label: 'EMAIL',
    accent: COLORS.violet,
    width: 102,
    iconPath:
      'M2.5 4.5h11a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1Zm0 .5 5.5 3.6L13.5 5',
  },
]

export function renderActionButton(spec: ActionButtonSpec): string {
  const { width, label, subLabel, accent, filled = false, iconPath } = spec
  const framePath = chamferedRectPath(0.75, 0.75, width - 1.5, BUTTON_HEIGHT - 1.5, 7)
  const clipId = `btn-clip-${spec.fileName.replace(/[^a-z0-9]/gi, '')}`

  const topo = renderTopographicPaths({
    width,
    height: BUTTON_HEIGHT,
    levels: 4,
    cols: 12,
    rows: 5,
    seed: width * 0.13,
    stroke: accent,
    accentStroke: COLORS.value,
    baseOpacity: filled ? 0.2 : 0.14,
    strokeWidth: 0.85,
    animated: false,
  })

  const bgFill = filled ? accent : COLORS.surface
  const textFill = filled ? COLORS.background : COLORS.value
  const subFill = filled ? COLORS.background : accent

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${BUTTON_HEIGHT}" viewBox="0 0 ${width} ${BUTTON_HEIGHT}" role="img" aria-label="${escapeXml(label)}">`,
    `<title>${escapeXml(label)}</title>`,
    `<defs><clipPath id="${clipId}"><path d="${framePath}" /></clipPath></defs>`,
    `<path d="${framePath}" fill="${bgFill}" fill-opacity="${filled ? '0.96' : '0.98'}" />`,
    `<g clip-path="url(#${clipId})">${topo}</g>`,
    `<path d="${framePath}" fill="none" stroke="${accent}" stroke-width="1.3" stroke-opacity="0.85" />`,
    `<path d="M${width - 9} 3 H${width - 3} V9" fill="none" stroke="${filled ? COLORS.value : accent}" stroke-width="1.4" opacity="0.9" />`,
    `<g transform="translate(11, 11)" fill="none" stroke="${filled ? COLORS.background : accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">`,
    `  <path d="${iconPath}" />`,
    `</g>`,
    `<text x="33" y="23.5" fill="${textFill}" font-family="${FONTS.mono}" font-size="11.5" font-weight="700" letter-spacing="0.8">${escapeXml(label)}</text>`,
    subLabel
      ? `<text x="${width - 11}" y="23" fill="${subFill}" font-family="${FONTS.mono}" font-size="9.5" font-weight="700" text-anchor="end" opacity="${filled ? '0.85' : '0.8'}">${escapeXml(subLabel)}</text>`
      : '',
    '</svg>',
  ]
    .filter(Boolean)
    .join('\n')
}
