import { Link, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Logo, Tabs } from '@diwire/ui-kit'
import { isPlanned } from '@/floor-plan/utils/steps'
import type { Floor, Project } from '@/projects/api/project-query'
import { LeaveModal } from '../LeaveModal'
import { SaveButton } from '../SaveButton'
import classes from './EditorHeader.module.css'

type Module = 'floorPlan' | 'electrical'

type Props = {
  project: Project
  floor: Floor
  module: Module
}

export const EditorHeader = ({ project, floor, module }: Props) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const params = { projectId: project.id, floorId: floor.id }

  const openModule = (value: string) =>
    void navigate(
      value === 'electrical'
        ? { to: '/projects/$projectId/floors/$floorId/electrical', params }
        : { to: '/projects/$projectId/floors/$floorId', params },
    )

  return (
    <div className={classes.root}>
      <Link to="/" aria-label={t('floorPlan.home')} className={classes.home}>
        <Logo />
      </Link>
      <span className={classes.project}>{project.name}</span>
      <Tabs value={module} label={t('floorPlan.modules.label')} onChange={openModule}>
        <Tabs.Tab value="floorPlan">{t('floorPlan.modules.floorPlan')}</Tabs.Tab>
        <Tabs.Tab value="electrical" disabled={!isPlanned(floor)}>
          {t('floorPlan.modules.electrical')}
        </Tabs.Tab>
      </Tabs>
      <SaveButton />
      <LeaveModal />
    </div>
  )
}
