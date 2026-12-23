import { EXCLUDED_ACRONYM_KEYS } from './excluded.js'
import { CURATED_ACRONYMS } from './curated.js'
import { UPSTREAM_ACRONYMS } from './upstream-data.js'

export interface AcronymEntry {
  readonly term: string
  readonly source: string
}

export interface AcronymLayer {
  readonly source: string
  readonly entries?: readonly string[]
  readonly disabled?: readonly string[]
  /**
   * Whether to filter entries through the high-risk exclusion list.
   * Defaults to `true` for `'upstream'` and `'projected'`, and `false` for curated/user layers.
   */
  readonly applyExcluded?: boolean
}

export interface ResolvedAcronymCatalogue {
  readonly entries: readonly AcronymEntry[]
  /** Canonical terms disabled at the highest applicable layer, retained for downstream Trie masking. */
  readonly disabled: readonly string[]
}

export interface ResolveAcronymsOptions {
  readonly excluded?: ReadonlySet<string>
}

export interface DefaultAcronymOptions extends ResolveAcronymsOptions {
  readonly projected?: readonly string[]
  readonly extraLayers?: readonly AcronymLayer[]
}

export class AcronymValidationError extends Error {
  readonly code = 'invalid-acronym' as const
  readonly value: string

  constructor(value: string, reason: string) {
    super(`Invalid acronym "${value}": ${reason}`)
    this.name = 'AcronymValidationError'
    this.value = value
  }
}

const VALID_ACRONYM = /^(?=.*[A-Za-z])[A-Za-z0-9]{2,8}$/
const UPPER_ACRONYM = /^[A-Z]{2,6}$/
const MIXED_ACRONYM = /^(?:[a-z][A-Z]{2,4}|[A-Z][a-z][A-Z]{1,4}|[A-Z]{1,2}aaS|[A-Z]{2,3}[a-z])$/
const ALNUM_ACRONYM = /^(?=[A-Za-z0-9]{2,5}$)(?!.*\d\d)(?!.*[a-z]{2})(?=.*[A-Z])(?=.*[0-9])[A-Z][A-Za-z0-9]*$/
const PLURAL_ACRONYM = /^[A-Z]{2,}s$/

export function acronymKey(term: string): string {
  return term.trim().toLowerCase()
}

export function validateAcronym(term: unknown): term is string {
  return typeof term === 'string' && VALID_ACRONYM.test(term)
}

export function isProjectableAcronym(term: string): boolean {
  if (!VALID_ACRONYM.test(term) || PLURAL_ACRONYM.test(term)) return false
  return UPPER_ACRONYM.test(term) || MIXED_ACRONYM.test(term) || ALNUM_ACRONYM.test(term)
}

export function assertValidAcronym(term: unknown): string {
  if (typeof term !== 'string') {
    throw new AcronymValidationError(String(term), 'must be a string')
  }
  if (!VALID_ACRONYM.test(term)) {
    throw new AcronymValidationError(term, 'must be 2-8 pure ASCII alphanumeric characters containing at least one letter')
  }
  return term
}

/**
 * Extract acronym-shaped candidates from an arbitrary external glossary (such as
 * CasePolice, LobeHub Icons, or Wanxiang uppercase prefixes). Non-acronym phrases
 * are ignored; exclusion filtering happens when resolved through a `projected` layer.
 */
export function projectAcronyms(terms: readonly string[]): readonly string[] {
  const seen = new Map<string, string>()
  for (const raw of terms) {
    if (typeof raw !== 'string') continue
    const term = raw.trim()
    if (!isProjectableAcronym(term)) continue
    const key = term.toLowerCase()
    if (!seen.has(key)) seen.set(key, term)
  }
  return [...seen.values()].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase(), 'en'))
}

function defaultApplyExcluded(source: string): boolean {
  return source === 'upstream' || source === 'projected'
}

/**
 * Merge ordered acronym layers from lowest to highest priority.
 *
 * Later layers override spelling and source for the same case-folded key.
 * A layer's `disabled` entries remove active terms and record them in `disabled`
 * so downstream matchers can retain protective masks; a subsequent layer's `entries`
 * re-enables the term and removes it from `disabled`.
 */
