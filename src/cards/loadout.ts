import { PROFILE_CONFIG } from '../config.ts'
import {
  CARD_PADDING_X,
  CARD_WIDTH,
  COLORS,
  FONTS,
  cardFrame,
  chamferedRectPath,
  escapeXml,
  svgText,
} from '../theme.ts'

const CARD_HEIGHT = 186
const START_Y = 58
const ROW_STEP = 31

export function renderLoadout(): string {
  const body: string[] = []
  let y = START_Y

  for (const group of PROFILE_CONFIG.loadout) {
    // Category label on the left
    body.push(
      svgText({
        content: group.category,
        x: CARD_PADDING_X,
        y: y + 14,
        fill: 'accentAlt',
        size: 11,
        font: 'mono',
        weight: 700,
        letterSpacing: 0.8,
      }),
    )

    // Chamfered pill badges across the row
    let pillX = 148
    for (const item of group.items) {
      const pillW = Math.max(66, item.length * 7.6 + 22)
      const pillPath = chamferedRectPath(pillX, y - 2, pillW, 22, 5)
      body.push(
        `<path d="${pillPath}" fill="${COLORS.surface}" stroke="${COLORS.accentAlt}" stroke-opacity="0.32" stroke-width="1" />`,
      )
      body.push(
        `<text x="${pillX + pillW / 2}" y="${y + 12.5}" fill="${COLORS.value}" font-family="${FONTS.mono}" font-size="11" text-anchor="middle">${escapeXml(item)}</text>`,
      )
      pillX += pillW + 10
    }

    y += ROW_STEP
  }

  return cardFrame({
    width: CARD_WIDTH.FULL,
    height: CARD_HEIGHT,
    title: 'loadout',
    jpTag: '技術スタック',
    meta: 'arsenal',
    topoSeed: 29.8,
    topoOpacity: 0.08,
    ariaLabel: 'Technical stack and tools',
    body: body.join('\n'),
  })
}
