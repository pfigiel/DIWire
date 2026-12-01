import type { Point } from '@/floor-plan/utils/geometry'
import { isDivider, wallRectOf } from '@/floor-plan/utils/walls'
import type { AxisAnchor, FreePosition, Outline, Rect, Wall } from '@/projects/api/project-query'
import { epsilon } from './wall-faces'

export type Direction = 'left' | 'right' | 'up' | 'down'

type Axis = 'x' | 'y'

/** The first wall face met going one way from a point: which wall, which of its faces, and where on the axis. */
type Hit = {
  wallId: string
  face: AxisAnchor['face']
  at: number
}

const directions = ['left', 'right', 'up', 'down'] as const satisfies Direction[]

const axisOf = (direction: Direction): Axis =>
  direction === 'left' || direction === 'right' ? 'x' : 'y'

const oppositeOf = (direction: Direction): Direction =>
  (({ left: 'right', right: 'left', up: 'down', down: 'up' }) as const)[direction]

/** Whether a direction runs towards smaller coordinates on its axis. */
const backwards = (direction: Direction) => direction === 'left' || direction === 'up'

const spanOf = (rect: Rect, axis: Axis) =>
  axis === 'x'
    ? { start: rect.x, end: rect.x + rect.width }
    : { start: rect.y, end: rect.y + rect.height }

const solidRectsOf = (walls: Wall[]) =>
  walls
    .filter((wall) => !isDivider(wall))
    .map((wall) => ({ id: wall.id, rect: wallRectOf(wall, walls) }))

/** A divider is no wall, so a point's distances run through it to the walls beyond. */
const hitOf = (at: Point, direction: Direction, walls: Wall[]): Hit | undefined => {
  const axis = axisOf(direction)
  const cross = axis === 'x' ? 'y' : 'x'
  const [nearest] = solidRectsOf(walls)
    .filter(({ rect }) => {
      const band = spanOf(rect, cross)

      return at[cross] >= band.start - epsilon && at[cross] <= band.end + epsilon
    })
    .map(({ id, rect }): Hit => {
      const { start, end } = spanOf(rect, axis)

      return backwards(direction)
        ? { wallId: id, face: 'max', at: end }
        : { wallId: id, face: 'min', at: start }
    })
    .filter(({ at: face }) =>
      backwards(direction) ? face <= at[axis] + epsilon : face >= at[axis] - epsilon,
    )
    .sort((a, b) => Math.abs(a.at - at[axis]) - Math.abs(b.at - at[axis]))

  return nearest
}

const coordinateOf = ({ wallId, face, offsetCm }: AxisAnchor, axis: Axis, walls: Wall[]) => {
  const wall = walls.find(({ id }) => id === wallId)

  if (wall === undefined || isDivider(wall)) return undefined

  const { start, end } = spanOf(wallRectOf(wall, walls), axis)

  return face === 'max' ? end + offsetCm : start - offsetCm
}

const freeAtOf = ({ x, y }: FreePosition, walls: Wall[]) => {
  const at = { x: coordinateOf(x, 'x', walls), y: coordinateOf(y, 'y', walls) }

  return at.x === undefined || at.y === undefined ? undefined : { x: at.x, y: at.y }
}

const insideWall = ({ x, y }: Point, walls: Wall[]) =>
  solidRectsOf(walls).some(
    ({ rect }) =>
      x > rect.x + epsilon &&
      x < rect.x + rect.width - epsilon &&
      y > rect.y + epsilon &&
      y < rect.y + rect.height - epsilon,
  )

/** The point in its room, with the wall face it meets each way and how far that is. */
export const freePlaceOf = (position: FreePosition, walls: Wall[]) => {
  const at = freeAtOf(position, walls)

  if (at === undefined) return undefined

  const ends = directions.flatMap((direction) => {
    const hit = hitOf(at, direction, walls)
    const axis = axisOf(direction)

    return hit === undefined
      ? []
      : [{ direction, axis, to: hit.at, distance: Math.abs(hit.at - at[axis]) }]
  })

  return { at, ends }
}

