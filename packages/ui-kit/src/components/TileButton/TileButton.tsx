import { UnstyledButton } from '@mantine/core'
import type { ReactNode } from 'react'
import classes from './TileButton.module.css'

export type Props = {
  icon: ReactNode
  /** Whether what the button opens is showing. */
  expanded: boolean
  children: ReactNode
  onClick: () => void
}

/** A button the size of the tiles it sits among, opening something beneath them. */
export const TileButton = ({ icon, expanded, children, onClick }: Props) => (
  <UnstyledButton aria-expanded={expanded} className={classes.root} onClick={onClick}>
    {icon}
    <span className={classes.label}>{children}</span>
  </UnstyledButton>
)
