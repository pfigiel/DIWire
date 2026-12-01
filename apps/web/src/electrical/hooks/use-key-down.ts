import { useEffect, useEffectEvent } from 'react'

/** Listens for keys pressed anywhere on the page, for as long as the component is mounted. */
export const useKeyDown = (onKeyDown: (event: KeyboardEvent) => void) => {
  const handle = useEffectEvent(onKeyDown)

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handle(event)

    window.addEventListener('keydown', listener)

    return () => window.removeEventListener('keydown', listener)
  }, [])
}
