import { Chip } from '@mantine/core'
import classes from './ChipGroup.module.css'

type Option<Value extends string> = {
  value: Value
  label: string
}

export type Props<Value extends string> = {
  /** Names the group for assistive technology; the chips carry the visible text. */
  label: string
  /** The chip that is on; none until the user picks one. */
  value: Value | null
  options: Option<Value>[]
  onChange: (value: Value) => void
}

/** A choice between many short options that wrap onto as many lines as they need. */
export const ChipGroup = <Value extends string>({
  label,
  value,
  options,
  onChange,
}: Props<Value>) => {
  const select = (next: string) => {
    const option = options.find((candidate) => candidate.value === next)

    if (option !== undefined) onChange(option.value)
  }

  return (
    <div role="radiogroup" aria-label={label} className={classes.root}>
      <Chip.Group value={value} onChange={select}>
        {options.map((option) => (
          <Chip
            key={option.value}
            value={option.value}
            type="radio"
            icon={null}
            classNames={{ label: classes.label, iconWrapper: classes.iconWrapper }}
          >
            {option.label}
          </Chip>
        ))}
      </Chip.Group>
    </div>
  )
}
