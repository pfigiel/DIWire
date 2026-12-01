import { useEffect, useEffectEvent, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppShell } from '@diwire/ui-kit'
import { useStoredFlag } from '@/electrical/hooks/use-stored-flag'
import { elementsWithOf } from '@/electrical/utils/elements'
import { pointMarksOf } from '@/electrical/utils/point-marks-of'
import {
  distancedPointOf,
  placedPointOf,
  pointAtOf,
  standingPointsOf,
  type MarkSide,
} from '@/electrical/utils/points'
import { EditorHeader } from '@/floor-plan/components/EditorHeader'
import { FloorMenu } from '@/floor-plan/components/FloorMenu'
import { InlineField } from '@/floor-plan/components/InlineField'
import { OpeningShapes } from '@/floor-plan/components/OpeningShapes'
import { PlanCanvas } from '@/floor-plan/components/PlanCanvas'
import { PlanUnderlay } from '@/floor-plan/components/PlanUnderlay'
import { RoomLabels } from '@/floor-plan/components/RoomLabels'
import { SpanMark } from '@/floor-plan/components/SpanMark'
import { WallShapes } from '@/floor-plan/components/WallShapes'
import { FloorDraftContext } from '@/floor-plan/contexts/floor-draft'
import { useDraftedFloor } from '@/floor-plan/hooks/use-drafted-floor'
import type { Point } from '@/floor-plan/utils/geometry'
import { namedRoomsOf } from '@/floor-plan/utils/named-rooms-of'
import { regionsOf } from '@/floor-plan/utils/regions-of'
import { hits, labelSizeOf } from '@/floor-plan/utils/span-mark-of'
import { typedLengthOf } from '@/floor-plan/utils/typed-length-of'
import { typesInto } from '@/floor-plan/utils/types-into'
import type {
  ElectricalPoint,
  ElementKind,
  Floor,
  Outline,
  Plan,
  Project,
  Rect,
} from '@/projects/api/project-query'
import { Palette } from '../Palette'
import { PointPanel } from '../PointPanel'
import { PointShapes } from '../PointShapes'
import { RefusalNote } from '../RefusalNote'
import classes from './ElectricalEditor.module.css'

type Props = {
  project: Project
  floor: Floor & { plan: Plan; crop: Rect; outline: Outline }
}

/** The distance being typed on the plan: which side's, and the label it stands in for. */
type Editing = {
  side: MarkSide
  at: Point
  label: string
}

/** How far from a wall the pointer may be and still place a point on it. */
const reachPx = 24

