import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { ChipGroup } from './ChipGroup'

const meta = {
  component: ChipGroup,
  args: {
    label: 'Group',
    value: null,
    options: [
      { value: 'sockets', label: 'Sockets' },
      { value: 'lights', label: 'Lights' },
      { value: 'switches', label: 'Switches' },
      { value: 'network', label: 'Network' },
      { value: 'tv', label: 'TV' },
    ],
    onChange: () => undefined,
  },
  render: function Stateful(args) {
    const [value, setValue] = useState(args.value)

    return <ChipGroup {...args} value={value} onChange={setValue} />
  },
} satisfies Meta<typeof ChipGroup>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Picked: Story = { args: { value: 'tv' } }
