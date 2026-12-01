import { ActionIcon } from '@mantine/core'
import clsx from 'clsx'
import type { ReactNode } from 'react'
import classes from './IconButton.module.css'

/** Danger marks an action that destroys or throws away the user's work. */
type Tone = 'default' | 'danger'

export type Props = {
  /** Names the button for assistive technology; the icon alone says nothing. */
  label: string
  tone?: Tone
  className?: string
  children: ReactNode
  onClick: () => void
}

export const IconButton = ({ label, tone = 'default', className, children, onClick }: Props) => (
  <ActionIcon
    aria-label={label}
    className={clsx(classes.root, classes[tone], className)}
    onClick={onClick}
  >
    {children}
  </ActionIcon>
)
