import { useTranslation } from 'react-i18next'
import { Button, Heading } from '@diwire/ui-kit'
import type { ElectricalPoint } from '@/projects/api/project-query'
import classes from './PointPanel.module.css'

type Props = {
  point: ElectricalPoint
  onDelete: () => void
}

export const PointPanel = ({ point, onDelete }: Props) => {
  const { t } = useTranslation()

  return (
    <section aria-label={t('electrical.point.label')} className={classes.root}>
      {point.elements.map(({ kind }) => (
        <Heading key={kind} order={2} size="sm">
          {t(`electrical.elements.${kind}`)}
        </Heading>
      ))}
      <Button variant="secondary" size="sm" onClick={onDelete}>
        {t('electrical.point.delete')}
      </Button>
    </section>
  )
}
