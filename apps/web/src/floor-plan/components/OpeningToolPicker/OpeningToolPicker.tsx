import { IconCarGarage, IconDoor, IconPointer, IconWindow } from '@tabler/icons-react'
import { useTranslation } from 'react-i18next'
import { SegmentedControl } from '@diwire/ui-kit'
import type { Opening } from '@/projects/api/project-query'

export type OpeningTool = 'select' | Opening['kind']

type Props = {
  value: OpeningTool
  onChange: (tool: OpeningTool) => void
}

export const OpeningToolPicker = ({ value, onChange }: Props) => {
  const { t } = useTranslation()

  return (
    <SegmentedControl
      label={t('floorPlan.openings.tools.label')}
      value={value}
      options={[
        {
          value: 'select',
          label: t('floorPlan.openings.tools.select'),
          icon: <IconPointer aria-hidden />,
        },
        {
          value: 'door',
          label: t('floorPlan.openings.tools.door'),
          icon: <IconDoor aria-hidden />,
        },
        {
          value: 'window',
          label: t('floorPlan.openings.tools.window'),
          icon: <IconWindow aria-hidden />,
        },
        {
          value: 'garage',
          label: t('floorPlan.openings.tools.garage'),
          icon: <IconCarGarage aria-hidden />,
        },
      ]}
      onChange={onChange}
    />
  )
}
