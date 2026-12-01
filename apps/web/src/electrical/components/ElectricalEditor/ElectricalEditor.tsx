import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppShell } from '@diwire/ui-kit'
import { useKeyDown } from '@/electrical/hooks/use-key-down'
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
import {
  holds,
  linkableLightsOf,
  prunedLinksOf,
  relinkedPointsOf,
} from '@/electrical/utils/switch-links'
import { EditorHeader } from '@/floor-plan/components/EditorHeader'
import { FloorMenu } from '@/floor-plan/components/FloorMenu'
import { InlineField } from '@/floor-plan/components/InlineField'
import { PlanCanvas } from '@/floor-plan/components/PlanCanvas'
import { SpanMark } from '@/floor-plan/components/SpanMark'
import { FloorDraftContext } from '@/floor-plan/contexts/floor-draft'
import { useDraftedFloor } from '@/floor-plan/hooks/use-drafted-floor'
import { useNamedRooms } from '@/floor-plan/hooks/use-named-rooms'
import type { Point } from '@/floor-plan/utils/geometry'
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
import { FloorBackdrop } from '../FloorBackdrop'
import { LinkedPoints } from '../LinkedPoints'
import { LinkingBanner } from '../LinkingBanner'
import { Palette } from '../Palette'
import { PointPanel } from '../PointPanel'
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
  const { outline, walls, openings } = floor
  const [points, setPoints] = useState(() => standingPointsOf(floor.points, walls))
  const [tool, setTool] = useState<ElementKind | null>(null)
  const [snap, setSnap] = useStoredFlag('diwire.electrical.snap')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [pointer, setPointer] = useState<{ point: Point; scale: number } | null>(null)
  const [editing, setEditing] = useState<Editing | null>(null)
  const [refused, setRefused] = useState(false)
  const [linking, setLinking] = useState(false)
  const [underlayShown, setUnderlayShown] = useStoredFlag('diwire.electrical.underlay')

  const rooms = useNamedRooms(walls, outline, floor.rooms)
  const selected = points.find(({ id }) => id === selectedId)
  const linkingShown = linking && selected !== undefined && holds(selected, 'switch')

  const marksAt = (scale: number) =>
    selected === undefined ? [] : pointMarksOf(selected, walls, scale)

  // A box that loses its switch or its light loses the links through it, so none is left pointing at nothing.
  const commit = (next: ElectricalPoint[]) => {
    const pruned = prunedLinksOf(next)

    setPoints(pruned)
    setRefused(false)
    draft.stage({ points: pruned })
  }

  const placedAt = (kind: ElementKind, id: string, at: Point, scale: number) =>
    placedPointOf({ id, kind, snap, at, reach: reachPx / scale, walls, openings, outline })

  const select = (id: string | null) => {
    setSelectedId(id)
    setTool(null)
    setPointer(null)
    setEditing(null)
    setRefused(false)
    setLinking(false)
  }

  const selectTool = (kind: ElementKind) => {
    select(null)
    setTool(tool === kind ? null : kind)
  }

  const changePoint = (id: string, changes: Partial<ElectricalPoint>) =>
    commit(points.map((point) => (point.id === id ? { ...point, ...changes } : point)))

  const toggleLink = (lightId: string) => commit(relinkedPointsOf(points, selectedId, lightId))

  const removeSelected = () => {
    if (selectedId === null) return

    commit(points.filter(({ id }) => id !== selectedId))
    select(null)
  }

  // A distance label starts typing; a point is selected, taking the tool's element into its box; a
  // spot that takes the element gets a new point, selected, and any other keeps placing.
  const pick = (at: Point, scale: number) => {
    if (linkingShown) {
      const light = pointAtOf(linkableLightsOf(points, selectedId), walls, at, scale)

      if (light !== undefined) toggleLink(light.id)

      return
    }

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

  useKeyDown((event) => {
    const deletes = event.key === 'Delete' || event.key === 'Backspace'

    if (event.key === 'Escape' && linkingShown) {
      setLinking(false)
    } else if (event.key === 'Escape') {
      select(null)
    } else if (deletes && !typesInto(event.target)) {
      removeSelected()
    }
  })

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
                points={points}
                rooms={rooms}
                walls={walls}
                linking={linkingShown}
                onLinkingChange={setLinking}
                onUnlink={toggleLink}
                onChange={(changes) => changePoint(selected.id, changes)}
                onDelete={removeSelected}
              />
            ),
        }}
      >
        <PlanCanvas
          label={t('electrical.canvas')}
          bounds={{ x: 0, y: 0, width: outline.widthCm, height: outline.heightCm }}
          toolbar={linkingShown ? <LinkingBanner onDone={() => setLinking(false)} /> : undefined}
          callout={editingCallout ?? refusalCallout}
          blocked={refusal !== undefined}
          onClick={pick}
          onHover={tool === null ? undefined : hover}
        >
          {({ scale }) => (
            <>
              <FloorBackdrop
                floor={floor}
                rooms={rooms}
                underlayShown={underlayShown}
                scale={scale}
              />
              <LinkedPoints
                points={points}
                walls={walls}
                outline={outline}
                selected={selected}
                ghost={ghost && { point: ghost.point, blocked: refusal !== undefined }}
                linking={linkingShown}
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
