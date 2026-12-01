import { symbolRadiusPx } from '@/electrical/utils/points'
import classes from './SocketSymbol.module.css'

const pinOffsetPx = 4
const pinRadiusPx = 2.3

/** A socket as a plan draws it, centred on the origin and measured in screen pixels. */
export const SocketSymbol = () => (
  <g aria-hidden>
    <circle className={classes.body} r={symbolRadiusPx - 1} />
    <circle className={classes.pin} cx={-pinOffsetPx} r={pinRadiusPx} />
    <circle className={classes.pin} cx={pinOffsetPx} r={pinRadiusPx} />
  </g>
)
