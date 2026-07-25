import { existsSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const __dirname = dirname(fileURLToPath(import.meta.url))
const publicDir = resolve(__dirname, '../public')
const linkPath = join(publicDir, 'img')
const target = resolve(__dirname, '../../../assets/img')
const probe = join(linkPath, 'floors', 'grey_carpet.png')

if (!existsSync(target)) {
  console.error('[link-assets] Missing assets/img at', target)
  process.exit(1)
}

mkdirSync(publicDir, { recursive: true })

if (existsSync(probe)) {
  process.exit(0)
}

if (existsSync(linkPath)) {
  rmSync(linkPath, { recursive: true, force: true })
}

if (process.platform === 'win32') {
  execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-Command',
      `New-Item -ItemType Junction -Path '${linkPath}' -Target '${target}' | Out-Null`,
    ],
    { stdio: 'inherit' },
  )
} else {
  const { symlinkSync } = await import('node:fs')
  symlinkSync(target, linkPath, 'dir')
}

if (!existsSync(probe)) {
  console.error('[link-assets] Failed to link assets into', linkPath)
  process.exit(1)
}

console.log('[link-assets] Linked', linkPath, '→', target)
