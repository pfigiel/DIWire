import type { Point } from '@/floor-plan/utils/geometry'
import { lies, openingPlaceOf, runOf, type Segment } from '@/floor-plan/utils/openings'
import { isDivider, wallRectOf } from '@/floor-plan/utils/walls'
import type { ElectricalPoint, Opening, Wall } from '@/projects/api/project-query'
import { epsilon, faceSegmentsOf, segmentAtOf } from './wall-faces'

type Side = ElectricalPoint['anchor']

/** How big a point's symbol is drawn, in screen pixels, whatever the zoom. */
export const symbolRadiusPx = 11
/**
 * How close a box's centre may come to a corner or to an opening down to the floor: half a cover
 * plate, which is 80 to 85 mm across, since a plate cannot run into the wall beside it.
 */
export const clearanceCm = 4

const hostOf = (walls: Wall[], id: string) => {
  const wall = walls.find((candidate) => candidate.id === id)

  return wall === undefined || isDivider(wall) ? undefined : wall
}

const cornerOf = ({ anchor, anchorWallId }: ElectricalPoint, host: Wall, walls: Wall[]) => {
  const wall = anchorWallId === null ? host : walls.find(({ id }) => id === anchorWallId)

  if (wall === undefined) return undefined

  const { along } = runOf(wallRectOf(wall, walls), lies(host))

  // Its own end faces outwards and a crossing wall's face inwards, so the two read opposite ways.
  return (anchor === 'from') === (anchorWallId === null) ? along.start : along.end
}

/** Where the point's centre lies along its wall, or nothing once the wall or its corner is gone. */
const alongOf = (point: ElectricalPoint, walls: Wall[]) => {
  const host = hostOf(walls, point.wallId)
  const corner = host === undefined ? undefined : cornerOf(point, host, walls)

  if (corner === undefined) return undefined

  return point.anchor === 'from' ? corner + point.offsetCm : corner - point.offsetCm
}

const anchoredOf = (
  point: ElectricalPoint,
  along: number,
  segment: Segment,
  side: Side,
): ElectricalPoint => ({
  ...point,
  anchor: side,
  anchorWallId: side === 'from' ? segment.fromWallId : segment.toWallId,
  offsetCm: side === 'from' ? along - segment.start : segment.end - along,
})

/** The point on its wall face, with how far it is from the corner on either side. */
export const pointPlaceOf = (point: ElectricalPoint, walls: Wall[]) => {
  const host = hostOf(walls, point.wallId)
  const along = alongOf(point, walls)
  const segment =
    host === undefined || along === undefined
      ? undefined
      : segmentAtOf(faceSegmentsOf(host, point.face, walls), along)

  if (host === undefined || along === undefined || segment === undefined) return undefined

  const { across } = runOf(wallRectOf(host, walls), lies(host))

  return {
    host,
    along,
    segment,
    level: point.face === 'min' ? across.start : across.end,
    /** Which way across the wall the room in front of the face lies. */
    outwards: point.face === 'min' ? -1 : 1,
    distances: { from: along - segment.start, to: segment.end - along },
  }
}

export type PointPlace = NonNullable<ReturnType<typeof pointPlaceOf>>

/** Where the point's symbol is centred on the sheet at this zoom: just off its face, in the room. */
export const symbolCenterOf = ({ host, along, level, outwards }: PointPlace, scale: number) => {
  const across = level + (outwards * symbolRadiusPx) / scale

  return lies(host) ? { x: along, y: across } : { x: across, y: along }
}

export const pointAtOf = (
  points: ElectricalPoint[],
  walls: Wall[],
  { x, y }: Point,
  scale: number,
) =>
  points.find((point) => {
    const place = pointPlaceOf(point, walls)

    if (place === undefined) return false

    const center = symbolCenterOf(place, scale)

    return Math.hypot(x - center.x, y - center.y) * scale <= symbolRadiusPx
  })

const distanceToWallOf = (wall: Wall, walls: Wall[], { x, y }: Point) => {
  const rect = wallRectOf(wall, walls)
  const dx = Math.max(rect.x - x, 0, x - (rect.x + rect.width))
  const dy = Math.max(rect.y - y, 0, y - (rect.y + rect.height))

  return Math.hypot(dx, dy)
}

/** Why a socket cannot go where it was aimed: too short a stretch of wall, or an opening to the floor. */
type Refusal = 'tight' | Opening['kind']

