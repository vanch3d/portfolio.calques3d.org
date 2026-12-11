// Shared by the probes: reads .env.local from the repo root without a dotenv dependency.
// Splits each line at the first `=` only, so values containing `=` survive.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = join(fileURLToPath(import.meta.url), '../../..')

export function loadEnv() {
  return Object.fromEntries(
    readFileSync(join(root, '.env.local'), 'utf-8')
      .split('\n')
      .filter((line) => line.includes('=') && !line.startsWith('#'))
      .map((line) => {
        const i = line.indexOf('=')
        return [line.slice(0, i).trim(), line.slice(i + 1).trim()]
      })
  )
}
