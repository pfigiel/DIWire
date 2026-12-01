import { OpeningShapes } from '@/floor-plan/components/OpeningShapes'
import { PlanUnderlay } from '@/floor-plan/components/PlanUnderlay'
import { RoomLabels } from '@/floor-plan/components/RoomLabels'
import { WallShapes } from '@/floor-plan/components/WallShapes'
import type { Point } from '@/floor-plan/utils/geometry'
import type { Floor, Outline, Plan, Rect } from '@/projects/api/project-query'
import classes from './FloorBackdrop.module.css'

type Props = {
  floor: Floor & { plan: Plan; crop: Rect; outline: Outline }
  rooms: { name: string; at: Point }[]
  underlayShown: boolean
  /** Screen pixels per centimetre, so names keep their size at any zoom. */
  scale: number
}

/** The floor plan module's finished floor, drawn for points to be set on but not changed here. */
export const FloorBackdrop = ({ floor, rooms, underlayShown, scale }: Props) => (
  <>
    <PlanUnderlay
      plan={floor.plan}
      rotationDeg={floor.rotationDeg}
      crop={floor.crop}
      outline={floor.outline}
      shown={underlayShown}
    />
    <WallShapes
      walls={floor.walls}
      draft={null}
      start={null}
      selectedId={null}
      selectable={false}
      scale={scale}
    />
    <g className={classes.inert}>
      <OpeningShapes
        openings={floor.openings}
        walls={floor.walls}
        ghost={undefined}
        selectedId={null}
      />
    </g>
    <RoomLabels rooms={rooms} renamable={false} scale={scale} />
  </>
)
