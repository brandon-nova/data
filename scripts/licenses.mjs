import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const packages = [
  '@fontsource/inter-tight',
  '@fontsource/ibm-plex-mono',
  'lucide-react',
  'react',
  'react-dom',
  'scheduler',
]
const notices = packages.map((name) => {
  const directory = join('node_modules', name)
  const license = ['LICENSE', 'LICENSE.txt', 'LICENSE.md']
    .map((file) => join(directory, file))
    .find(existsSync)
  if (!license) throw new Error(`Missing distribution license for ${name}`)
  return `${name}\n${'='.repeat(name.length)}\n\n${readFileSync(license, 'utf8')}`
})
mkdirSync('public/licenses', { recursive: true })
writeFileSync('public/licenses/third-party.txt', `${notices.join('\n\n')}\n`)
