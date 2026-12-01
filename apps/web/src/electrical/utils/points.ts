import type { Point } from '@/floor-plan/utils/geometry'
import { regionAtOf, type Region } from '@/floor-plan/utils/regions-of'
import type {
  ElectricalPoint,
  ElementKind,
  Opening,
  Outline,
  Wall,
} from '@/projects/api/project-query'
import {
  aimedFreePositionOf,
  carriedFreePositionOf,
  distancedFreePositionOf,
  freePlaceOf,
  freeStands,
  type Direction,
} from './free-positions'
import { prunedLinksOf } from './switch-links'
import {
  aimedWallPositionOf,
  carriedWallPositionOf,
  distancedWallPositionOf,
  offFaceOf,
  wallPlaceOf,
  type WallRefusal,
  type WallSide,
} from './wall-positions'

/** How big a point's symbol is drawn, in screen pixels, whatever the zoom. */
export const symbolRadiusPx = 11

/** Symbols are drawn on a 16-unit radius, then fitted to the plan's symbol size. */
export const symbolDesignRadius = 16
export const symbolFit = (symbolRadiusPx - 1) / symbolDesignRadius

/** Which of a point's distances: to a corner of its wall, or to the wall met one way across its room. */
export type MarkSide = WallSide | Direction

/** Why a point cannot go where it was aimed. */
export type Refusal = WallRefusal | 'inWall'

/** Where the point's symbol is centred on the sheet at this zoom: on a wall, just off its face, in the room. */
export const symbolCenterOf = ({ position }: ElectricalPoint, walls: Wall[], scale: number) => {
  if (position.kind === 'free') return freePlaceOf(position, walls)?.at

  const place = wallPlaceOf(position, walls)

  return place === undefined ? undefined : offFaceOf(place, place.along, symbolRadiusPx / scale)
}

/** The room a point stands in, judged where its symbol is drawn at full scale, just off the wall it is set into. */
export const roomOf = <Room extends { region: Region }>(
  point: ElectricalPoint,
  rooms: Room[],
  walls: Wall[],
) => {
  const center = symbolCenterOf(point, walls, 1)

  return center && rooms.find(({ region }) => regionAtOf([region], center) !== undefined)
}

export const pointAtOf = (
  points: ElectricalPoint[],
  walls: Wall[],
  { x, y }: Point,
  scale: number,
) =>
  points.find((point) => {
    const center = symbolCenterOf(point, walls, scale)

    return center !== undefined && Math.hypot(x - center.x, y - center.y) * scale <= symbolRadiusPx
  })

type Placement = {
  id: string
  kind: ElementKind
  /** Whether the point goes onto the wall face nearest the pointer, or stays where the pointer is. */
  snap: boolean
  /** Where the pointer is on the sheet. */
  at: Point
  /** How far from a wall the pointer may be and still snap to it, on the sheet. */
  reach: number
  walls: Wall[]
  openings: Opening[]
  outline: Outline
}

/** A new point where the pointer aims, with why it cannot stay there if it cannot; nothing where it cannot be aimed at all. */
export const placedPointOf = ({
  id,
  kind,
  snap,
  at,
  reach,
  walls,
  openings,
  outline,
}: Placement): { point: ElectricalPoint; refusal: Refusal | undefined } | undefined => {
  const aimed = snap
    ? aimedWallPositionOf({ at, reach, walls, openings })
    : aimedFreePositionOf({ at, walls, outline })

  return (
    aimed && {
      point: { id, position: aimed.position, elements: [{ kind, quantity: 1 }] },
      refusal: aimed.refusal,
    }
  )
}

/** The point moved to a typed distance on one side; nothing where it would not fit there. */
export const distancedPointOf = (
  point: ElectricalPoint,
  side: MarkSide,
  distanceCm: number,
  walls: Wall[],
  openings: Opening[],
): ElectricalPoint | undefined => {
  const { position } = point
  const moved =
    position.kind === 'wall'
      ? side === 'from' || side === 'to'
        ? distancedWallPositionOf(position, side, distanceCm, walls, openings)
        : undefined
      : side === 'from' || side === 'to'
        ? undefined
        : distancedFreePositionOf(position, side, distanceCm, walls)

  return moved && { ...point, position: moved }
}

/** The points that still have their walls to stand by, walls changing under them, and no link to one that went. */
export const standingPointsOf = (points: ElectricalPoint[], walls: Wall[]) =>
  prunedLinksOf(
    points.filter(({ position }) =>
      position.kind === 'wall'
        ? wallPlaceOf(position, walls) !== undefined
        : freeStands(position, walls),
    ),
  )

/** The points after their walls were redrawn, each kept where it stood; one left without its walls is dropped, with its links. */
export const carriedPointsOf = (points: ElectricalPoint[], before: Wall[], after: Wall[]) =>
  prunedLinksOf(
    points.flatMap((point) => {
      const { position } = point
      const carried =
        position.kind === 'wall'
          ? carriedWallPositionOf(position, before, after)
          : carriedFreePositionOf(position, before, after)

      return carried === undefined ? [] : [{ ...point, position: carried }]
    }),
  )