/** What keeps a box centred at a spot on its stretch of face from room for its cover plate, if anything. */
const refusalAt = (
  host: Wall,
  segment: Segment,
  along: number,
  walls: Wall[],
  openings: Opening[],
): Refusal | undefined => {
  if (
    along < segment.start + clearanceCm - epsilon ||
    along > segment.end - clearanceCm + epsilon
  ) {
    return 'tight'
  }

  const blocker = openings.find((opening) => {
    // A window leaves wall below its sill, where a socket often goes; a door, or a window down to the
    // floor, leaves none.
    const reachesFloor = opening.kind !== 'window' || (opening.sillCm ?? 0) <= 0
    const place =
      opening.wallId === host.id && reachesFloor ? openingPlaceOf(opening, walls) : undefined

    return (
      place !== undefined &&
      along > place.span.start - clearanceCm + epsilon &&
      along < place.span.end + clearanceCm - epsilon
    )
  })

  return blocker?.kind
}

type Placement = {
  id: string
  /** Where the pointer is on the sheet. */
  at: Point
  /** How far from a wall the pointer may be and still snap to it, on the sheet. */
  reach: number
  walls: Wall[]
  openings: Opening[]
}

/**
 * A new socket on the wall face nearest a point, measured from the closer corner and kept clear of
 * them, with why it cannot stay there if it cannot; nothing where no face is in reach.
 */
export const placedPointOf = ({
  id,
  at,
  reach,
  walls,
  openings,
}: Placement): { point: ElectricalPoint; refusal: Refusal | undefined } | undefined => {
  const [host] = walls
    .filter((wall) => !isDivider(wall))
    .map((wall) => ({ wall, distance: distanceToWallOf(wall, walls, at) }))
    .filter(({ distance }) => distance <= reach)
    .sort((a, b) => a.distance - b.distance)
    .map(({ wall }) => wall)

  if (host === undefined) return undefined

  const lying = lies(host)
  const along = lying ? at.x : at.y
  const face = (lying ? at.y : at.x) < host.center ? 'min' : 'max'
  const segment = segmentAtOf(faceSegmentsOf(host, face, walls), along)

  if (segment === undefined) return undefined

  const side = along - segment.start <= segment.end - along ? 'from' : 'to'
  const length = segment.end - segment.start
  // Whole centimetres from the corner, as a plan gives them, pulled in where the pointer comes closer
  // to a corner than a cover plate allows; a stretch too short for a plate holds it at its middle.
  const offsetCm =
    length < 2 * clearanceCm
      ? length / 2
      : Math.min(
          Math.max(
            Math.round(side === 'from' ? along - segment.start : segment.end - along),
            clearanceCm,
          ),
          length - clearanceCm,
        )
  const centre = side === 'from' ? segment.start + offsetCm : segment.end - offsetCm
  const point = anchoredOf(
    {
      id,
      wallId: host.id,
      face,
      anchor: side,
      anchorWallId: null,
      offsetCm: 0,
      elements: [{ kind: 'socket', quantity: 1 }],
    },
    centre,
    segment,
    side,
  )

  return { point, refusal: refusalAt(host, segment, centre, walls, openings) }
}

export const distancedPointOf = (
  point: ElectricalPoint,
  side: Side,
  distanceCm: number,
  walls: Wall[],
  openings: Opening[],
): ElectricalPoint | undefined => {
  const place = pointPlaceOf(point, walls)

  if (place === undefined) return undefined

  const { host, segment } = place
  const along = side === 'from' ? segment.start + distanceCm : segment.end - distanceCm

  return refusalAt(host, segment, along, walls, openings) === undefined
    ? anchoredOf(point, along, segment, side)
    : undefined
}

/** The points that still have a wall face to sit on; walls change under them. */
export const standingPointsOf = (points: ElectricalPoint[], walls: Wall[]) =>
  points.filter((point) => pointPlaceOf(point, walls) !== undefined)

/**
 * The points after their walls were redrawn: each stays where it stood and is measured from the
 * corner now nearest on its side, as openings are. One whose wall or face is gone is dropped.
 */
export const carriedPointsOf = (points: ElectricalPoint[], before: Wall[], after: Wall[]) =>
  points.flatMap((point) => {
    const along = alongOf(point, before)
    const host = hostOf(after, point.wallId)
    const segment =
      along === undefined || host === undefined
        ? undefined
        : segmentAtOf(faceSegmentsOf(host, point.face, after), along)

    return along === undefined || segment === undefined
      ? []
      : [anchoredOf(point, along, segment, point.anchor)]
  })