export function resolveAcronyms(
  layers: readonly AcronymLayer[],
  options?: ResolveAcronymsOptions,
): ResolvedAcronymCatalogue {
  const excluded = options?.excluded ?? EXCLUDED_ACRONYM_KEYS
  const active = new Map<string, AcronymEntry>()
  const disabled = new Map<string, string>()

  for (const layer of layers) {
    const filterExcluded = layer.applyExcluded ?? defaultApplyExcluded(layer.source)

    if (layer.entries) {
      for (const raw of layer.entries) {
        const term = assertValidAcronym(raw)
        const key = acronymKey(term)
        if (filterExcluded && excluded.has(key)) continue
        active.set(key, { term, source: layer.source })
        disabled.delete(key)
      }
    }

    if (layer.disabled) {
      for (const raw of layer.disabled) {
        const term = assertValidAcronym(raw)
        const key = acronymKey(term)
        active.delete(key)
        disabled.set(key, term)
      }
    }
  }

  return {
    entries: [...active.values()].sort((a, b) => acronymKey(a.term).localeCompare(acronymKey(b.term), 'en')),
    disabled: [...disabled.values()].sort((a, b) => acronymKey(a).localeCompare(acronymKey(b), 'en')),
  }
}

/**
 * Resolve the standard multi-source CS & AI acronym catalogue:
 * `upstream < projected (optional) < curated < ...extraLayers`.
 */
export function resolveDefaultAcronyms(options?: DefaultAcronymOptions): ResolvedAcronymCatalogue {
  const layers: AcronymLayer[] = [
    { source: 'upstream', entries: UPSTREAM_ACRONYMS, applyExcluded: true },
  ]
  if (options?.projected?.length) {
    layers.push({ source: 'projected', entries: projectAcronyms(options.projected), applyExcluded: true })
  }
  layers.push({ source: 'curated', entries: CURATED_ACRONYMS, applyExcluded: false })
  if (options?.extraLayers?.length) {
    layers.push(...options.extraLayers)
  }
  return resolveAcronyms(layers, options)
}

export interface GlossaryRule {
  readonly from: string
  readonly to: string | null
  readonly source: string
  readonly mixed?: boolean
}

export interface GlossaryAcronymOptions {
  readonly baseEnabled: boolean
  /** Personal sources in ascending order of precedence. */
  readonly layers: readonly string[]
  readonly keyOf: (text: string) => string
  readonly cycles: ReadonlySet<string>
}

/** Project effective spellings without interpreting aliases as acronym rewrites. */
export function resolveGlossaryAcronyms(
  rules: Iterable<GlossaryRule>,
  { baseEnabled, layers, keyOf, cycles }: GlossaryAcronymOptions,
): ResolvedAcronymCatalogue {
  const projected: string[] = []
  const personal = new Map(layers.map(source => [source, { source, entries: [] as string[], disabled: [] as string[], applyExcluded: false }]))
  for (const { from, to, source, mixed } of rules) {
    const key = keyOf(from)
    const target = cycles.has(key) ? null : to?.trim()
    if (source === 'base') {
      if (baseEnabled && target) projected.push(mixed ? /^[a-z0-9]+/i.exec(target)?.[0] ?? target : target)
      continue
    }
    const layer = personal.get(source)
    if (!layer) continue
    // An explicit spaced alias owns its occurrence. Only a mute also masks the compact key.
    const spaced = /^[a-z0-9](?: [a-z0-9]){1,7}$/i.test(key)
    if (!target) {
      const muted = spaced ? key.replaceAll(' ', '') : from.trim()
      if (validateAcronym(muted)) layer.disabled.push(muted)
    } else if (!spaced && isProjectableAcronym(target)) layer.entries.push(target)
  }
  const extraLayers = [...personal.values()]
  return baseEnabled ? resolveDefaultAcronyms({ projected, extraLayers }) : resolveAcronyms(extraLayers)
}
