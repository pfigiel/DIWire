import { useTranslation } from 'react-i18next'
import { Text } from '@diwire/ui-kit'
import type { Refusal } from '@/electrical/utils/points'
import { clearanceCm } from '@/electrical/utils/wall-positions'
import { centimetersLabelOf } from '@/formatting/labels'
import classes from './RefusalNote.module.css'

type Props = {
  refusal: Refusal
}

/** Why a point cannot go where it is aimed. */
export const RefusalNote = ({ refusal }: Props) => {
  const { t } = useTranslation()

  return (
    <div role="status" className={classes.root}>
      <Text size="sm">
        {t(`electrical.refusals.${refusal}`, { clearance: centimetersLabelOf(clearanceCm) })}
      </Text>
    </div>
  )
}
