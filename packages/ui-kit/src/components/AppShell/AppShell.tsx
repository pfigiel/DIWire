import { AppShell as MantineAppShell } from '@mantine/core'
import clsx from 'clsx'
import type { ReactNode } from 'react'
import classes from './AppShell.module.css'

type Aside = {
  /** Closed, it slides out of view and the workspace takes its room. */
  opened: boolean
  content: ReactNode
}

export type Props = {
  header: ReactNode
  sidebar?: ReactNode
  /** A panel over the far side of the workspace, for whatever is selected in it. */
  aside?: Aside
  children: ReactNode
}

export const AppShell = ({ header, sidebar, aside, children }: Props) => {
  const hasSidebar = sidebar !== undefined

  return (
    <MantineAppShell
      header={{ height: 'var(--dw-shell-header-height)' }}
      navbar={hasSidebar ? { width: 'var(--dw-shell-sidebar-width)', breakpoint: 0 } : undefined}
      aside={
        aside === undefined
          ? undefined
          : {
              width: 'var(--dw-shell-aside-width)',
              breakpoint: 0,
              collapsed: { desktop: !aside.opened, mobile: !aside.opened },
            }
      }
    >
      <MantineAppShell.Header data-surface className={classes.header}>
        {header}
      </MantineAppShell.Header>
      {hasSidebar ? (
        <MantineAppShell.Navbar data-surface className={classes.sidebar}>
          {sidebar}
        </MantineAppShell.Navbar>
      ) : null}
      {aside === undefined ? null : (
        <MantineAppShell.Aside data-surface className={classes.aside}>
          {aside.content}
        </MantineAppShell.Aside>
      )}
      <MantineAppShell.Main
        data-aside-opened={aside?.opened === true || undefined}
        className={clsx(hasSidebar && classes.workspace, aside !== undefined && classes.underAside)}
      >
        {children}
      </MantineAppShell.Main>
    </MantineAppShell>
  )
}
