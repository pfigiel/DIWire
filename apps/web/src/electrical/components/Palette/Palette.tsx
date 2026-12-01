import { useTranslation } from 'react-i18next'
import { Heading, OptionButton, Text } from '@diwire/ui-kit'
import { symbolRadiusPx } from '@/electrical/utils/points'
import { SocketSymbol } from '../SocketSymbol'
import classes from './Palette.module.css'

type Props = {
  /** Whether a click on the plan places a socket. */
  placing: boolean
  onTogglePlacing: () => void
}

const iconBox = symbolRadiusPx + 1

export const Palette = ({ placing, onTogglePlacing }: Props) => {
  const { t } = useTranslation()

  return (
    <section aria-label={t('electrical.palette.label')} className={classes.root}>
      <Text size="sm" tone="dimmed">
        {t('electrical.palette.hint')}
      </Text>
      <Heading order={2} size="sm" className={classes.group}>
        <span aria-hidden className={classes.swatch} />
        {t('electrical.palette.groups.sockets')}
      </Heading>
      <OptionButton
        selected={placing}
        icon={
          <svg
            aria-hidden
            className={classes.icon}
            viewBox={`${-iconBox} ${-iconBox} ${2 * iconBox} ${2 * iconBox}`}
          >
            <SocketSymbol />
          </svg>
        }
        onClick={onTogglePlacing}
      >
        {t('electrical.elements.socket')}
      </OptionButton>
    </section>
  )
}
