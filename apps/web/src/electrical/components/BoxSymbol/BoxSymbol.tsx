import { groupsOf } from '@/electrical/utils/elements'
import { symbolDesignRadius, symbolFit } from '@/electrical/utils/points'
import type { PointElement } from '@/projects/api/project-query'
import classes from './BoxSymbol.module.css'

type Props = {
  elements: PointElement[]
}

/** Up to three dots side by side; more go round a ring so they all stay inside the symbol. */
const dotsOf = (count: number) => {
  if (count <= 3) {
    const step = count === 3 ? 10 : 13
    const radius = count === 3 ? 3.8 : 4.5

    return Array.from({ length: count }, (_, index) => ({
      x: (index - (count - 1) / 2) * step,
      y: 0,
      radius,
    }))
  }

  return Array.from({ length: count }, (_, index) => {
    const angle = (2 * Math.PI * index) / count - Math.PI / 2

    return { x: 8 * Math.cos(angle), y: 8 * Math.sin(angle), radius: 3.2 }
  })
}

/** A box of fittings from more than one kind, drawn as one dot per group it holds. */
export const BoxSymbol = ({ elements }: Props) => {
  const groups = groupsOf(elements)
  const dots = dotsOf(groups.length)

  return (
    <g aria-hidden transform={`scale(${symbolFit})`}>
      <circle className={classes.body} r={symbolDesignRadius} />
      {groups.map((group, index) => {
        const dot = dots[index]

        return dot === undefined ? null : (
          <circle
            key={group}
            className={classes.dot}
            data-group={group}
            cx={dot.x}
            cy={dot.y}
            r={dot.radius}
          />
        )
      })}
    </g>
  )
}
