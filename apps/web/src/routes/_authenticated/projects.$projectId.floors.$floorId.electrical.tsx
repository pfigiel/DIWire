import { createFileRoute } from '@tanstack/react-router'
import { ElectricalScreen } from '@/electrical/components/ElectricalScreen'
import { projectQuery } from '@/projects/api/project-query'

const ElectricalRoute = () => {
  const { projectId, floorId } = Route.useParams()

  return <ElectricalScreen projectId={projectId} floorId={floorId} />
}

export const Route = createFileRoute(
  '/_authenticated/projects/$projectId/floors/$floorId/electrical',
)({
  loader: ({ context, params: { projectId } }) =>
    context.queryClient.ensureQueryData(projectQuery(projectId)),
  component: ElectricalRoute,
})
