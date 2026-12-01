import { useTranslation } from 'react-i18next'
import { Button, Heading, Text } from '@diwire/ui-kit'
import { clearanceCm } from '@/electrical/utils/wall-positions'
import { centimetersLabelOf } from '@/formatting/labels'
import type { ElectricalPoint } from '@/projects/api/project-query'
import classes from './PointPanel.module.css'

type Props = {
  point: ElectricalPoint
  /** Whether the last position typed for the point was turned down. */
  refused: boolean
  onDelete: () => void
}

export const PointPanel = ({ point, refused, onDelete }: Props) => {
  const { t } = useTranslation()

  return (
    <section aria-label={t('electrical.point.label')} className={classes.root}>
      {point.elements.map(({ kind }) => (
        <Heading key={kind} order={2} size="sm">
          {t(`electrical.elements.${kind}`)}
        </Heading>
      ))}
      <Text size="sm" tone="dimmed">
        {t('electrical.point.position')}
      </Text>
      {refused ? (
        <div role="alert">
          <Text size="sm">
            {t('electrical.point.refused', { clearance: centimetersLabelOf(clearanceCm) })}
          </Text>
        </div>
      ) : null}
      <Button variant="secondary" size="sm" onClick={onDelete}>
        {t('electrical.point.delete')}
      </Button>
    </section>
  )
}
