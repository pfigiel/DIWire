import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './Button'

const meta = {
  component: Button,
  args: { children: 'Continue', onClick: () => undefined },
} satisfies Meta<typeof Button>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Secondary: Story = { args: { variant: 'secondary' } }

export const Small: Story = { args: { variant: 'secondary', size: 'sm' } }

export const Disabled: Story = { args: { disabled: true } }

export const Loading: Story = { args: { loading: true } }

export const Danger: Story = { args: { tone: 'danger', children: 'Delete' } }

export const SecondaryDanger: Story = {
  args: { variant: 'secondary', size: 'sm', tone: 'danger', children: 'Delete' },
}
