import { useTranslation } from 'react-i18next'
import { Heading, OptionButton, Switch, Text } from '@diwire/ui-kit'
import { elementGroups } from '@/electrical/utils/elements'
import { symbolRadiusPx } from '@/electrical/utils/points'
import type { ElementKind } from '@/projects/api/project-query'
import { ElementSymbol } from '../ElementSymbol'
import classes from './Palette.module.css'

type Props = {
  /** What a click on the plan places, if anything. */
  tool: ElementKind | null
  /** Whether a placed point goes onto the nearest wall face. */
  snap: boolean
  /** Whether the original plan shows under the drawing. */
  underlayShown: boolean
  onSelectTool: (kind: ElementKind) => void
  onSnapChange: (snap: boolean) => void
  onUnderlayChange: (shown: boolean) => void
}

/** Room for a 400 V fitting's outer ring. */
const iconBox = symbolRadiusPx + 3

export const Palette = ({
  tool,
  snap,
  underlayShown,
  onSelectTool,
  onSnapChange,
  onUnderlayChange,
}: Props) => {
  const { t } = useTranslation()

  return (
    <section aria-label={t('electrical.palette.label')} className={classes.root}>
      <Text size="sm" tone="dimmed">
        {t('electrical.palette.hint')}
      </Text>
      <Switch label={t('electrical.palette.snap')} checked={snap} onChange={onSnapChange} />
      <Switch label={t('floorPlan.underlay')} checked={underlayShown} onChange={onUnderlayChange} />
      {elementGroups.map(({ group, kinds }) => (
        <div key={group} className={classes.group}>
          <Heading order={2} size="sm" className={classes.heading}>
            <span aria-hidden className={classes.swatch} data-group={group} />
            {t(`electrical.palette.groups.${group}`)}
          </Heading>
          {kinds.map((kind) => (
            <OptionButton
              key={kind}
              selected={tool === kind}
              icon={
                <svg
                  aria-hidden
                  className={classes.icon}
                  viewBox={`${-iconBox} ${-iconBox} ${2 * iconBox} ${2 * iconBox}`}
                >
                  <ElementSymbol kind={kind} />
                </svg>
              }
              onClick={() => onSelectTool(kind)}
            >
              {t(`electrical.elements.${kind}`)}
            </OptionButton>
          ))}
        </div>
      ))}
    </section>
  )
}
