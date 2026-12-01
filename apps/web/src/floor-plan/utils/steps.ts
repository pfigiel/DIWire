import type { Floor, Progress, Step } from '@/projects/api/project-query'

export const steps = [
  'file',
  'crop',
  'scale',
  'walls',
  'dimensions',
  'openings',
] as const satisfies Step[]

export const progress = [...steps, 'done'] as const satisfies Progress[]

export const furthestStepOf = (first: Progress, second: Progress) =>
  progress.indexOf(first) > progress.indexOf(second) ? first : second

/** Whether the floor's plan is finished, so its walls are measured and can carry fittings. */
export const isPlanned = ({ step }: Pick<Floor, 'step'>) => step === 'done'
