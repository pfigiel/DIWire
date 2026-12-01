import { useState, useTransition } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, NumberInput, Text } from '@diwire/ui-kit'
import { useFloorDraft } from '@/floor-plan/contexts/floor-draft'
import { useFloorEditor } from '@/floor-plan/contexts/floor-editor'
import type { Point } from '@/floor-plan/utils/geometry'
import { hits } from '@/floor-plan/utils/span-mark-of'
import { furthestStepOf } from '@/floor-plan/utils/steps'
import { typedLengthOf } from '@/floor-plan/utils/typed-length-of'
import { centimetersLabelOf } from '@/formatting/labels'
import type { Plan, Rect } from '@/projects/api/project-query'
import { CroppedPlan } from '../CroppedPlan'
import { DimensionLine, labelBoxOf } from '../DimensionLine'
import { InlineField } from '../InlineField'
import { PlanCanvas } from '../PlanCanvas'
import { StepLayout } from '../StepLayout'
import classes from './ScaleStep.module.css'

type Props = {
  plan: Plan
  crop: Rect
}

type Side = 'width' | 'height'

/** Which side is being typed on the plan, and where its label sat when the typing began. */
type Editing = { side: Side; at: Point } | null

const dimensionOffsetPx = 36
const unset = '—'

const labelOf = (centimeters: number | null) =>
  centimeters === null ? unset : centimetersLabelOf(centimeters)

const linesOf = (crop: Rect, scale: number) => {
  const offset = dimensionOffsetPx / scale
  const right = crop.x + crop.width
  const bottom = crop.y + crop.height

  return {
    width: { from: { x: crop.x, y: crop.y - offset }, to: { x: right, y: crop.y - offset } },
    height: { from: { x: crop.x - offset, y: crop.y }, to: { x: crop.x - offset, y: bottom } },
  }
}

const boxStyleOf = ({ width, height, radius }: ReturnType<typeof labelBoxOf>) => ({
  width,
  height,
  borderRadius: radius,
})

const middleOf = ({ from, to }: { from: Point; to: Point }) => ({
  x: (from.x + to.x) / 2,
  y: (from.y + to.y) / 2,
})

export const ScaleStep = ({ plan, crop }: Props) => {
  const { t } = useTranslation()
  const { floor, selectStep } = useFloorEditor()
  const { stage, save } = useFloorDraft()
  const [advancing, startAdvancing] = useTransition()
  const [width, setWidth] = useState(floor.outline?.widthCm ?? null)
  const [height, setHeight] = useState(floor.outline?.heightCm ?? null)
  const [editing, setEditing] = useState<Editing>(null)
  // The fields keep their own text, so a value typed on the plan reaches them by remounting them.
  const [typedOnPlan, setTypedOnPlan] = useState(0)
  const values = { width, height }

  const resize = (side: Side, value: number | null) => {
    const next = { ...values, [side]: value }

    if (side === 'width') setWidth(value)
    else setHeight(value)

    if (next.width && next.height)
      stage({ outline: { widthCm: next.width, heightCm: next.height } })
  }

  const pick = (point: Point, scale: number) => {
    const lines = linesOf(crop, scale)
    const side = (['width', 'height'] as const).find((candidate) =>
      hits(point, middleOf(lines[candidate]), labelBoxOf(labelOf(values[candidate])), scale),
    )

    setEditing(side === undefined ? null : { side, at: middleOf(lines[side]) })
  }

  const stopEditing = () => setEditing(null)

  const submit = (text: string) => {
    const length = typedLengthOf(text)

    if (editing !== null && length > 0) {
      const rounded = Math.round(length * 100) / 100

      resize(editing.side, rounded)
      setTypedOnPlan((count) => count + 1)
    }

    stopEditing()
  }

  const field =
    editing === null
      ? undefined
      : {
          at: editing.at,
          side: 'over' as const,
          content: (
            <div
              className={classes.box}
              style={boxStyleOf(labelBoxOf(labelOf(values[editing.side])))}
            >
              <InlineField
                key={editing.side}
                label={t(`floorPlan.scale.${editing.side}`)}
                initial={String(values[editing.side] ?? '')}
                size={6}
                className={classes.field}
                onSubmit={submit}
                onCancel={stopEditing}
              />
            </div>
          ),
        }

  const advance = () =>
    startAdvancing(async () => {
      if (!width || !height) return

      const outline = { widthCm: width, heightCm: height }
      const step = furthestStepOf(floor.step, 'walls')

      if (await save({ outline, step })) await selectStep('walls')
    })

  return (
    <StepLayout
      controls={
        <>
          <Text size="sm" tone="dimmed">
            {t('floorPlan.scale.hint')}
          </Text>
          <div className={classes.fields}>
            <NumberInput
              key={`width-${typedOnPlan}`}
              label={t('floorPlan.scale.width')}
              unit={t('floorPlan.scale.unit')}
              defaultValue={width}
              onChange={(value) => resize('width', value)}
            />
            <NumberInput
              key={`height-${typedOnPlan}`}
              label={t('floorPlan.scale.height')}
              unit={t('floorPlan.scale.unit')}
              defaultValue={height}
              onChange={(value) => resize('height', value)}
            />
          </div>
        </>
      }
      action={
        <Button disabled={!width || !height} loading={advancing} onClick={advance}>
          {t('floorPlan.scale.next')}
        </Button>
      }
    >
      <PlanCanvas label={t('floorPlan.scale.canvas')} bounds={crop} callout={field} onClick={pick}>
        {({ scale }) => {
          const lines = linesOf(crop, scale)

          return (
            <>
              <CroppedPlan plan={plan} rotationDeg={floor.rotationDeg} crop={crop} />
              <DimensionLine {...lines.width} label={labelOf(width)} scale={scale} />
              <DimensionLine {...lines.height} label={labelOf(height)} scale={scale} />
            </>
          )
        }}
      </PlanCanvas>
    </StepLayout>
  )
}
