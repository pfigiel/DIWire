import { createContext, use } from 'react'
import type { FloorChanges } from '@/floor-plan/api/update-floor'
import type { Floor } from '@/projects/api/project-query'

/** Where a leave held back by a failed save stands: on screen, it asks whether to go anyway. */
type Leaving = { held: false } | { held: true; leave: () => void; stay: () => void }

export type FloorDraft = {
  /** The floor as saved, with the changes not saved yet on top. */
  floor: Floor
  dirty: boolean
  saving: boolean
  failed: boolean
  leaving: Leaving
  /** Takes changes in without sending them; they go out with the next save. */
  stage: (changes: FloorChanges) => void
  /** Sends every staged change, with `extra` in the same request; resolves to whether it saved. */
  save: (extra?: FloorChanges) => Promise<boolean>
  /** Forgets the staged changes, for a floor that is about to stop existing. */
  discard: () => void
}

export const FloorDraftContext = createContext<FloorDraft | null>(null)

export const useFloorDraft = () => {
  const draft = use(FloorDraftContext)

  if (draft === null) throw new Error('useFloorDraft needs a FloorDraftContext above it')

  return draft
}
