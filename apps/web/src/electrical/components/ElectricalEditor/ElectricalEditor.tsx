import { useEffect, useEffectEvent, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppShell, Text } from '@diwire/ui-kit'
import { pointMarksOf } from '@/electrical/utils/point-marks-of'
import { placedPointOf, pointAtOf, pointPlaceOf, standingPointsOf } from '@/electrical/utils/points'
import { EditorHeader } from '@/floor-plan/components/EditorHeader'
import { FloorMenu } from '@/floor-plan/components/FloorMenu'
import { OpeningShapes } from '@/floor-plan/components/OpeningShapes'
import { PlanCanvas } from '@/floor-plan/components/PlanCanvas'
import { RoomLabels } from '@/floor-plan/components/RoomLabels'
import { SpanMark } from '@/floor-plan/components/SpanMark'
import { WallShapes } from '@/floor-plan/components/WallShapes'
import { useUpdateFloor } from '@/floor-plan/hooks/use-update-floor'
import type { Point } from '@/floor-plan/utils/geometry'
import { namedRoomsOf } from '@/floor-plan/utils/named-rooms-of'
import { regionsOf } from '@/floor-plan/utils/regions-of'
import { typesInto } from '@/floor-plan/utils/types-into'
import type { ElectricalPoint, Floor, Outline, Project } from '@/projects/api/project-query'
import { Palette } from '../Palette'
import { PointPanel } from '../PointPanel'
import { PointShapes } from '../PointShapes'
import classes from './ElectricalEditor.module.css'

type Props = {
  project: Project
  floor: Floor
  outline: Outline
}

/** How far from a wall the pointer may be and still place a point on it. */
const reachPx = 24

export const ElectricalEditor = ({ project, floor, outline }: Props) => {
  const { t } = useTranslation()
  const update = useUpdateFloor(project.id, floor.id)
  const { walls, openings } = floor
  const [points, setPoints] = useState(() => standingPointsOf(floor.points, walls))
  const [placing, setPlacing] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [pointer, setPointer] = useState<{ point: Point; scale: number } | null>(null)

  const rooms = useMemo(
    () => namedRoomsOf(t, regionsOf(walls, outline, { dividers: true }), floor.rooms),
    [t, walls, outline, floor.rooms],
  )
  const selected = points.find(({ id }) => id === selectedId)

  const commit = (next: ElectricalPoint[]) => {
    setPoints(next)
    update.mutate({ points: next })
  }

  const placedAt = (id: string, at: Point, scale: number) =>
    placedPointOf({ id, at, reach: reachPx / scale, walls, openings })

  const togglePlacing = () => {
    setPlacing(!placing)
    setPointer(null)
  }

  const removeSelected = () => {
    if (selectedId === null) return

    commit(points.filter(({ id }) => id !== selectedId))
    setSelectedId(null)
  }

  // A point is selected; while placing, a spot by a wall takes a new one; anything else clears the selection.
  const pick = (at: Point, scale: number) => {
    const hit = pointAtOf(points, walls, at, scale)
    const placed =
      hit === undefined && placing ? placedAt(crypto.randomUUID(), at, scale) : undefined

    if (placed !== undefined) commit([...points, placed])

    setSelectedId(hit?.id ?? placed?.id ?? null)
  }

  const hover = (at: Point | null, scale: number) =>
    setPointer(at === null ? null : { point: at, scale })

  const actOnKey = useEffectEvent((event: KeyboardEvent) => {
    const deletes = event.key === 'Delete' || event.key === 'Backspace'

    if (event.key === 'Escape') {
      setSelectedId(null)
      setPlacing(false)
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
    !placing || pointer === null || pointAtOf(points, walls, pointer.point, pointer.scale)
      ? undefined
      : placedAt('ghost', pointer.point, pointer.scale)
  const measured = ghost ?? selected
  const measuredPlace = measured === undefined ? undefined : pointPlaceOf(measured, walls)

  return (
    <AppShell
      header={<EditorHeader project={project} floor={floor} module="electrical" />}
      sidebar={
        <>
          <FloorMenu project={project} floor={floor} />
          <hr className={classes.divider} />
          <Palette placing={placing} onTogglePlacing={togglePlacing} />
          {update.isError ? (
            <div role="alert" className={classes.footer}>
              <Text size="sm">{t('electrical.failed')}</Text>
            </div>
          ) : null}
        </>
      }
      aside={{
        opened: selected !== undefined,
        content:
          selected === undefined ? null : <PointPanel point={selected} onDelete={removeSelected} />,
      }}
    >
      <PlanCanvas
        label={t('electrical.canvas')}
        bounds={{ x: 0, y: 0, width: outline.widthCm, height: outline.heightCm }}
        onClick={pick}
        onHover={placing ? hover : undefined}
      >
        {({ scale }) => (
          <>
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
              ghost={ghost}
              selectedId={selectedId}
              scale={scale}
            />
            {measuredPlace === undefined
              ? null
              : pointMarksOf(measuredPlace, scale).map(({ side, mark, label }) => (
                  <SpanMark key={side} mark={mark} label={label} state="unverified" scale={scale} />
                ))}
          </>
        )}
      </PlanCanvas>
    </AppShell>
  )
}
