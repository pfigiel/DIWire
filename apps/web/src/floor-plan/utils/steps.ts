import type { Floor, Step } from '@/projects/api/project-query'

export const steps = [
  'file',
  'crop',
  'scale',
  'walls',
  'dimensions',
  'openings',
] as const satisfies Step[]

export const furthestStepOf = (first: Step, second: Step) =>
  steps.indexOf(first) > steps.indexOf(second) ? first : second

/** Whether the floor's plan is through its last step, so its walls are measured and can carry fittings. */
export const isPlanned = ({ step }: Pick<Floor, 'step'>) => step === steps.at(-1)
