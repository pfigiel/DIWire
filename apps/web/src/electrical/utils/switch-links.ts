import type { ElectricalPoint, ElementKind } from '@/projects/api/project-query'

/** While a switch's lights are picked, only light points stay in front of the fade, with that switch. */
export const standsInFront = (
  point: ElectricalPoint,
  selected: ElectricalPoint | undefined,
  linking: boolean,
) => linking && (point.id === selected?.id || holds(point, 'lightPoint'))

/** A line drawn between a switch and a light it turns on: the selection's own, or another switch's for the same light. */
type LinkLine = {
  switchId: string
  lightId: string
  tone: 'own' | 'other'
}

export const holds = ({ elements }: ElectricalPoint, kind: ElementKind) =>
  elements.some((element) => element.kind === kind)

/** The light points a switch can be linked to: any but the switch's own box. */
export const linkableLightsOf = (points: ElectricalPoint[], switchId: string | null) =>
  points.filter((point) => point.id !== switchId && holds(point, 'lightPoint'))

/** The points with every link that no longer joins a switch to another point's light dropped. */
export const prunedLinksOf = (points: ElectricalPoint[]) => {
  const lightIds = new Set(points.filter((point) => holds(point, 'lightPoint')).map(({ id }) => id))

  return points.map((point) => {
    const { controls, ...rest } = point

    if (controls === undefined) return point

    const kept = holds(point, 'switch')
      ? controls.filter((id) => id !== point.id && lightIds.has(id))
      : []

    return kept.length === 0 ? rest : { ...point, controls: kept }
  })
}

/** The points with this switch linked to this light point, or unlinked from it if it already was. */
export const relinkedPointsOf = (
  points: ElectricalPoint[],
  switchId: string | null,
  lightId: string,
) =>
  points.map((point) => {
    if (point.id !== switchId) return point

    const controls = point.controls ?? []

    return {
      ...point,
      controls: controls.includes(lightId)
        ? controls.filter((id) => id !== lightId)
        : [...controls, lightId],
    }
  })

/** The switches that turn this light point on. */
const switchesOf = (points: ElectricalPoint[], lightId: string) =>
  points.filter(({ controls = [] }) => controls.includes(lightId))

/** The other switches that turn on any of this switch's lights, as in two-way switching. */
export const otherSwitchesOf = (points: ElectricalPoint[], selected: ElectricalPoint) => {
  const lightIds = selected.controls ?? []

  return points.filter(
    ({ id, controls = [] }) =>
      id !== selected.id && controls.some((lightId) => lightIds.includes(lightId)),
  )
}

/**
 * What the selected point is linked to: from a switch, its lights, with the other switches that also
 * turn them on drawn fainter; from a light, every switch that turns it on.
 */
export const linkLinesOf = (points: ElectricalPoint[], selected: ElectricalPoint) => {
  const own: LinkLine[] = [
    ...(selected.controls ?? []).map((lightId) => ({ switchId: selected.id, lightId })),
    ...switchesOf(points, selected.id).map(({ id }) => ({ switchId: id, lightId: selected.id })),
  ].map((line) => ({ ...line, tone: 'own' as const }))
  const other: LinkLine[] = (selected.controls ?? []).flatMap((lightId) =>
    switchesOf(points, lightId)
      .filter(({ id }) => id !== selected.id)
      .map(({ id }) => ({ switchId: id, lightId, tone: 'other' as const })),
  )

  return [...other, ...own]
}
