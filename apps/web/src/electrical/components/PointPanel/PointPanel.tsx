import { IconPlus, IconTrash } from '@tabler/icons-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Button,
  ChipGroup,
  Heading,
  OptionButton,
  RichTextEditor,
  Text,
  TileButton,
  useDisclosure,
} from '@diwire/ui-kit'
import { elementGroups, elementsWithOf, type ElementGroup } from '@/electrical/utils/elements'
import { holds } from '@/electrical/utils/switch-links'
import { clearanceCm } from '@/electrical/utils/wall-positions'
import type { Region } from '@/floor-plan/utils/regions-of'
import { centimetersLabelOf } from '@/formatting/labels'
import type { ElectricalPoint, ElementKind, Wall } from '@/projects/api/project-query'
import { ElementIcon } from '../ElementIcon'
import { ElementTile } from '../ElementTile'
import { SwitchControls } from '../SwitchControls'
import classes from './PointPanel.module.css'

type Props = {
  point: ElectricalPoint
  /** Whether the last position typed for the point was turned down. */
  refused: boolean
  /** Every point on the floor, for the lights a switch can be linked to. */
  points: ElectricalPoint[]
  rooms: { region: Region; name: string }[]
  walls: Wall[]
  /** Whether the point's switch is having its lights picked on the plan. */
  linking: boolean
  onChange: (changes: Partial<ElectricalPoint>) => void
  onLinkingChange: (linking: boolean) => void
  onUnlink: (lightId: string) => void
  onDelete: () => void
}

export const PointPanel = ({
  point,
  refused,
  points,
  rooms,
  walls,
  linking,
  onChange,
  onLinkingChange,
  onUnlink,
  onDelete,
}: Props) => {
  const { t } = useTranslation()
  const [pickerOpened, picker] = useDisclosure(false)
  const [group, setGroup] = useState<ElementGroup | null>(null)
  const { elements } = point
  const groupKinds: readonly ElementKind[] =
    elementGroups.find((entry) => entry.group === group)?.kinds ?? []

  const add = (kind: ElementKind) => {
    onChange({ elements: elementsWithOf(elements, kind) })
    picker.close()
    setGroup(null)
  }

  const changeQuantity = (kind: ElementKind, quantity: number) =>
    onChange({
      elements: elements.map((element) =>
        element.kind === kind ? { ...element, quantity } : element,
      ),
    })

  const remove = (kind: ElementKind) =>
    onChange({ elements: elements.filter((element) => element.kind !== kind) })

  return (
    <section aria-label={t('electrical.point.label')} className={classes.root}>
      {refused ? (
        <div role="alert">
          <Text size="sm">
            {t('electrical.point.refused', { clearance: centimetersLabelOf(clearanceCm) })}
          </Text>
        </div>
      ) : null}
      <div className={classes.section}>
        <Heading order={2} className={classes.label}>
          {t('electrical.box.label')}
        </Heading>
        <div className={classes.tiles}>
          {elements.map((element) => (
            <ElementTile
              key={element.kind}
              element={element}
              removable={elements.length > 1}
              onQuantityChange={(quantity) => changeQuantity(element.kind, quantity)}
              onRemove={() => remove(element.kind)}
            />
          ))}
          <TileButton
            icon={<IconPlus aria-hidden />}
            expanded={pickerOpened}
            onClick={picker.toggle}
          >
            {t('electrical.box.add')}
          </TileButton>
        </div>
        {pickerOpened ? (
          <div data-surface className={classes.picker}>
            <ChipGroup
              label={t('electrical.box.groups')}
              value={group}
              options={elementGroups.map((entry) => ({
                value: entry.group,
                label: t(`electrical.palette.groups.${entry.group}`),
              }))}
              onChange={setGroup}
            />
            {groupKinds.map((kind) => (
              <OptionButton
                key={kind}
                selected={false}
                icon={<ElementIcon kind={kind} />}
                onClick={() => add(kind)}
              >
                {t(`electrical.elements.${kind}`)}
              </OptionButton>
            ))}
          </div>
        ) : null}
      </div>
      {holds(point, 'switch') ? (
        <div className={classes.section}>
          <Heading order={2} className={classes.label}>
            {t('electrical.links.label')}
          </Heading>
          <SwitchControls
            point={point}
            points={points}
            rooms={rooms}
            walls={walls}
            linking={linking}
            onLinkingChange={onLinkingChange}
            onUnlink={onUnlink}
          />
        </div>
      ) : null}
      <div className={classes.section}>
        <RichTextEditor
          label={t('electrical.point.note.label')}
          labelClassName={classes.label}
          controlLabels={{
            bold: t('electrical.point.note.bold'),
            italic: t('electrical.point.note.italic'),
            underline: t('electrical.point.note.underline'),
            strike: t('electrical.point.note.strike'),
            bulletList: t('electrical.point.note.bulletList'),
            orderedList: t('electrical.point.note.orderedList'),
          }}
          value={point.note ?? ''}
          onChange={(note) => onChange({ note })}
        />
      </div>
      <div className={classes.section}>
        <Button
          variant="secondary"
          size="sm"
          tone="danger"
          icon={<IconTrash aria-hidden />}
          className={classes.action}
          onClick={onDelete}
        >
          {t('electrical.point.delete')}
        </Button>
      </div>
    </section>
  )
}
