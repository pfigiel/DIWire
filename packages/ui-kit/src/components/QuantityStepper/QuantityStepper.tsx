import { ActionIcon } from '@mantine/core'
import { IconMinus, IconPlus } from '@tabler/icons-react'
import classes from './QuantityStepper.module.css'

export type Props = {
  /** Names the buttons for assistive technology: "fewer" and "more" of what. */
  fewerLabel: string
  moreLabel: string
  value: number
  onChange: (value: number) => void
}

/** A count of at least one, stepped a unit at a time. */
export const QuantityStepper = ({ fewerLabel, moreLabel, value, onChange }: Props) => (
  <div className={classes.root}>
    <ActionIcon
      aria-label={fewerLabel}
      disabled={value <= 1}
      className={classes.button}
      onClick={() => onChange(value - 1)}
    >
      <IconMinus aria-hidden />
    </ActionIcon>
    <output className={classes.value}>{value}</output>
    <ActionIcon
      aria-label={moreLabel}
      className={classes.button}
      onClick={() => onChange(value + 1)}
    >
      <IconPlus aria-hidden />
    </ActionIcon>
  </div>
)
