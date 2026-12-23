import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  AcronymValidationError,
  CURATED_ACRONYMS,
  EXCLUDED_ACRONYM_KEYS,
  EXCLUDED_ACRONYMS,
  UPSTREAM_ACRONYMS,
  UPSTREAM_META,
  acronymKey,
  projectAcronyms,
  resolveAcronyms,
  resolveDefaultAcronyms,
  resolveGlossaryAcronyms,
  validateAcronym,
} from '../dist/index.js'

const pkgRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))

test('default catalogue covers classic CS and modern AI acronyms without private codenames or noise', () => {
  const { entries, disabled } = resolveDefaultAcronyms()
  const byKey = new Map(entries.map(item => [acronymKey(item.term), item]))

  assert.deepEqual(disabled, [])
  for (const expected of [
    'API', 'HTTPS', 'QUIC', 'NVMe', 'MPLS', 'SIMD', 'POSIX', 'eBPF', 'PCIe',
    'LLM', 'RAG', 'ASR', 'MCP', 'MLX', 'CUDA', 'VRAM', 'GGUF', 'ONNX', 'LoRA', 'MoE',
    'JSX', 'TSX', 'IPv4', 'IPv6', 'K8s', 'IoT', 'DDoS', 'SaaS', 'gRPC', 'iOS', 'vLLM', 'W3C', 'S3', 'ES6',
    'AI', 'UI', 'UX', 'IP', 'ID', 'OS', 'PC', 'DB', 'PR', 'RAM', 'SSD', 'IDE', 'PNG', 'GIF',
  ]) {
    assert.equal(byKey.get(acronymKey(expected))?.term, expected, `expected ${expected} in default catalogue`)
  }

  // Private codenames and non-character-by-character terms must not appear in public defaults.
  for (const absent of ['DSH', 'iPadOS', 'i18n', 'l10n', 'V2EX', 'oMLX', 'UTF8', 'HTTP2']) {
    assert.equal(byKey.has(acronymKey(absent)), false, `unexpected ${absent} in default catalogue`)
  }

  // Upstream noise and plurals must never leak in.
  for (const noise of ['UUIDs', 'RPCs', 'DTOs', 'BTNS', 'VLANs', 'DDMMYY', 'HHMM', 'MemDB', 'WinDLL', 'AES128', 'SHA256']) {
    assert.equal(byKey.has(acronymKey(noise)), false, `unexpected upstream noise ${noise}`)
  }

  // Zero excluded words in default catalogue and zero duplicate normalized keys.
  for (const { term } of entries) {
    assert.equal(validateAcronym(term), true, `invalid term ${term}`)
    assert.equal(EXCLUDED_ACRONYM_KEYS.has(acronymKey(term)), false, `excluded term leaked: ${term}`)
  }
  assert.equal(byKey.size, entries.length)
})

test('upstream snapshot metadata is pinned and matches static list', () => {
  assert.equal(UPSTREAM_META.packageName, '@cspell/dict-software-terms')
  assert.equal(UPSTREAM_META.license, 'MIT')
  assert.match(UPSTREAM_META.version, /^\d+\.\d+\.\d+$/)
  assert.ok(UPSTREAM_ACRONYMS.length >= 100)
  assert.ok(CURATED_ACRONYMS.length >= 150)
  assert.ok(EXCLUDED_ACRONYMS.length >= 100)
})

test('projected layer filters excluded words like IT, Win, and Web while retaining valid acronyms', () => {
  const projected = projectAcronyms(['IT', 'Win', 'Web', 'API', 'HTTP', 'NVMe', 'GitHub', 'IP地址', 'UUIDs', 'DSH'])
  assert.ok(projected.includes('IT'))
  assert.ok(projected.includes('DSH'))
  assert.equal(projected.includes('GitHub'), false)
  assert.equal(projected.includes('IP地址'), false)
  assert.equal(projected.includes('UUIDs'), false)

  const { entries } = resolveDefaultAcronyms({ projected: ['IT', 'Win', 'Web', 'BIOS', 'ACPI'] })
  const keys = new Set(entries.map(item => acronymKey(item.term)))
  assert.equal(keys.has('it'), false)
  assert.equal(keys.has('win'), false)
  assert.equal(keys.has('web'), false)
  assert.equal(keys.has('acpi'), true)
})

