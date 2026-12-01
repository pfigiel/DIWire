import { lies } from '@/floor-plan/utils/openings'
import { labelSizeOf, type SpanMark } from '@/floor-plan/utils/span-mark-of'
import { spanLabelOf } from '@/formatting/labels'
import type { ElectricalPoint, Wall } from '@/projects/api/project-query'
import { freePlaceOf } from './free-positions'
import { symbolRadiusPx, type MarkSide } from './points'
import { offFaceOf, wallPlaceOf, type WallSide } from './wall-positions'

/** On a wall, beyond the symbol, so the line and its labels never run over it. */
const offsetPx = 2 * symbolRadiusPx + 18
const gapPx = 4

type Mark = {
  side: MarkSide
  mark: SpanMark
  label: string
}

/** How far along a mark its label sits: midway, or clear of the point and the other labels on a short one. */
const reachOf = (
  distance: number,
  label: string,
  lying: boolean,
  clearPx: number,
  scale: number,
) => {
  const size = labelSizeOf(label, false)

  return Math.max(distance / 2, ((lying ? size.width : size.height) / 2 + clearPx) / scale)
}

/**
 * The point's distances, drawn on the plan: on a wall, to the corner on either side of its face, in
 * the room in front of it; in a room, to the wall met in each of the four directions.
 */
export const pointMarksOf = (
  { position }: ElectricalPoint,
  walls: Wall[],
  scale: number,
): Mark[] => {
  if (position.kind === 'free') {
    const place = freePlaceOf(position, walls)

    if (place === undefined) return []

    const { at, ends } = place

    return ends.map(({ direction, axis, to, distance }) => {
      const label = spanLabelOf(distance)
      const sign = to < at[axis] ? -1 : 1
      const reach = reachOf(distance, label, axis === 'x', symbolRadiusPx + gapPx, scale)
      const pointOf = (value: number) =>
        axis === 'x' ? { x: value, y: at.y } : { x: at.x, y: value }

      return {
        side: direction,
        mark: {
          from: pointOf(at[axis]),
          to: pointOf(to),
          labelAt: pointOf(at[axis] + sign * reach),
        },
        label,
      }
    })
  }

  const place = wallPlaceOf(position, walls)

  if (place === undefined) return []

  const { host, along, segment, distances } = place
  const lying = lies(host)
  const away = offsetPx / scale
  const pointOf = (at: number) => offFaceOf(place, at, away)

  const markOf = (side: WallSide): Mark => {
    const label = spanLabelOf(distances[side])
    // Clear of the point itself, so the two labels never meet over a short stretch.
    const reach = reachOf(distances[side], label, lying, gapPx, scale)
    const mark: SpanMark =
      side === 'from'
        ? { from: pointOf(segment.start), to: pointOf(along), labelAt: pointOf(along - reach) }
        : { from: pointOf(along), to: pointOf(segment.end), labelAt: pointOf(along + reach) }

    return { side, mark, label }
  }

  return [markOf('from'), markOf('to')]
}
