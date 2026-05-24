import type { NextConfig } from 'next'
import path from 'node:path'

const config: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: path.join(import.meta.dirname, '.'),
  serverExternalPackages: ['better-sqlite3'],
}

export default config
