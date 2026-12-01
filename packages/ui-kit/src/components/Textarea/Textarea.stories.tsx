import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Textarea } from './Textarea'

const meta = {
  component: Textarea,
  args: { label: 'Note', value: 'Above the worktop', onChange: () => undefined },
  render: function Stateful(args) {
    const [value, setValue] = useState(args.value)

    return <Textarea {...args} value={value} onChange={setValue} />
  },
} satisfies Meta<typeof Textarea>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}
