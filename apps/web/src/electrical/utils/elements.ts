import type { ElementKind } from '@/projects/api/project-query'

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
