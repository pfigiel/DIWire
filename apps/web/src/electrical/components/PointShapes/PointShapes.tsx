import { symbolCenterOf, symbolRadiusPx } from '@/electrical/utils/points'
import { quantityLabelOf } from '@/formatting/labels'
import type { ElectricalPoint, PointElement, Wall } from '@/projects/api/project-query'
import { BoxSymbol } from '../BoxSymbol'
import { ElementSymbol } from '../ElementSymbol'
import { ExpandedBox } from '../ExpandedBox'
import classes from './PointShapes.module.css'

type Props = {
  points: ElectricalPoint[]
  walls: Wall[]
  /** Where a point would land if the user clicked now, and whether it cannot stay there. */
  ghost: { point: ElectricalPoint; blocked: boolean } | undefined
  selectedId: string | null
  /** Screen pixels per centimetre, so symbols keep their size at any zoom. */
  scale: number
}

type ShapeProps = {
  point: ElectricalPoint
  walls: Wall[]
  state: 'selected' | 'ghost' | 'blocked' | undefined
  scale: number
}

const selectionGapPx = 4
const slashPx = 8
const badgeHeightPx = 16
const badgeCharacterPx = 7
const badgePaddingPx = 5

const Badge = ({ quantity }: { quantity: number }) => {
  const label = quantityLabelOf(quantity)
  const width = label.length * badgeCharacterPx + 2 * badgePaddingPx
  const x = symbolRadiusPx / 2

  return (
    <g aria-hidden>
      <rect
        className={classes.badge}
        x={x}
        y={-symbolRadiusPx - badgeHeightPx / 2}
        width={width}
        height={badgeHeightPx}
        rx={badgeHeightPx / 2}
      />
      <text
        className={classes.badgeLabel}
        x={x + width / 2}
        y={-symbolRadiusPx}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {label}
      </text>
    </g>
  )
}

/** One kind of fitting keeps its own symbol, with a count from two up; several kinds share the box symbol. */
const Collapsed = ({ elements }: { elements: PointElement[] }) => {
  const [only] = elements

  if (elements.length > 1 || only === undefined) return <BoxSymbol elements={elements} />

  return (
    <>
      <ElementSymbol kind={only.kind} />
      {only.quantity > 1 ? <Badge quantity={only.quantity} /> : null}
    </>
  )
}

/** Whether the box holds more than a single fitting, so selecting it is worth opening out. */
const holdsSeveral = (elements: PointElement[]) =>
  elements.length > 1 || elements.some(({ quantity }) => quantity > 1)

const Shape = ({ point, walls, state, scale }: ShapeProps) => {
  const center = symbolCenterOf(point, walls, scale)

  if (center === undefined || point.elements.length === 0) return null

  const { x, y } = center
  const expanded = state === 'selected' && holdsSeveral(point.elements)

  return (
    <g
      className={classes.root}
      data-state={state}
      transform={`translate(${x} ${y}) scale(${1 / scale})`}
    >
      {expanded ? (
        <ExpandedBox elements={point.elements} />
      ) : (
        <>
          <circle className={classes.selection} r={symbolRadiusPx + selectionGapPx} />
          <Collapsed elements={point.elements} />
        </>
      )}
      {state === 'blocked' ? (
        <path className={classes.slash} d={`M${-slashPx} ${slashPx}L${slashPx} ${-slashPx}`} />
      ) : null}
    </g>
  )
}

// The selected point is drawn last, so its opened-out box lies over its neighbours.
const inDrawingOrderOf = (points: ElectricalPoint[], selectedId: string | null) => [
  ...points.filter(({ id }) => id !== selectedId),
  ...points.filter(({ id }) => id === selectedId),
]

export const PointShapes = ({ points, walls, ghost, selectedId, scale }: Props) => (
  <g>
    {inDrawingOrderOf(points, selectedId).map((point) => (
      <Shape
        key={point.id}
        point={point}
        walls={walls}
        state={point.id === selectedId ? 'selected' : undefined}
        scale={scale}
      />
    ))}
    {ghost === undefined ? null : (
      <Shape
        point={ghost.point}
        walls={walls}
        state={ghost.blocked ? 'blocked' : 'ghost'}
        scale={scale}
      />
    )}
  </g>
)