export const ElectricalEditor = ({ project, floor }: Props) => {
  const { t } = useTranslation()
  const draft = useDraftedFloor(project, floor)
  const { plan, crop, outline, walls, openings } = floor
  const [points, setPoints] = useState(() => standingPointsOf(floor.points, walls))
  const [tool, setTool] = useState<ElementKind | null>(null)
  const [snap, setSnap] = useStoredFlag('diwire.electrical.snap')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [pointer, setPointer] = useState<{ point: Point; scale: number } | null>(null)
  const [editing, setEditing] = useState<Editing | null>(null)
  const [refused, setRefused] = useState(false)
  const [underlayShown, setUnderlayShown] = useStoredFlag('diwire.electrical.underlay')

  const rooms = useMemo(
    () => namedRoomsOf(t, regionsOf(walls, outline, { dividers: true }), floor.rooms),
    [t, walls, outline, floor.rooms],
  )
  const selected = points.find(({ id }) => id === selectedId)

  const marksAt = (scale: number) =>
    selected === undefined ? [] : pointMarksOf(selected, walls, scale)

  const commit = (next: ElectricalPoint[]) => {
    setPoints(next)
    setRefused(false)
    draft.stage({ points: next })
  }

  const placedAt = (kind: ElementKind, id: string, at: Point, scale: number) =>
    placedPointOf({ id, kind, snap, at, reach: reachPx / scale, walls, openings, outline })

  const select = (id: string | null) => {
    setSelectedId(id)
    setTool(null)
    setPointer(null)
    setEditing(null)
    setRefused(false)
  }

  const selectTool = (kind: ElementKind) => {
    select(null)
    setTool(tool === kind ? null : kind)
  }

  const changePoint = (id: string, changes: Partial<ElectricalPoint>) =>
    commit(points.map((point) => (point.id === id ? { ...point, ...changes } : point)))

  const removeSelected = () => {
    if (selectedId === null) return

    commit(points.filter(({ id }) => id !== selectedId))
    select(null)
  }

  // A distance label starts typing; a point is selected, taking the tool's element into its box; a
  // spot that takes the element gets a new point, selected, and any other keeps placing.
  const pick = (at: Point, scale: number) => {
    const mark = marksAt(scale).find(({ mark: { labelAt }, label }) =>
      hits(at, labelAt, labelSizeOf(label, false), scale),
    )
    const hit = pointAtOf(points, walls, at, scale)

    if (mark !== undefined) {
      setEditing({ side: mark.side, at: mark.mark.labelAt, label: mark.label })
    } else if (hit !== undefined) {
      if (tool !== null) changePoint(hit.id, { elements: elementsWithOf(hit.elements, tool) })
      select(hit.id)
    } else if (tool !== null) {
      const placed = placedAt(tool, crypto.randomUUID(), at, scale)

      if (placed === undefined || placed.refusal !== undefined) return

      commit([...points, placed.point])
      select(placed.point.id)
    } else {
      select(null)
    }
  }

  const stopEditing = () => setEditing(null)

  // A distance the point cannot be moved to is refused, not trimmed.
  const submitDistance = (text: string) => {
    const distanceCm = typedLengthOf(text)
    const moved =
      selected === undefined || editing === null || !(distanceCm >= 0)
        ? undefined
        : distancedPointOf(selected, editing.side, distanceCm, walls, openings)

    if (moved === undefined) setRefused(true)
    else commit(points.map((other) => (other.id === moved.id ? moved : other)))

    stopEditing()
  }

  const hover = (at: Point | null, scale: number) =>
    setPointer(at === null ? null : { point: at, scale })

  const actOnKey = useEffectEvent((event: KeyboardEvent) => {
    const deletes = event.key === 'Delete' || event.key === 'Backspace'

    if (event.key === 'Escape') {
      select(null)
    } else if (deletes && !typesInto(event.target)) {
      removeSelected()
    }
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => actOnKey(event)

    window.addEventListener('keydown', onKeyDown)

    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const ghost =
    tool === null || pointer === null || pointAtOf(points, walls, pointer.point, pointer.scale)
      ? undefined
      : placedAt(tool, 'ghost', pointer.point, pointer.scale)
  const refusal = ghost?.refusal
  const shownMarksAt = (scale: number) =>
    ghost === undefined || refusal !== undefined
      ? marksAt(scale)
      : pointMarksOf(ghost.point, walls, scale)

  const editingCallout =
    editing === null
      ? undefined
      : {
          at: editing.at,
          side: 'over' as const,
          content: (
            <InlineField
              key={`${selectedId}-${editing.side}`}
              label={t('electrical.point.distance')}
              initial={editing.label}
              size={6}
              onSubmit={submitDistance}
              onCancel={stopEditing}
            />
          ),
        }
  // Beside the pointer, so the reason is read where the user is looking before they click.
  const refusalCallout =
    refusal === undefined || pointer === null
      ? undefined
      : {
          at: pointer.point,
          side: 'right' as const,
          passive: true,
          content: <RefusalNote refusal={refusal} />,
        }

  return (
    <FloorDraftContext value={draft}>
      <AppShell
        header={<EditorHeader project={project} floor={floor} module="electrical" />}
        sidebar={
          <>
            <FloorMenu project={project} floor={floor} />
            <hr className={classes.divider} />
            <Palette
              tool={tool}
              snap={snap}
              underlayShown={underlayShown}
              onSelectTool={selectTool}
              onSnapChange={setSnap}
              onUnderlayChange={setUnderlayShown}
            />
          </>
        }
        aside={{
          opened: selected !== undefined,
          content:
            selected === undefined ? null : (
              <PointPanel
                key={selected.id}
                point={selected}
                refused={refused}
                onChange={(changes) => changePoint(selected.id, changes)}
                onDelete={removeSelected}
              />
            ),
        }}
      >
        <PlanCanvas
          label={t('electrical.canvas')}
          bounds={{ x: 0, y: 0, width: outline.widthCm, height: outline.heightCm }}
          callout={editingCallout ?? refusalCallout}
          blocked={refusal !== undefined}
          onClick={pick}
          onHover={tool === null ? undefined : hover}
        >
          {({ scale }) => (
            <>
              <PlanUnderlay
                plan={plan}
                rotationDeg={floor.rotationDeg}
                crop={crop}
                outline={outline}
                shown={underlayShown}
              />
              <WallShapes
                walls={walls}
                draft={null}
                start={null}
                selectedId={null}
                selectable={false}
                scale={scale}
              />
              <g className={classes.inert}>
                <OpeningShapes
                  openings={openings}
                  walls={walls}
                  ghost={undefined}
                  selectedId={null}
                />
              </g>
              <RoomLabels rooms={rooms} renamable={false} scale={scale} />
              <PointShapes
                points={points}
                walls={walls}
                ghost={ghost && { point: ghost.point, blocked: refusal !== undefined }}
                selectedId={selectedId}
                scale={scale}
              />
              {shownMarksAt(scale).map(({ side, mark, label }) => (
                <SpanMark key={side} mark={mark} label={label} state="unverified" scale={scale} />
              ))}
            </>
          )}
        </PlanCanvas>
      </AppShell>
    </FloorDraftContext>
  )
}
