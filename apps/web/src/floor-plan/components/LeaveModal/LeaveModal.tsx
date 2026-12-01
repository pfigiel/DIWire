import { IconDoorExit } from '@tabler/icons-react'
import { useTranslation } from 'react-i18next'
import { Button, Modal, Text } from '@diwire/ui-kit'
import { useFloorDraft } from '@/floor-plan/contexts/floor-draft'
import classes from './LeaveModal.module.css'

export const LeaveModal = () => {
  const { t } = useTranslation()
  const { leaving } = useFloorDraft()

  const stay = () => {
    if (leaving.held) leaving.stay()
  }

  const leave = () => {
    if (leaving.held) leaving.leave()
  }

  return (
    <Modal opened={leaving.held} title={t('floorPlan.save.leave.title')} onClose={stay}>
      <div className={classes.root}>
        <Text>{t('floorPlan.save.leave.warning')}</Text>
        <div className={classes.actions}>
          <Button
            variant="secondary"
            tone="danger"
            icon={<IconDoorExit aria-hidden />}
            onClick={leave}
          >
            {t('floorPlan.save.leave.confirm')}
          </Button>
          <Button onClick={stay}>{t('floorPlan.save.leave.cancel')}</Button>
        </div>
      </div>
    </Modal>
  )
}
