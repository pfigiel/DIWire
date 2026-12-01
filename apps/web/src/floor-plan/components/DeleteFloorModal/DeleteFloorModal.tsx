import { IconTrash } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Button, Modal, Text } from '@diwire/ui-kit'
import { deleteFloor } from '@/floor-plan/api/delete-floor'
import { useFloorDraft } from '@/floor-plan/contexts/floor-draft'
import { projectQuery, type Floor, type Project } from '@/projects/api/project-query'
import { projectsQuery } from '@/projects/api/projects-query'
import { floorNameOf } from '@/projects/utils/floor-name-of'
import classes from './DeleteFloorModal.module.css'

type Props = {
  opened: boolean
  project: Project
  floor: Floor
  onClose: () => void
}

export const DeleteFloorModal = ({ opened, project, floor, onClose }: Props) => {
  const { t } = useTranslation()
  const { discard } = useFloorDraft()

  const deletion = useMutation({
    mutationFn: () => deleteFloor(project.id, floor),
    onSuccess: async (_deleted, _variables, _result, { client }) => {
      // Otherwise leaving the deleted floor would try to save it first, and fail.
      discard()
      void client.invalidateQueries({ queryKey: projectsQuery.queryKey, exact: true })
      // Refetched rather than patched, since the floors above were renumbered; the screen then
      // finds this floor gone and leaves for the project's first one.
      await client.invalidateQueries({ queryKey: projectQuery(project.id).queryKey })
    },
  })

  return (
    <Modal opened={opened} title={t('floorPlan.floors.delete.title')} onClose={onClose}>
      <div className={classes.root}>
        <Text>
          {t('floorPlan.floors.delete.warning', { name: floorNameOf(t, floor.position) })}
        </Text>
        {deletion.isError ? <Text size="sm">{t('floorPlan.floors.delete.failed')}</Text> : null}
        <div className={classes.actions}>
          <Button variant="secondary" onClick={onClose}>
            {t('floorPlan.floors.delete.cancel')}
          </Button>
          <Button
            tone="danger"
            icon={<IconTrash aria-hidden />}
            loading={deletion.isPending}
            onClick={() => deletion.mutate()}
          >
            {t('floorPlan.floors.delete.confirm')}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
