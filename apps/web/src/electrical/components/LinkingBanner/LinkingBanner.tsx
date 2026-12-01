import { useTranslation } from 'react-i18next'
import { Button } from '@diwire/ui-kit'
import classes from './LinkingBanner.module.css'

type Props = {
  onDone: () => void
}

/** Says what picking a switch's lights takes, above the plan where the picking happens. */
export const LinkingBanner = ({ onDone }: Props) => {
  const { t } = useTranslation()

  return (
    <div className={classes.root}>
      <span>{t('electrical.links.banner')}</span>
      <Button size="sm" onClick={onDone}>
        {t('electrical.links.done')}
      </Button>
    </div>
  )
}
