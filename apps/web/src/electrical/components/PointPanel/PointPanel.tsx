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
import { clearanceCm } from '@/electrical/utils/wall-positions'
import { centimetersLabelOf } from '@/formatting/labels'
import type { ElectricalPoint, ElementKind } from '@/projects/api/project-query'
import { ElementIcon } from '../ElementIcon'
import { ElementTile } from '../ElementTile'
import classes from './PointPanel.module.css'

type Props = {
  point: ElectricalPoint
  /** Whether the last position typed for the point was turned down. */
  refused: boolean
  onChange: (changes: Partial<ElectricalPoint>) => void
  onDelete: () => void
}

export const PointPanel = ({ point, refused, onChange, onDelete }: Props) => {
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
      <div className={classes.box}>
        <Heading order={2} size="sm">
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
      {refused ? (
        <div role="alert">
          <Text size="sm">
            {t('electrical.point.refused', { clearance: centimetersLabelOf(clearanceCm) })}
          </Text>
        </div>
      ) : null}
      <RichTextEditor
        label={t('electrical.point.note.label')}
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
      <Button
        variant="secondary"
        size="sm"
        tone="danger"
        icon={<IconTrash aria-hidden />}
        onClick={onDelete}
      >
        {t('electrical.point.delete')}
      </Button>
    </section>
  )
}
