import { lies, runOf, type Segment } from '@/floor-plan/utils/openings'
import { isDivider, wallRectOf } from '@/floor-plan/utils/walls'
import type { ElectricalPoint, Wall } from '@/projects/api/project-query'

/** Below this, two positions along a wall are the same one. */
export const epsilon = 0.01
/** A wall this close to a face stands against it, so the face's corner is there. */
const touchToleranceCm = 1

/**
 * The stretches of one face of a wall between the walls that meet it on that side. A wall joined to
 * the other face does not break this one, so an exterior wall's outer face runs uninterrupted.
 */
export const faceSegmentsOf = (
  host: Wall,
  face: ElectricalPoint['face'],
  walls: Wall[],
): Segment[] => {
  const lying = lies(host)
  const own = runOf(wallRectOf(host, walls), lying)
  const level = face === 'min' ? own.across.start : own.across.end
  const crossings = walls
    .filter((wall) => wall.orientation !== host.orientation && !isDivider(wall))
    .map((wall) => ({ id: wall.id, ...runOf(wallRectOf(wall, walls), lying) }))
    .filter(
      ({ along, across }) =>
        (face === 'min'
          ? across.start < level - epsilon && across.end >= level - touchToleranceCm
          : across.end > level + epsilon && across.start <= level + touchToleranceCm) &&
        along.end > own.along.start + epsilon &&
        along.start < own.along.end - epsilon,
    )
    .sort((a, b) => a.along.start - b.along.start)

  const segments: Segment[] = []
  let start = own.along.start
  let fromWallId: string | null = null

  for (const { id, along } of crossings) {
    if (along.start > start + epsilon) {
      segments.push({ start, end: along.start, fromWallId, toWallId: id })
    }

    if (along.end > start) {
      start = along.end
      fromWallId = id
    }
  }

  if (own.along.end > start + epsilon) {
    segments.push({ start, end: own.along.end, fromWallId, toWallId: null })
  }

  return segments
}

export const segmentAtOf = (segments: Segment[], along: number) =>
  segments.find(({ start, end }) => along >= start - epsilon && along <= end + epsilon)
