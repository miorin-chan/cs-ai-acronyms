/**
 * Offline synchronization and deterministic cleaning script for `@cspell/dict-software-terms`.
 *
 * Usage:
 *   node scripts/sync-upstream.mts
 *   node scripts/sync-upstream.mts --tarball /path/to/dict-software-terms-5.4.16.tgz
 *
 * Security & license invariants:
 * - Reads pure dictionary data files only; never executes upstream code.
 * - Verifies exact package name, MIT license field, and byte-for-byte LICENSE text match.
 * - Filters out CSpell syntax markers, plurals, date templates, non-CS noise, and excluded words.
 */

import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { EXCLUDED_ACRONYM_KEYS } from '../src/excluded.ts'

const root = fileURLToPath(new URL('..', import.meta.url))
const expectedLicense = readFileSync(join(root, 'licenses/cspell-software-terms-MIT.txt'), 'utf8').trim()
const versionPattern = /^\d{1,6}\.\d{1,6}\.\d{1,6}$/

// Non-CS, plural, date-placeholder, or corrupted tokens verified by manual inspection of
// @cspell/dict-software-terms dict files. Canonical mixed-case entries like ESXi / NoSQL
// are excluded here so curated spellings take clean precedence.
const UPSTREAM_REJECT = new Set([
  'BTNS', 'BYOD', 'CEIP', 'CEST', 'CSAT', 'DDMMYY', 'DDTHH', 'DSNU', 'EET', 'ESNEXT',
  'ESXI', 'FIXURL', 'FQDNS', 'GDPR', 'HHMM', 'HPBW', 'JPDC', 'LEDDAR', 'MMDDYY', 'NDA',
  'NICS', 'NOREF', 'NOSQL', 'PARCO', 'PRNU', 'PSP', 'TPDS', 'UCIM', 'UCUM', 'VHS', 'WIPO',
  'XODR', 'XOSC',
].map(s => s.toLowerCase()))

const UPPER = /^[A-Z]{2,6}$/
const MIXED = /^(?:[a-z][A-Z]{2,4}|[A-Z][a-z][A-Z]{1,4}|[A-Z]{1,2}aaS)$/
const ALNUM = /^(?=[A-Za-z0-9]{2,5}$)(?!.*\d\d)(?!.*[a-z]{2})(?=.*[A-Z])(?=.*[0-9])[A-Z][A-Za-z0-9]*$/
const PLURAL = /^[A-Z]{2,}s$/

function check(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(`Upstream sync failed: ${message}`)
}

function cleanLines(text: string): string[] {
  const out: string[] = []
  for (const rawLine of text.split(/\r?\n/u)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    // Strip CSpell directive prefixes (! forbid, ~ case-insensitive, + compound, * wildcard).
    const token = line.replace(/^[!~+*]+/u, '').trim()
    if (!token || /[^A-Za-z0-9]/.test(token)) continue
    if (token.length < 2 || token.length > 6 || PLURAL.test(token)) continue
    if (!UPPER.test(token) && !MIXED.test(token) && !ALNUM.test(token)) continue
    const key = token.toLowerCase()
    if (EXCLUDED_ACRONYM_KEYS.has(key) || UPSTREAM_REJECT.has(key)) continue
    out.push(token)
  }
  return out
}

async function resolveTarball(stage: string): Promise<string> {
  const flagIndex = process.argv.indexOf('--tarball')
  if (flagIndex >= 0) {
    const path = process.argv[flagIndex + 1]
    check(path, '--tarball requires a file path')
    return path
  }
  const metaResponse = await fetch('https://registry.npmjs.org/%40cspell%2Fdict-software-terms/latest')
  check(metaResponse.ok, `npm registry returned ${metaResponse.status}`)
  const meta = await metaResponse.json() as { name?: string; version?: string; license?: string; dist?: { tarball?: string } }
  check(meta.name === '@cspell/dict-software-terms', 'unexpected package name')
  check(meta.license === 'MIT', `unexpected license ${String(meta.license)}`)
  check(typeof meta.version === 'string' && versionPattern.test(meta.version), 'invalid version')
  check(typeof meta.dist?.tarball === 'string', 'missing tarball url')
  const tgzResponse = await fetch(meta.dist.tarball)
  check(tgzResponse.ok, `tarball download returned ${tgzResponse.status}`)
  const bytes = Buffer.from(await tgzResponse.arrayBuffer())
  check(bytes.byteLength <= 2 * 1024 * 1024, 'tarball exceeds 2 MiB size guard')
  const tarballPath = join(stage, 'cspell-software-terms.tgz')
  writeFileSync(tarballPath, bytes)
  return tarballPath
}

