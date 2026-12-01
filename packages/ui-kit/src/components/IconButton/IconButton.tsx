import { ActionIcon } from '@mantine/core'
import clsx from 'clsx'
import type { ReactNode } from 'react'
import classes from './IconButton.module.css'

export type Props = {
  /** Names the button for assistive technology; the icon alone says nothing. */
  label: string
  className?: string
  children: ReactNode
  onClick: () => void
}

export const IconButton = ({ label, className, children, onClick }: Props) => (
  <ActionIcon aria-label={label} className={clsx(classes.root, className)} onClick={onClick}>
    {children}
  </ActionIcon>
)