/** The axis measured from the face met one way, that far from it. */
const anchoredOf = (hit: Hit, distanceCm: number): AxisAnchor => ({
  wallId: hit.wallId,
  face: hit.face,
  offsetCm: distanceCm,
})

/** On one axis, measured in whole centimetres from the nearer of the two faces either side. */
const nearerAnchorOf = (at: Point, axis: Axis, walls: Wall[]) => {
  const [lower, upper] = axis === 'x' ? (['left', 'right'] as const) : (['up', 'down'] as const)
  const [hit] = [hitOf(at, lower, walls), hitOf(at, upper, walls)]
    .filter((candidate) => candidate !== undefined)
    .sort((a, b) => Math.abs(a.at - at[axis]) - Math.abs(b.at - at[axis]))

  return hit === undefined ? undefined : anchoredOf(hit, Math.round(Math.abs(hit.at - at[axis])))
}

type Aim = {
  at: Point
  walls: Wall[]
  outline: Outline
}

/** A place in a room at a point, with whether it lands inside a wall; nothing off the building. */
export const aimedFreePositionOf = ({
  at,
  walls,
  outline,
}: Aim): { position: FreePosition; refusal: 'inWall' | undefined } | undefined => {
  if (at.x < 0 || at.y < 0 || at.x > outline.widthCm || at.y > outline.heightCm) return undefined

  const x = nearerAnchorOf(at, 'x', walls)
  const y = nearerAnchorOf(at, 'y', walls)

  if (x === undefined || y === undefined) return undefined

  const position = { kind: 'free', x, y } as const
  const placed = freeAtOf(position, walls)

  return placed === undefined
    ? undefined
    : { position, refusal: insideWall(placed, walls) ? 'inWall' : undefined }
}

/**
 * The place moved along one axis to that distance from the face met going one way; nothing where
 * that would pass the face met going the other.
 */
export const distancedFreePositionOf = (
  position: FreePosition,
  direction: Direction,
  distanceCm: number,
  walls: Wall[],
): FreePosition | undefined => {
  const at = freeAtOf(position, walls)
  const hit = at === undefined ? undefined : hitOf(at, direction, walls)

  if (at === undefined || hit === undefined) return undefined

  const axis = axisOf(direction)
  const opposite = hitOf(at, oppositeOf(direction), walls)
  const moved = backwards(direction) ? hit.at + distanceCm : hit.at - distanceCm
  const passes =
    opposite !== undefined &&
    (backwards(direction) ? moved > opposite.at + epsilon : moved < opposite.at - epsilon)

  return passes ? undefined : { ...position, [axis]: anchoredOf(hit, distanceCm) }
}

/** The place still has its walls and stands clear of them. */
export const freeStands = (position: FreePosition, walls: Wall[]) => {
  const at = freeAtOf(position, walls)

  return at !== undefined && !insideWall(at, walls)
}

/**
 * The place after its walls were redrawn: where it stood, measured on each axis from the face now
 * met on the side it was measured from; nothing once it would sit in a wall.
 */
export const carriedFreePositionOf = (
  position: FreePosition,
  before: Wall[],
  after: Wall[],
): FreePosition | undefined => {
  const at = freeAtOf(position, before)

  if (at === undefined || insideWall(at, after)) return undefined

  const carriedOf = (axis: Axis) => {
    const [lower, upper] = axis === 'x' ? (['left', 'right'] as const) : (['up', 'down'] as const)
    const [first, second] = position[axis].face === 'max' ? [lower, upper] : [upper, lower]
    const hit = hitOf(at, first, after) ?? hitOf(at, second, after)

    return hit === undefined ? undefined : anchoredOf(hit, Math.abs(hit.at - at[axis]))
  }

  const x = carriedOf('x')
  const y = carriedOf('y')

  return x === undefined || y === undefined ? undefined : { kind: 'free', x, y }
}
