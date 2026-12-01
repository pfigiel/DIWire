import { IconLink, IconX } from '@tabler/icons-react'
import { useTranslation } from 'react-i18next'
import { Button, IconButton, Text } from '@diwire/ui-kit'
import { roomOf } from '@/electrical/utils/points'
import { otherSwitchesOf } from '@/electrical/utils/switch-links'
import type { Region } from '@/floor-plan/utils/regions-of'
import { listLabelOf } from '@/formatting/labels'
import type { ElectricalPoint, ElementKind, Wall } from '@/projects/api/project-query'
import { ElementIcon } from '../ElementIcon'
import classes from './SwitchControls.module.css'

type Props = {
  point: ElectricalPoint
  points: ElectricalPoint[]
  rooms: { region: Region; name: string }[]
  walls: Wall[]
  linking: boolean
  onLinkingChange: (linking: boolean) => void
  onUnlink: (lightId: string) => void
}

/** The light points a switch turns on, and the way into picking them on the plan; its panel names the section. */
export const SwitchControls = ({
  point,
  points,
  rooms,
  walls,
  linking,
  onLinkingChange,
  onUnlink,
}: Props) => {
  const { t } = useTranslation()

  const namedOf = (named: ElectricalPoint, kind: ElementKind) => {
    const element = t(`electrical.elements.${kind}`)
    const room = roomOf(named, rooms, walls)

    return {
      id: named.id,
      label:
        room === undefined ? element : t('electrical.point.named', { element, room: room.name }),
    }
  }

  const lights = points
    .filter(({ id }) => point.controls?.includes(id))
    .map((light) => namedOf(light, 'lightPoint'))
  const alsoFrom = otherSwitchesOf(points, point).map((other) => namedOf(other, 'switch'))

  return (
    <div className={classes.root}>
      {lights.length > 0 ? (
        <ul className={classes.lights}>
          {lights.map(({ id, label }) => (
            <li key={id} data-surface className={classes.light}>
              <ElementIcon kind="lightPoint" />
              <span className={classes.name}>{label}</span>
              <IconButton
                label={t('electrical.links.unlink', { light: label })}
                onClick={() => onUnlink(id)}
              >
                <IconX aria-hidden />
              </IconButton>
            </li>
          ))}
        </ul>
      ) : null}
      {linking ? (
        <Button
          variant="primary"
          size="sm"
          className={classes.action}
          onClick={() => onLinkingChange(false)}
        >
          {t('electrical.links.done')}
        </Button>
      ) : (
        <Button
          variant="secondary"
          size="sm"
          icon={<IconLink aria-hidden />}
          className={classes.action}
          onClick={() => onLinkingChange(true)}
        >
          {t('electrical.links.start')}
        </Button>
      )}
      {alsoFrom.length > 0 ? (
        <Text size="sm" tone="dimmed">
          {t('electrical.links.alsoFrom', {
            switches: listLabelOf(alsoFrom.map(({ label }) => label)),
          })}
        </Text>
      ) : null}
    </div>
  )
}
