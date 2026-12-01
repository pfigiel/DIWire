import { defineConfig } from 'eslint/config'
import { react } from '@diwire/eslint-config'

export default defineConfig(react(import.meta.dirname))
