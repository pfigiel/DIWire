import { groupOf } from '@/electrical/utils/elements'
import { symbolRadiusPx } from '@/electrical/utils/points'
import type { ElementKind } from '@/projects/api/project-query'
import classes from './ElementSymbol.module.css'

type Props = {
  kind: ElementKind
}

/** The symbols are drawn on a 16-unit radius, then fitted to the plan's symbol size. */
const designRadius = 16
const fit = (symbolRadiusPx - 1) / designRadius

/** What sits inside the ring: the mark that tells one fitting of a group from another. */
const markOf = (kind: ElementKind) => {
  switch (kind) {
    case 'socket':
      return (
        <>
          <circle className={classes.fill} cx={-6} r={3.5} />
          <circle className={classes.fill} cx={6} r={3.5} />
        </>
      )
    case 'threePhaseSocket':
      return (
        <>
          <circle className={classes.fill} cx={-7} cy={3} r={3} />
          <circle className={classes.fill} cx={7} cy={3} r={3} />
          <circle className={classes.fill} cy={-6} r={3} />
        </>
      )
    case 'lightPoint':
      return <path className={classes.stroke} d="M-8 -8L8 8M8 -8L-8 8" />
    case 'switch':
      return <path className={classes.stroke} d="M-7 7L7 -7" strokeLinecap="round" />
    case 'rj45Socket':
      return <rect className={classes.fill} x={-7} y={-6} width={14} height={12} rx={2} />
    case 'tvSocket':
      return <circle className={classes.ring} r={6} />
    case 'speaker':
      return <path className={classes.fill} d="M-8 -5h4l6-6v22l-6-6h-4z" />
    case 'networkWireEnd':
    case 'tvWireEnd':
    case 'speakerWireEnd':
    case 'wireEnd230':
    case 'wireEnd400':
      return <circle className={classes.fill} r={6} />
  }
}

/** On 400 V, a fitting carries an outer ring. */
const threePhase = (kind: ElementKind) => kind === 'threePhaseSocket' || kind === 'wireEnd400'

/** A fitting as the plan draws it, centred on the origin and measured in screen pixels. */
export const ElementSymbol = ({ kind }: Props) => (
  <g aria-hidden className={classes.root} data-group={groupOf(kind)} transform={`scale(${fit})`}>
    {threePhase(kind) ? <circle className={classes.outer} r={19} /> : null}
    <circle className={classes.body} r={designRadius} />
    {markOf(kind)}
  </g>
)
