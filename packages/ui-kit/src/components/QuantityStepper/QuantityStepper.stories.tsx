import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { QuantityStepper } from './QuantityStepper'

const meta = {
  component: QuantityStepper,
  args: {
    fewerLabel: 'Fewer sockets',
    moreLabel: 'More sockets',
    value: 2,
    onChange: () => undefined,
  },
  render: function Stateful(args) {
    const [value, setValue] = useState(args.value)

    return <QuantityStepper {...args} value={value} onChange={setValue} />
  },
} satisfies Meta<typeof QuantityStepper>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const AtOne: Story = { args: { value: 1 } }
