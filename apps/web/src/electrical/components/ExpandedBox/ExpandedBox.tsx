import { quantityLabelOf } from '@/formatting/labels'
import type { PointElement } from '@/projects/api/project-query'
import { ElementSymbol } from '../ElementSymbol'
import classes from './ExpandedBox.module.css'

type Props = {
  elements: PointElement[]
}

const heightPx = 28
const paddingPx = 10
/** Room for a shrunk symbol, its 400 V ring included. */
const iconPx = 18
const iconScale = 0.8
const gapPx = 4
/** Matches the label's font size closely enough to size the pill around it. */
const characterPx = 7.5
const dividerGapPx = 8
const selectionGapPx = 4

/** Where each fitting sits along the pill, and how wide the pill is around them all. */
const layoutOf = (elements: PointElement[]) => {
  const entries = elements.map((element) => {
    const label = quantityLabelOf(element.quantity)

    return { kind: element.kind, label, width: iconPx + gapPx + label.length * characterPx }
  })
  const width =
    2 * paddingPx +
    entries.reduce((sum, entry) => sum + entry.width, 0) +
    Math.max(entries.length - 1, 0) * 2 * dividerGapPx
  let at = -width / 2 + paddingPx

  const placed = entries.map((entry) => {
    const start = at

    at += entry.width + 2 * dividerGapPx

    return { ...entry, start }
  })

  return { entries: placed, width }
}

/** A selected box, opened out on the plan into every fitting it holds with how many of each. */
export const ExpandedBox = ({ elements }: Props) => {
  const { entries, width } = layoutOf(elements)

  return (
    <g aria-hidden>
      <rect
        className={classes.selection}
        x={-width / 2 - selectionGapPx}
        y={-heightPx / 2 - selectionGapPx}
        width={width + 2 * selectionGapPx}
        height={heightPx + 2 * selectionGapPx}
        rx={heightPx / 2 + selectionGapPx}
      />
      <rect
        className={classes.body}
        x={-width / 2}
        y={-heightPx / 2}
        width={width}
        height={heightPx}
        rx={heightPx / 2}
      />
      {entries.map(({ kind, label, start, width: entryWidth }, index) => (
        <g key={kind}>
          {index === 0 ? null : (
            <path
              className={classes.divider}
              d={`M${start - dividerGapPx} ${-heightPx / 4}V${heightPx / 4}`}
            />
          )}
          <g transform={`translate(${start + iconPx / 2} 0) scale(${iconScale})`}>
            <ElementSymbol kind={kind} />
          </g>
          <text
            className={classes.label}
            x={start + entryWidth}
            textAnchor="end"
            dominantBaseline="central"
          >
            {label}
          </text>
        </g>
      ))}
    </g>
  )
}
