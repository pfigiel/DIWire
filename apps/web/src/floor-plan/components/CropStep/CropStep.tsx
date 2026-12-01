import { IconRotate2, IconRotateClockwise2 } from '@tabler/icons-react'
import { useState, useTransition } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Heading, Slider, Text } from '@diwire/ui-kit'
import { useFloorDraft } from '@/floor-plan/contexts/floor-draft'
import { useFloorEditor } from '@/floor-plan/contexts/floor-editor'
import { usePlanImageUrl } from '@/floor-plan/hooks/use-plan-image-url'
import {
  fineAngleOf,
  insetOf,
  normalizedAngleOf,
  quarterTurnedOf,
  sheetBoundsOf,
  withFineAngleOf,
} from '@/floor-plan/utils/geometry'
import { furthestStepOf } from '@/floor-plan/utils/steps'
import { degreesLabelOf } from '@/formatting/labels'
import type { Plan, Rect } from '@/projects/api/project-query'
import { CropFrame } from '../CropFrame'
import { PlanCanvas } from '../PlanCanvas'
import { PlanImage } from '../PlanImage'
import { StepLayout } from '../StepLayout'
import classes from './CropStep.module.css'

type Props = {
  plan: Plan
}

const fineLimit = 10
const fineStep = 0.1
const initialInset = 0.1

export const CropStep = ({ plan }: Props) => {
  const { t } = useTranslation()
  const { floor, selectStep } = useFloorEditor()
  const { stage, save } = useFloorDraft()
  const [advancing, startAdvancing] = useTransition()
  const imageUrl = usePlanImageUrl(plan.imagePath)
  const [rotation, setRotation] = useState(floor.rotationDeg)
  const [crop, setCrop] = useState(
    () => floor.crop ?? insetOf(sheetBoundsOf(plan, floor.rotationDeg), initialInset),
  )
  const fine = fineAngleOf(rotation)

  const frame = (nextRotation: number, nextCrop: Rect) => {
    setRotation(nextRotation)
    setCrop(nextCrop)
    stage({ rotationDeg: nextRotation, crop: nextCrop })
  }

  const turn = (direction: 1 | -1) =>
    frame(normalizedAngleOf(rotation + direction * 90), quarterTurnedOf(crop, direction))

  const advance = () =>
    startAdvancing(async () => {
      const step = furthestStepOf(floor.step, 'scale')

      if (await save({ rotationDeg: rotation, crop, step })) await selectStep('scale')
    })

  return (
    <StepLayout
      controls={
        <>
          <div className={classes.section}>
            <Heading order={3}>{t('floorPlan.crop.frame')}</Heading>
            <Text size="sm" tone="dimmed">
              {t('floorPlan.crop.frameHint')}
            </Text>
          </div>
          <div className={classes.section}>
            <Heading order={3}>{t('floorPlan.crop.rotate')}</Heading>
            <div className={classes.turns}>
              <Button
                variant="secondary"
                size="sm"
                icon={<IconRotate2 aria-hidden className={classes.icon} />}
                onClick={() => turn(-1)}
              >
                {t('floorPlan.crop.left')}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<IconRotateClockwise2 aria-hidden className={classes.icon} />}
                onClick={() => turn(1)}
              >
                {t('floorPlan.crop.right')}
              </Button>
            </div>
            <div className={classes.fine}>
              <Slider
                label={t('floorPlan.crop.fine')}
                value={Math.max(-fineLimit, Math.min(fineLimit, fine))}
                min={-fineLimit}
                max={fineLimit}
                step={fineStep}
                onChange={(value) => frame(withFineAngleOf(rotation, value), crop)}
              />
              <span className={classes.angle}>{degreesLabelOf(fine)}</span>
            </div>
          </div>
        </>
      }
      action={
        <Button loading={advancing} onClick={advance}>
          {t('floorPlan.crop.next')}
        </Button>
      }
    >
      <PlanCanvas label={t('floorPlan.crop.canvas')} bounds={sheetBoundsOf(plan, rotation)}>
        {(view) => (
          <>
            {imageUrl === undefined ? null : (
              <PlanImage
                href={imageUrl}
                width={plan.width}
                height={plan.height}
                rotationDeg={rotation}
              />
            )}
            <CropFrame crop={crop} view={view} onChange={(next) => frame(rotation, next)} />
          </>
        )}
      </PlanCanvas>
    </StepLayout>
  )
}
