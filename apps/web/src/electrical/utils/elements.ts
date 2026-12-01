import type { ElementKind, PointElement } from '@/projects/api/project-query'

/** Fittings are grouped, and coloured on the plan, by what they are for rather than by their wire. */
export const elementGroups = [
  { group: 'sockets', kinds: ['socket', 'threePhaseSocket'] },
  { group: 'lights', kinds: ['lightPoint'] },
  { group: 'switches', kinds: ['switch'] },
  { group: 'network', kinds: ['rj45Socket', 'networkWireEnd'] },
  { group: 'tv', kinds: ['tvSocket', 'tvWireEnd'] },
  { group: 'audio', kinds: ['speaker', 'speakerWireEnd'] },
  { group: 'wires', kinds: ['wireEnd230', 'wireEnd400'] },
] as const satisfies { group: string; kinds: ElementKind[] }[]

export type ElementGroup = (typeof elementGroups)[number]['group']

export const groupOf = (kind: ElementKind): ElementGroup => {
  const entry = elementGroups.find(({ kinds }) => (kinds as readonly ElementKind[]).includes(kind))

  if (entry === undefined) throw new Error(`No group holds ${kind}`)

  return entry.group
}

/** The box's fittings with one more of this kind: a new tile for a kind it lacks, a higher count for one it holds. */
export const elementsWithOf = (elements: PointElement[], kind: ElementKind): PointElement[] =>
  elements.some((element) => element.kind === kind)
    ? elements.map((element) =>
        element.kind === kind ? { ...element, quantity: element.quantity + 1 } : element,
      )
    : [...elements, { kind, quantity: 1 }]

/** The groups a box holds fittings of, in the palette's order. */
export const groupsOf = (elements: PointElement[]): ElementGroup[] =>
  elementGroups
    .filter(({ kinds }) =>
      elements.some(({ kind }) => (kinds as readonly ElementKind[]).includes(kind)),
    )
    .map(({ group }) => group)
