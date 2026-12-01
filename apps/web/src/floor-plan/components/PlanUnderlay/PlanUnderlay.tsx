import type { Outline, Plan, Rect } from '@/projects/api/project-query'
import { CroppedPlan } from '../CroppedPlan'
import classes from './PlanUnderlay.module.css'

type Props = {
  plan: Plan
  rotationDeg: number
  crop: Rect
  outline: Outline
  shown: boolean
}

/** The cropped plan at half strength, stretched to the outline so it lies under what is drawn in centimetres. */
export const PlanUnderlay = ({ plan, rotationDeg, crop, outline, shown }: Props) => (
  <g
    className={classes.root}
    data-hidden={!shown || undefined}
    transform={`scale(${outline.widthCm / crop.width} ${outline.heightCm / crop.height}) translate(${-crop.x} ${-crop.y})`}
  >
    <CroppedPlan plan={plan} rotationDeg={rotationDeg} crop={crop} />
  </g>
)
