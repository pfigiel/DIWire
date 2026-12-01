import type { Point } from '@/floor-plan/utils/geometry'
import classes from './DimensionLine.module.css'

type Props = {
  from: Point
  to: Point
  label: string
  /** Screen pixels per sheet unit, so the ticks and the label keep their size at any zoom. */
  scale: number
}

const tickPx = 10
const labelPaddingPx = 14
const characterWidthPx = 8.5

/** The label's size on screen; the same figures draw it and decide whether a click landed on it. */
export const labelSizeOf = (label: string) => ({
  width: label.length * characterWidthPx + 2 * labelPaddingPx,
  height: 32,
})

export const DimensionLine = ({ from, to, label, scale }: Props) => {
  const length = Math.hypot(to.x - from.x, to.y - from.y)
  const tick = {
    x: ((from.y - to.y) / length) * (tickPx / scale),
    y: ((to.x - from.x) / length) * (tickPx / scale),
  }
  const { width, height } = labelSizeOf(label)

  return (
    <g>
      <path
        className={classes.line}
        d={[from, to]
          .map(({ x, y }) => `M${x - tick.x} ${y - tick.y}L${x + tick.x} ${y + tick.y}`)
          .join('')
          .concat(`M${from.x} ${from.y}L${to.x} ${to.y}`)}
      />
      <g
        className={classes.tag}
        transform={`translate(${(from.x + to.x) / 2} ${(from.y + to.y) / 2}) scale(${1 / scale})`}
      >
        <rect
          className={classes.pill}
          x={-width / 2}
          y={-height / 2}
          width={width}
          height={height}
          rx={height / 4}
        />
        <text className={classes.label} textAnchor="middle" dominantBaseline="central">
          {label}
        </text>
      </g>
    </g>
  )
}
