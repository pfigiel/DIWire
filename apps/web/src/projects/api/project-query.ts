import { queryOptions } from '@tanstack/react-query'
import { fetchApi } from '@/auth/api/fetch-api'

export type Step = 'file' | 'crop' | 'scale' | 'walls' | 'dimensions' | 'openings'

/** How far a floor's plan has got: the furthest step reached, or done once past the last one. */
export type Progress = Step | 'done'

export type Rect = {
  x: number
  y: number
  width: number
  height: number
}

export type Plan = {
  name: string
  /** The page of a multi-page PDF the image was taken from; null for an image or a one-page PDF. */
  page: number | null
  imagePath: string
  width: number
  height: number
}

export type Outline = {
  widthCm: number
  heightCm: number
}

/** Where a wall stops: on another wall, which it then follows, or at a point of its own along its run. */
export type WallEnd = { wallId: string } | { position: number }

/** A divider is not a wall: it has no thickness and only splits an open space into rooms. */
export type WallKind = 'exterior' | 'loadBearing' | 'partition' | 'custom' | 'divider'

/** In centimetres, from the outline's top-left corner. */
export type Wall = {
  id: string
  orientation: 'horizontal' | 'vertical'
  /** The centre line's place across the wall's run: y for a horizontal wall, x for a vertical one. */
  center: number
  thicknessCm: number
  kind: WallKind
  from: WallEnd
  to: WallEnd
}

/** A verified dimension: the distance from one wall face to another, each named "<wall id>:<min|max|from|to>". */
export type Lock = {
  a: string
  b: string
  valueCm: number
}

/** A name the user gave a room. Rooms are derived from the walls, so it belongs to whichever room holds its point. */
export type RoomName = {
  name: string
  x: number
  y: number
}

/**
 * A door, a window or a garage door in a wall. It sits a distance from a corner of that wall, since that is what a
 * plan gives and what stays true when walls move: the corner is the face of a wall crossing this
 * one, or this wall's own end.
 */
export type Opening = {
  id: string
  wallId: string
  kind: 'door' | 'window' | 'garage'
  /** The whole opening in the wall; for a door that is its frame included. */
  widthCm: number
  /** The door's leaf alone, which is what swings; null for anything but a door. */
  leafWidthCm: number | null
  /** How high above the floor a window starts; null for anything but a window. */
  sillCm: number | null
  /** Which side of the opening its corner is on, along the wall's run. */
  anchor: 'from' | 'to'
  /** The crossing wall whose face is the corner; null when it is the wall's own end. */
  anchorWallId: string | null
  /** From the corner to the opening's nearer edge. */
  offsetCm: number
  /** A door's hinged edge, and the side of the wall it swings out to; nothing else uses either. */
  hinge: 'from' | 'to'
  opensTo: 'min' | 'max'
}

export type ElementKind =
  | 'socket'
  | 'threePhaseSocket'
  | 'lightPoint'
  | 'switch'
  | 'rj45Socket'
  | 'networkWireEnd'
  | 'tvSocket'
  | 'tvWireEnd'
  | 'speaker'
  | 'speakerWireEnd'
  | 'wireEnd230'
  | 'wireEnd400'

/** One kind of fitting in a point, and how many of it the box holds. */
export type PointElement = {
  kind: ElementKind
  quantity: number
}

/**
 * A point set into a wall face. It is measured as an opening is, from a corner of its wall, but to
 * its centre and along one face of the wall.
 */
export type WallPosition = {
  kind: 'wall'
  wallId: string
  /** The face of the wall the box is set into: the one nearer the outline's start across the wall, or the far one. */
  face: 'min' | 'max'
  anchor: 'from' | 'to'
  /** The crossing wall whose face is the corner; null when it is the wall's own end. */
  anchorWallId: string | null
  offsetCm: number
}

/** A point's place on one axis: this far from a face of a wall, the face being that wall's lower or upper edge on the axis. */
export type AxisAnchor = {
  wallId: string
  face: 'min' | 'max'
  offsetCm: number
}

/** A point anywhere in a room, such as a ceiling light, measured on each axis from a wall face beside it. */
export type FreePosition = {
  kind: 'free'
  x: AxisAnchor
  y: AxisAnchor
}

/** A place where electrical fittings go: one box, holding any mix of them. */
export type ElectricalPoint = {
  id: string
  position: WallPosition | FreePosition
  elements: PointElement[]
  /** Missing on points stored before notes existed. */
  note?: string
  /** The light points this point's switch turns on; missing on points stored before links existed. */
  controls?: string[]
}

export type Floor = {
  id: string
  position: number
  /** The furthest step the floor has reached, not the one on screen. */
  step: Progress
  plan: Plan | null
  rotationDeg: number
  /** In image pixels, in the rotated image's space with the origin at the image's centre. */
  crop: Rect | null
  outline: Outline | null
  walls: Wall[]
  locks: Lock[]
  rooms: RoomName[]
  openings: Opening[]
  points: ElectricalPoint[]
}

export type Project = {
  id: string
  name: string
  floors: Floor[]
}

export const projectQuery = (projectId: string) =>
  queryOptions({
    queryKey: ['projects', projectId],
    queryFn: () => fetchApi<Project>(`/projects/${projectId}`),
  })
