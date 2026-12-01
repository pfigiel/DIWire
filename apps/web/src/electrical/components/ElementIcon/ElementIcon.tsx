import clsx from 'clsx'
import { symbolRadiusPx } from '@/electrical/utils/points'
import type { ElementKind } from '@/projects/api/project-query'
import { ElementSymbol } from '../ElementSymbol'
import classes from './ElementIcon.module.css'

type Props = {
  kind: ElementKind
  className?: string
}

/** Room for a 400 V fitting's outer ring. */
const box = symbolRadiusPx + 3

/** A fitting's plan symbol, standing on its own beside its name. */
export const ElementIcon = ({ kind, className }: Props) => (
  <svg
    aria-hidden
    className={clsx(classes.root, className)}
    viewBox={`${-box} ${-box} ${2 * box} ${2 * box}`}
  >
    <ElementSymbol kind={kind} />
  </svg>
)
