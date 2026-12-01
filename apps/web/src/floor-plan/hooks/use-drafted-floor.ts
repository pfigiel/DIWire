import { useBlocker } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { FloorChanges } from '@/floor-plan/api/update-floor'
import type { FloorDraft } from '@/floor-plan/contexts/floor-draft'
import type { Floor, Project } from '@/projects/api/project-query'
import { useUpdateFloor } from './use-update-floor'

/** How long editing has to pause before the staged changes save on their own. */
const quietMs = 3_000
/** The longest staged changes wait while editing never pauses. */
const longestMs = 30_000

type Timers = {
  quiet?: number
  longest?: number
}

const isEmpty = (changes: FloorChanges) => Object.keys(changes).length === 0

export const useDraftedFloor = (project: Project, saved: Floor): FloorDraft => {
  const update = useUpdateFloor(project.id, saved.id)
  const [staged, setStaged] = useState<FloorChanges>({})
  // Saves finish after renders the state cannot reach, so they read and write the latest through here.
  const latest = useRef(staged)
  const timers = useRef<Timers>({})

  const keep = (next: FloorChanges) => {
    latest.current = next
    setStaged(next)
  }

  const stopTimers = () => {
    clearTimeout(timers.current.quiet)
    clearTimeout(timers.current.longest)
    timers.current = {}
  }

  const save = async (extra: FloorChanges = {}) => {
    stopTimers()

    const sent = latest.current
    const changes = { ...sent, ...extra }

    if (isEmpty(changes)) return true

    try {
      await update.mutateAsync(changes)
    } catch {
      return false
    }

    // Anything staged while the request was out stays staged, and goes with the next save.
    if (latest.current === sent) keep({})

    return true
  }

  const stage = (changes: FloorChanges) => {
    keep({ ...latest.current, ...changes })
    clearTimeout(timers.current.quiet)
    timers.current.quiet = window.setTimeout(() => void save(), quietMs)
    timers.current.longest ??= window.setTimeout(() => void save(), longestMs)
  }

  const discard = () => {
    stopTimers()
    keep({})
  }

  useEffect(() => () => stopTimers(), [])

  const blocker = useBlocker({
    shouldBlockFn: async () => !(await save()),
    enableBeforeUnload: () => !isEmpty(latest.current),
    withResolver: true,
  })

  const floor = useMemo(() => ({ ...saved, ...staged }), [saved, staged])

  return {
    floor,
    dirty: !isEmpty(staged),
    saving: update.isPending,
    failed: update.isError,
    leaving:
      blocker.status === 'blocked'
        ? { held: true, leave: blocker.proceed, stay: blocker.reset }
        : { held: false },
    stage,
    save,
    discard,
  }
}