test('effective glossary projects mixed names and preserves scoped masks without importing aliases', () => {
  const rules = [
    { from: 'zqx工具', to: 'ZQX工具', mixed: true, source: 'base' },
    { from: 'it', to: 'IT', source: 'base' },
    { from: '私有', to: 'DSH', source: 'user' },
    { from: 'A P I', to: null, source: 'project' },
    { from: 'F O O', to: 'ZXQ', source: 'project' },
    { from: 'XYZ', to: 'ABC', source: 'project' },
    { from: 'ABC', to: 'XYZ', source: 'user' },
    { from: '新拼写', to: 'LOG', source: 'project' },
    { from: 'LOG', to: null, source: 'user' },
  ]
  const opts = { layers: ['user', 'project'], keyOf: acronymKey, cycles: new Set(['xyz', 'abc']) }
  const local = resolveGlossaryAcronyms(rules, { ...opts, baseEnabled: false })
  assert.deepEqual(local.entries, [{ term: 'DSH', source: 'user' }, { term: 'LOG', source: 'project' }])
  assert.deepEqual(local.disabled, ['ABC', 'api', 'XYZ'])
  const full = resolveGlossaryAcronyms(rules, { ...opts, baseEnabled: true })
  assert.ok(full.entries.some(e => e.term === 'ZQX' && e.source === 'projected'))
  assert.ok(!full.entries.some(e => ['API', 'IT', 'ABC', 'XYZ'].includes(e.term)))
  assert.deepEqual(full.disabled, local.disabled)
})

test('generic ordered layers honor precedence, protective disabled masks, and explicit user overrides', () => {
  const resolved = resolveAcronyms([
    { source: 'upstream', entries: ['API', 'GRPC', 'IT', 'LOG'] },
    { source: 'projected', entries: ['IT', 'WIN', 'ACPI'] },
    { source: 'curated', entries: ['gRPC', 'iOS', 'OS', 'AI'] },
    { source: 'global', entries: ['DSH'], disabled: ['iOS'] },
    { source: 'workspace', entries: ['LOG', 'dsh'], disabled: ['AI'] },
  ])

  const byKey = new Map(resolved.entries.map(item => [acronymKey(item.term), item]))
  assert.equal(byKey.get('it'), undefined)
  assert.equal(byKey.get('win'), undefined)
  assert.deepEqual(byKey.get('grpc'), { term: 'gRPC', source: 'curated' })
  assert.deepEqual(byKey.get('acpi'), { term: 'ACPI', source: 'projected' })
  // User explicitly re-enabling an excluded word succeeds.
  assert.deepEqual(byKey.get('log'), { term: 'LOG', source: 'workspace' })
  // Higher layer overrides casing & source.
  assert.deepEqual(byKey.get('dsh'), { term: 'dsh', source: 'workspace' })
  // Disabled entries are removed from active entries and preserved in disabled for protective Trie masking.
  assert.equal(byKey.has('ios'), false)
  assert.equal(byKey.has('ai'), false)
  assert.deepEqual(resolved.disabled, ['AI', 'iOS'])

  // A still-higher layer can re-enable a previously disabled term.
  const reenabled = resolveAcronyms([
    { source: 'curated', entries: ['iOS', 'OS'] },
    { source: 'global', disabled: ['iOS'] },
    { source: 'workspace', entries: ['iOS'] },
  ])
  assert.equal(reenabled.entries.some(item => item.term === 'iOS' && item.source === 'workspace'), true)
  assert.deepEqual(reenabled.disabled, [])
})

test('validation rejects malformed acronyms in entries and disabled lists', () => {
  for (const invalid of ['', 'A', '123', 'A P I', 'UTF-8', 'HTTP/2', 'ABCDEFGHI', 'AI\n', '中文']) {
    assert.equal(validateAcronym(invalid), false, `expected invalid: ${JSON.stringify(invalid)}`)
    assert.throws(
      () => resolveAcronyms([{ source: 'workspace', entries: [invalid] }]),
      (error: unknown) => error instanceof AcronymValidationError && error.code === 'invalid-acronym',
    )
    assert.throws(
      () => resolveAcronyms([{ source: 'workspace', disabled: [invalid] }]),
      (error: unknown) => error instanceof AcronymValidationError && error.code === 'invalid-acronym',
    )
  }
})

test('built dist stays free of DSH references and Node ambient type leaks', () => {
  const distDir = join(pkgRoot, 'dist')
  const files = readdirSync(distDir)
  assert.ok(files.includes('index.js'))
  assert.ok(files.includes('index.d.ts'))
  for (const file of files) {
    const content = readFileSync(join(distDir, file), 'utf8')
    assert.doesNotMatch(content, /@deepseek-ai\//)
    assert.doesNotMatch(content, /\/\/\/\s*<reference types="node"/)
    assert.doesNotMatch(content, /\bnode:fs\b|\bBuffer\b|\bNodeJS\b/)
  }
})
