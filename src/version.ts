import { readFileSync } from 'node:fs'
import { z } from 'zod'

const packageSchema = z.object({ name: z.string().min(1), version: z.string().min(1) })

/** package.json sits one level up from both src/ and dist/, and npm always ships it. */
const manifest = packageSchema.parse(
  JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')),
)

export const PACKAGE_NAME = manifest.name
export const PACKAGE_VERSION = manifest.version
