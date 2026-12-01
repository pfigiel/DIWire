import { lies } from '@/floor-plan/utils/openings'
import { labelSizeOf, type SpanMark } from '@/floor-plan/utils/span-mark-of'
import { spanLabelOf } from '@/formatting/labels'
import { symbolRadiusPx, type PointPlace } from './points'

/** Beyond the symbol, so the line and its labels never run over it. */
const offsetPx = 2 * symbolRadiusPx + 18
const gapPx = 4

/** The point's distance to the corner on either side of its face, drawn in the room in front of it. */
export const pointMarksOf = (
  { host, along, level, outwards, segment, distances }: PointPlace,
  scale: number,
) => {
  const lying = lies(host)
  const across = level + (outwards * offsetPx) / scale
  const pointOf = (at: number) => (lying ? { x: at, y: across } : { x: across, y: at })

  const markOf = (side: 'from' | 'to') => {
    const label = spanLabelOf(distances[side])
    const size = labelSizeOf(label, false)
    // Clear of the point itself, so the two labels never meet over a short stretch.
    const reach = Math.max(
      distances[side] / 2,
      ((lying ? size.width : size.height) / 2 + gapPx) / scale,
    )
    const mark: SpanMark =
      side === 'from'
        ? { from: pointOf(segment.start), to: pointOf(along), labelAt: pointOf(along - reach) }
        : { from: pointOf(along), to: pointOf(segment.end), labelAt: pointOf(along + reach) }

    return { side, mark, label }
  }

  return [markOf('from'), markOf('to')]
}
