import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconPlus } from '@tabler/icons-react'
import { TileButton } from './TileButton'

const meta = {
  component: TileButton,
  args: {
    icon: <IconPlus aria-hidden />,
    expanded: false,
    children: 'Add',
    onClick: () => undefined,
  },
} satisfies Meta<typeof TileButton>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Expanded: Story = { args: { expanded: true } }
