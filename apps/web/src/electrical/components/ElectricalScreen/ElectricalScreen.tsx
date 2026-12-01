import { useSuspenseQuery } from '@tanstack/react-query'
import { Navigate } from '@tanstack/react-router'
import { isPlanned } from '@/floor-plan/utils/steps'
import { projectQuery } from '@/projects/api/project-query'
import { ElectricalEditor } from '../ElectricalEditor'

type Props = {
  projectId: string
  floorId: string
}

export const ElectricalScreen = ({ projectId, floorId }: Props) => {
  const { data: project } = useSuspenseQuery(projectQuery(projectId))
  const floor = project.floors.find(({ id }) => id === floorId)

  if (floor === undefined) {
    return <Navigate to="/projects/$projectId" params={{ projectId }} replace />
  }

  // Points hang on measured walls, so a floor whose plan is unfinished goes back to finish it.
  const { plan, crop, outline } = floor

  if (!isPlanned(floor) || plan === null || crop === null || outline === null) {
    return (
      <Navigate to="/projects/$projectId/floors/$floorId" params={{ projectId, floorId }} replace />
    )
  }

  return (
    <ElectricalEditor key={floor.id} project={project} floor={{ ...floor, plan, crop, outline }} />
  )
}