const stage = mkdtempSync(join(tmpdir(), 'cs-ai-acronyms-sync-'))
try {
  const tarball = await resolveTarball(stage)
  const extractDir = join(stage, 'extracted')
  execFileSync('mkdir', ['-p', extractDir])
  execFileSync('tar', ['-xzf', tarball, '-C', extractDir])

  const pkgDir = join(extractDir, 'package')
  const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8')) as { name?: string; version?: string; license?: string }
  check(pkg.name === '@cspell/dict-software-terms', `unexpected package.json name: ${String(pkg.name)}`)
  check(pkg.license === 'MIT', `unexpected package.json license: ${String(pkg.license)}`)
  check(typeof pkg.version === 'string' && versionPattern.test(pkg.version), `invalid version: ${String(pkg.version)}`)

  const licenseText = readFileSync(join(pkgDir, 'LICENSE'), 'utf8').trim()
  check(licenseText === expectedLicense, 'upstream LICENSE text differs from licenses/cspell-software-terms-MIT.txt')

  const computing = readFileSync(join(pkgDir, 'dict/computing-acronyms.txt'), 'utf8')
  const networking = readFileSync(join(pkgDir, 'dict/networkingTerms.txt'), 'utf8')
  const software = gunzipSync(readFileSync(join(pkgDir, 'dict/softwareTerms.txt.gz'))).toString('utf8')

  const map = new Map<string, string>()
  for (const term of [...cleanLines(computing), ...cleanLines(networking), ...cleanLines(software)]) {
    const key = term.toLowerCase()
    const existing = map.get(key)
    // Prefer mixed-case spelling over all-uppercase if both appear.
    if (!existing || (UPPER.test(existing) && !UPPER.test(term))) map.set(key, term)
  }

  const terms = [...map.values()].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase(), 'en'))
  check(terms.length >= 100 && terms.length <= 2000, `unexpected cleaned term count: ${terms.length}`)

  const lines = [
    '// Generated by scripts/sync-upstream.mts — do not edit by hand.',
    `// Source: @cspell/dict-software-terms@${pkg.version} (MIT)`,
    '',
    'export interface UpstreamSnapshotMeta {',
    '  readonly packageName: string',
    '  readonly version: string',
    '  readonly license: string',
    '  readonly sourceUrl: string',
    '  readonly files: readonly string[]',
    '}',
    '',
    'export const UPSTREAM_META: UpstreamSnapshotMeta = {',
    `  packageName: '@cspell/dict-software-terms',`,
    `  version: '${pkg.version}',`,
    `  license: 'MIT',`,
    `  sourceUrl: 'https://www.npmjs.com/package/@cspell/dict-software-terms/v/${pkg.version}',`,
    `  files: ['dict/computing-acronyms.txt', 'dict/networkingTerms.txt', 'dict/softwareTerms.txt.gz'],`,
    '}',
    '',
    'export const UPSTREAM_ACRONYMS: readonly string[] = [',
    ...chunk(terms, 10).map(group => `  ${group.map(item => `'${item}'`).join(', ')},`),
    ']',
    '',
  ]

  writeFileSync(join(root, 'src/upstream-data.ts'), lines.join('\n'), 'utf8')
  console.log(`Synced ${terms.length} cleaned acronyms from @cspell/dict-software-terms@${pkg.version}`)
  console.log(terms.join(', '))
} finally {
  rmSync(stage, { recursive: true, force: true })
}

function chunk<T>(items: readonly T[], size: number): T[][] {
  const result: T[][] = []
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size))
  return result
}
