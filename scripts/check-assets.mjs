// Verifies that every GLB referenced in src/config/assets.ts exists in public/
// and is a valid binary glTF (magic "glTF", version 2). Exit code 1 on failure.
import { readFileSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const src = readFileSync(join(root, 'src/config/assets.ts'), 'utf8')
const paths = [...src.matchAll(/'(\/models\/[^']+\.glb)'/g)].map((m) => m[1])
let ok = true
for (const p of paths) {
  const file = join(root, 'public', p)
  if (!existsSync(file)) { console.error(`MISSING  ${p}`); ok = false; continue }
  const buf = readFileSync(file)
  const valid = buf.length > 20 && buf.toString('ascii', 0, 4) === 'glTF' && buf.readUInt32LE(4) === 2
  console.log(`${valid ? 'OK      ' : 'INVALID '} ${p}  ${(statSync(file).size / 1024).toFixed(0)} KiB`)
  if (!valid) ok = false
}
// logo path: .env.local overrides .env (same precedence as Vite)
let logoPath = '/branding/logo.webp'
for (const name of ['.env', '.env.local']) {
  const env = join(root, name)
  if (!existsSync(env)) continue
  const m = readFileSync(env, 'utf8').match(/^VITE_BRAND_LOGO=(.+)$/m)
  if (m) logoPath = m[1].trim()
}
const logo = join(root, 'public', logoPath)
console.log(existsSync(logo) && statSync(logo).size > 0 ? `OK       ${logoPath}` : `NOTICE   ${logoPath} missing or empty (text wordmark fallback is used)`)
process.exit(ok ? 0 : 1)
