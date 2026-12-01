import { symbolCenterOf, symbolRadiusPx } from '@/electrical/utils/points'
import { linkLinesOf, standsInFront } from '@/electrical/utils/switch-links'
import type { Point } from '@/floor-plan/utils/geometry'
import type { ElectricalPoint, Outline, Wall } from '@/projects/api/project-query'
import { PointShapes } from '../PointShapes'
import classes from './LinkedPoints.module.css'

type Props = {
  points: ElectricalPoint[]
  walls: Wall[]
  outline: Outline
  selected: ElectricalPoint | undefined
  /** Where a point would land if the user clicked now, and whether it cannot stay there. */
  ghost: { point: ElectricalPoint; blocked: boolean } | undefined
  /** Whether the user is picking the selected switch's lights, so each linked one is ticked rather than ringed. */
  linking: boolean
  /** Screen pixels per centimetre, so lines and marks keep their size at any zoom. */
  scale: number
}

const ringPx = symbolRadiusPx + 4
const checkRadiusPx = 7

/** The line between two symbols, stopping at their rings so it never crosses what it joins. */
const linePathOf = (from: Point, to: Point, trim: number) => {
  const length = Math.hypot(to.x - from.x, to.y - from.y)

  if (length <= 2 * trim) return undefined

  const dx = ((to.x - from.x) / length) * trim
  const dy = ((to.y - from.y) / length) * trim

  return `M${from.x + dx} ${from.y + dy}L${to.x - dx} ${to.y - dy}`
}

const Check = () => (
  <g transform={`translate(${symbolRadiusPx * 0.8} ${-symbolRadiusPx * 0.8})`}>
    <circle className={classes.check} r={checkRadiusPx} />
    <path className={classes.tick} d="M-3.5 0l2.5 2.5 4.5-5" />
  </g>
)

/**
 * The floor's points, with the selected one's switch links drawn as dashed lines and the points at
 * their far ends marked; while its lights are picked, the rest fade under them.
 */
export const LinkedPoints = ({
  points,
  walls,
  outline,
  selected,
  ghost,
  linking,
  scale,
}: Props) => {
  const centerOf = (id: string) => {
    const point = points.find((other) => other.id === id)

    return point && symbolCenterOf(point, walls, scale)
  }
  const lines = selected === undefined ? [] : linkLinesOf(points, selected)
  const ownIds = new Set(
    lines
      .filter(({ tone }) => tone === 'own')
      .flatMap(({ switchId, lightId }) => [switchId, lightId])
      .filter((id) => id !== selected?.id),
  )

  const inFront = (point: ElectricalPoint) => standsInFront(point, selected, linking)

  return (
    <>
      <PointShapes
        points={points.filter((point) => !inFront(point))}
        walls={walls}
        ghost={ghost}
        selectedId={selected?.id ?? null}
        scale={scale}
      />
      <rect
        className={classes.fade}
        data-shown={linking || undefined}
        width={outline.widthCm}
        height={outline.heightCm}
      />
      <PointShapes
        points={points.filter(inFront)}
        walls={walls}
        ghost={undefined}
        selectedId={selected?.id ?? null}
        scale={scale}
      />
      <g className={classes.marks}>
        {lines.map(({ switchId, lightId, tone }) => {
          const from = centerOf(switchId)
          const to = centerOf(lightId)
          const path = from && to && linePathOf(from, to, ringPx / scale)

          return path === undefined ? null : (
            <path
              key={`${switchId}-${lightId}`}
              className={classes.line}
              data-tone={tone}
              d={path}
            />
          )
        })}
        {[...ownIds].map((id) => {
          const center = centerOf(id)

          return center === undefined ? null : (
            <g key={id} transform={`translate(${center.x} ${center.y}) scale(${1 / scale})`}>
              {linking ? <Check /> : <circle className={classes.ring} r={ringPx} />}
            </g>
          )
        })}
      </g>
    </>
  )
}
