import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { namedRoomsOf } from '@/floor-plan/utils/named-rooms-of'
import { regionsOf } from '@/floor-plan/utils/regions-of'
import type { Outline, RoomName, Wall } from '@/projects/api/project-query'

/** The rooms the walls close, each with the name to show for it. */
export const useNamedRooms = (walls: Wall[], outline: Outline, names: RoomName[]) => {
  const { t } = useTranslation()

  return useMemo(
    () => namedRoomsOf(t, regionsOf(walls, outline, { dividers: true }), names),
    [t, walls, outline, names],
  )
}
