import { pointPlaceOf, symbolCenterOf, symbolRadiusPx } from '@/electrical/utils/points'
import type { ElectricalPoint, Wall } from '@/projects/api/project-query'
import { SocketSymbol } from '../SocketSymbol'
import classes from './PointShapes.module.css'

type Props = {
  points: ElectricalPoint[]
  walls: Wall[]
  /** Where a point would land if the user clicked now. */
  ghost: ElectricalPoint | undefined
  selectedId: string | null
  /** Screen pixels per centimetre, so symbols keep their size at any zoom. */
  scale: number
}

type ShapeProps = {
  point: ElectricalPoint
  walls: Wall[]
  state: 'selected' | 'ghost' | undefined
  scale: number
}

const selectionGapPx = 4

const Shape = ({ point, walls, state, scale }: ShapeProps) => {
  const place = pointPlaceOf(point, walls)

  if (place === undefined) return null

  const { x, y } = symbolCenterOf(place, scale)

  return (
    <g
      className={classes.root}
      data-state={state}
      transform={`translate(${x} ${y}) scale(${1 / scale})`}
    >
      <circle className={classes.selection} r={symbolRadiusPx + selectionGapPx} />
      <SocketSymbol />
    </g>
  )
}

export const PointShapes = ({ points, walls, ghost, selectedId, scale }: Props) => (
  <g>
    {points.map((point) => (
      <Shape
        key={point.id}
        point={point}
        walls={walls}
        state={point.id === selectedId ? 'selected' : undefined}
        scale={scale}
      />
    ))}
    {ghost === undefined ? null : <Shape point={ghost} walls={walls} state="ghost" scale={scale} />}
  </g>
)
