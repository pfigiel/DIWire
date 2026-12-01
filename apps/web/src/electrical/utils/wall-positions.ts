import type { Point } from '@/floor-plan/utils/geometry'
import { lies, openingPlaceOf, runOf, type Segment } from '@/floor-plan/utils/openings'
import { isDivider, wallRectOf } from '@/floor-plan/utils/walls'
import type { Opening, Wall, WallPosition } from '@/projects/api/project-query'
import { epsilon, faceSegmentsOf, segmentAtOf } from './wall-faces'

export type WallSide = WallPosition['anchor']

/**
 * How close a box's centre may come to a corner or to an opening down to the floor: half a cover
 * plate, which is 80 to 85 mm across, since a plate cannot run into the wall beside it.
 */
export const clearanceCm = 4

/** Why a point cannot go where it was aimed on a wall: too short a stretch, or an opening to the floor. */
export type WallRefusal = 'tight' | Opening['kind']

const hostOf = (walls: Wall[], id: string) => {
  const wall = walls.find((candidate) => candidate.id === id)

  return wall === undefined || isDivider(wall) ? undefined : wall
}

const cornerOf = ({ anchor, anchorWallId }: WallPosition, host: Wall, walls: Wall[]) => {
  const wall = anchorWallId === null ? host : walls.find(({ id }) => id === anchorWallId)

  if (wall === undefined) return undefined

  const { along } = runOf(wallRectOf(wall, walls), lies(host))

  // Its own end faces outwards and a crossing wall's face inwards, so the two read opposite ways.
  return (anchor === 'from') === (anchorWallId === null) ? along.start : along.end
}

/** Where the point's centre lies along its wall, or nothing once the wall or its corner is gone. */
const alongOf = (position: WallPosition, walls: Wall[]) => {
  const host = hostOf(walls, position.wallId)
  const corner = host === undefined ? undefined : cornerOf(position, host, walls)

  if (corner === undefined) return undefined

  return position.anchor === 'from' ? corner + position.offsetCm : corner - position.offsetCm
}

const anchoredOf = (
  position: WallPosition,
  along: number,
  segment: Segment,
  side: WallSide,
): WallPosition => ({
  ...position,
  anchor: side,
  anchorWallId: side === 'from' ? segment.fromWallId : segment.toWallId,
  offsetCm: side === 'from' ? along - segment.start : segment.end - along,
})

/** The point on its wall face, with how far it is from the corner on either side. */
export const wallPlaceOf = (position: WallPosition, walls: Wall[]) => {
  const host = hostOf(walls, position.wallId)
  const along = alongOf(position, walls)
  const segment =
    host === undefined || along === undefined
      ? undefined
      : segmentAtOf(faceSegmentsOf(host, position.face, walls), along)

  if (host === undefined || along === undefined || segment === undefined) return undefined

  const { across } = runOf(wallRectOf(host, walls), lies(host))

  return {
    host,
    along,
    segment,
    level: position.face === 'min' ? across.start : across.end,
    /** Which way across the wall the room in front of the face lies. */
    outwards: position.face === 'min' ? -1 : 1,
    distances: { from: along - segment.start, to: segment.end - along },
  }
}

export type WallPlace = NonNullable<ReturnType<typeof wallPlaceOf>>

/** A point on the face, `away` from it into the room; how a symbol or a mark stands off its wall. */
export const offFaceOf = ({ host, level, outwards }: WallPlace, along: number, away: number) => {
  const across = level + outwards * away

  return lies(host) ? { x: along, y: across } : { x: across, y: along }
}

const distanceToWallOf = (wall: Wall, walls: Wall[], { x, y }: Point) => {
  const rect = wallRectOf(wall, walls)
  const dx = Math.max(rect.x - x, 0, x - (rect.x + rect.width))
  const dy = Math.max(rect.y - y, 0, y - (rect.y + rect.height))

  return Math.hypot(dx, dy)
}

/** What keeps a box centred at a spot on its stretch of face from room for its cover plate, if anything. */
const refusalAt = (
  host: Wall,
  segment: Segment,
  along: number,
  walls: Wall[],
  openings: Opening[],
): WallRefusal | undefined => {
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

type Aim = {
  /** Where the pointer is on the sheet. */
  at: Point
  /** How far from a wall the pointer may be and still snap to it, on the sheet. */
  reach: number
  walls: Wall[]
  openings: Opening[]
}

/**
 * A place on the wall face nearest a point, measured from the closer corner and kept clear of it,
 * with why a point cannot stay there if it cannot; nothing where no face is in reach.
 */
export const aimedWallPositionOf = ({
  at,
  reach,
  walls,
  openings,
}: Aim): { position: WallPosition; refusal: WallRefusal | undefined } | undefined => {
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
  const position = anchoredOf(
    { kind: 'wall', wallId: host.id, face, anchor: side, anchorWallId: null, offsetCm: 0 },
    centre,
    segment,
    side,
  )

  return { position, refusal: refusalAt(host, segment, centre, walls, openings) }
}

/** The place measured from the corner on one side instead, that distance away; nothing where that leaves no room. */
export const distancedWallPositionOf = (
  position: WallPosition,
  side: WallSide,
  distanceCm: number,
  walls: Wall[],
  openings: Opening[],
): WallPosition | undefined => {
  const place = wallPlaceOf(position, walls)

  if (place === undefined) return undefined

  const { host, segment } = place
  const along = side === 'from' ? segment.start + distanceCm : segment.end - distanceCm

  return refusalAt(host, segment, along, walls, openings) === undefined
    ? anchoredOf(position, along, segment, side)
    : undefined
}

/**
 * The place after its walls were redrawn: where it stood, measured from the corner now nearest on
 * its side, as openings are; nothing once its wall or face is gone.
 */
export const carriedWallPositionOf = (
  position: WallPosition,
  before: Wall[],
  after: Wall[],
): WallPosition | undefined => {
  const along = alongOf(position, before)
  const host = hostOf(after, position.wallId)
  const segment =
    along === undefined || host === undefined
      ? undefined
      : segmentAtOf(faceSegmentsOf(host, position.face, after), along)

  return along === undefined || segment === undefined
    ? undefined
    : anchoredOf(position, along, segment, position.anchor)
}
