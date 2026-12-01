import type { FloorRow } from '../database'

export const floorColumns =
  'id, position, step, plan, rotation_deg, crop, outline, walls, locks, rooms, openings, points'

type Row = Pick<
  FloorRow,
  | 'id'
  | 'position'
  | 'step'
  | 'plan'
  | 'rotation_deg'
  | 'crop'
  | 'outline'
  | 'walls'
  | 'locks'
  | 'rooms'
  | 'openings'
  | 'points'
>

export const floorOf = ({ rotation_deg: rotationDeg, ...row }: Row) => ({ ...row, rotationDeg })
