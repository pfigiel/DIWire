import { useLocalStorage } from '@diwire/ui-kit'

export const useStoredFlag = (key: string) =>
  useLocalStorage({ key, defaultValue: false, getInitialValueInEffect: false })
