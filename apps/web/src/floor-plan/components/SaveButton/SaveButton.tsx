import { IconCheck, IconDeviceFloppy } from '@tabler/icons-react'
import { useEffect, useEffectEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Text } from '@diwire/ui-kit'
import { useFloorDraft } from '@/floor-plan/contexts/floor-draft'
import classes from './SaveButton.module.css'

export const SaveButton = () => {
  const { t } = useTranslation()
  const { dirty, saving, failed, save } = useFloorDraft()

  const saveOnKey = useEffectEvent((event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
      event.preventDefault()
      void save()
    }
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => saveOnKey(event)

    window.addEventListener('keydown', onKeyDown)

    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className={classes.root}>
      {failed && !saving ? (
        <div role="alert">
          <Text size="sm">{t('floorPlan.save.failed')}</Text>
        </div>
      ) : null}
      <Button
        variant={dirty ? 'primary' : 'secondary'}
        size="sm"
        icon={dirty ? <IconDeviceFloppy aria-hidden /> : <IconCheck aria-hidden />}
        disabled={!dirty}
        loading={saving}
        onClick={() => void save()}
      >
        {t(dirty ? 'floorPlan.save.save' : 'floorPlan.save.saved')}
      </Button>
    </div>
  )
}
