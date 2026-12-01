import { Button as MantineButton } from '@mantine/core'
import clsx from 'clsx'
import type { ReactNode } from 'react'
import classes from './Button.module.css'

type Variant = 'primary' | 'secondary'
type Size = 'sm' | 'md'
/** Danger marks an action that destroys or throws away the user's work. */
type Tone = 'default' | 'danger'

export type Props = {
  variant?: Variant
  size?: Size
  tone?: Tone
  icon?: ReactNode
  disabled?: boolean
  loading?: boolean
  className?: string
  children: ReactNode
  onClick: () => void
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  tone = 'default',
  icon,
  disabled,
  loading,
  className,
  children,
  onClick,
}: Props) => (
  <MantineButton
    leftSection={icon}
    disabled={disabled}
    loading={loading}
    className={clsx(classes.root, classes[variant], classes[size], classes[tone], className)}
    classNames={{ section: classes.section }}
    onClick={onClick}
  >
    {children}
  </MantineButton>
)
