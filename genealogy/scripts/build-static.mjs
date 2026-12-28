import { cp, mkdir, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const PUBLIC_DIR = path.join(ROOT, 'public')
const DIST_DIR = path.join(ROOT, 'dist')
const OUT_DIR = path.join(ROOT, 'site')
const LIB_DIR = path.join(OUT_DIR, 'lib')

const BROWSER_MODULES = [
  'genealogy.js',
  'locations.js',
  'types.js',
  path.join('data', 'apostles.js'),
  path.join('data', 'david-to-jesus.js'),
  path.join('data', 'notables.js'),
]

await rm(OUT_DIR, { recursive: true, force: true })
await mkdir(path.join(LIB_DIR, 'data'), { recursive: true })

await cp(path.join(PUBLIC_DIR, 'index.html'), path.join(OUT_DIR, 'index.html'))
await cp(path.join(PUBLIC_DIR, 'styles.css'), path.join(OUT_DIR, 'styles.css'))
await cp(path.join(PUBLIC_DIR, 'app.js'), path.join(OUT_DIR, 'app.js'))
await cp(path.join(PUBLIC_DIR, 'api-static.js'), path.join(OUT_DIR, 'api.js'))

for (const rel of BROWSER_MODULES) {
  await cp(path.join(DIST_DIR, rel), path.join(LIB_DIR, rel))
}

console.log(`Static site built at ${OUT_DIR}`)
