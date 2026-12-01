import { IconPlus, IconStack2, IconTrash } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { SelectMenu, useDisclosure } from '@diwire/ui-kit'
import { addFloor } from '@/floor-plan/api/add-floor'
import { projectQuery, type Floor, type Project } from '@/projects/api/project-query'
import { projectsQuery } from '@/projects/api/projects-query'
import { floorNameOf } from '@/projects/utils/floor-name-of'
import { DeleteFloorModal } from '../DeleteFloorModal'

type Props = {
  project: Project
  floor: Floor
}

export const FloorMenu = ({ project, floor }: Props) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [deletionOpened, deletion] = useDisclosure(false)

  // Another floor opens in the module on screen; a new one has no plan yet, so it starts in the floor plan.
  const open = (floorId: string) =>
    navigate({ to: '.', params: (current) => ({ ...current, floorId }) })

  const openNew = (floorId: string) =>
    navigate({
      to: '/projects/$projectId/floors/$floorId',
      params: { projectId: project.id, floorId },
    })

  const addition = useMutation({
    mutationFn: () => addFloor(project.id),
    onSuccess: async (added, _variables, _result, { client }) => {
      client.setQueryData(
        projectQuery(project.id).queryKey,
        (current) => current && { ...current, floors: [...current.floors, added] },
      )
      void client.invalidateQueries({ queryKey: projectsQuery.queryKey, exact: true })
      await openNew(added.id)
    },
  })

  return (
    <>
      <SelectMenu label={floorNameOf(t, floor.position)} icon={<IconStack2 aria-hidden />}>
        {project.floors.map((other) => (
          <SelectMenu.Item
            key={other.id}
            selected={other.id === floor.id}
            onClick={() => void open(other.id)}
          >
            {floorNameOf(t, other.position)}
          </SelectMenu.Item>
        ))}
        <SelectMenu.Divider />
        <SelectMenu.Item icon={<IconPlus aria-hidden />} onClick={() => addition.mutate()}>
          {t('floorPlan.floors.add')}
        </SelectMenu.Item>
        {project.floors.length > 1 ? (
          <SelectMenu.Item tone="danger" icon={<IconTrash aria-hidden />} onClick={deletion.open}>
            {t('floorPlan.floors.delete.open')}
          </SelectMenu.Item>
        ) : null}
      </SelectMenu>
      <DeleteFloorModal
        opened={deletionOpened}
        project={project}
        floor={floor}
        onClose={deletion.close}
      />
    </>
  )
}
