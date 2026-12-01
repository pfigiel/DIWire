import { useMutation } from '@tanstack/react-query'
import { updateFloor, type FloorChanges } from '@/floor-plan/api/update-floor'
import { projectQuery } from '@/projects/api/project-query'
import { projectsQuery } from '@/projects/api/projects-query'

export const useUpdateFloor = (projectId: string, floorId: string) =>
  useMutation({
    // One at a time per floor, so an earlier save can never land after a later one.
    scope: { id: floorId },
    mutationFn: (changes: FloorChanges) => updateFloor(projectId, floorId, changes),
    onSuccess: (updated, _changes, _result, { client }) => {
      client.setQueryData(
        projectQuery(projectId).queryKey,
        (current) =>
          current && {
            ...current,
            floors: current.floors.map((other) => (other.id === updated.id ? updated : other)),
          },
      )
      void client.invalidateQueries({ queryKey: projectsQuery.queryKey, exact: true })
    },
  })
