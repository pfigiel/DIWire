import { Textarea as MantineTextarea } from '@mantine/core'
import classes from './Textarea.module.css'

type Props = {
  label: string
  value: string
  onChange: (value: string) => void
}

export const Textarea = ({ label, value, onChange }: Props) => (
  <MantineTextarea
    label={label}
    value={value}
    autosize
    minRows={3}
    classNames={{ label: classes.label, input: classes.input }}
    onChange={(event) => onChange(event.currentTarget.value)}
  />
)
