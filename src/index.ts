export { CURATED_ACRONYMS, CURATED_ALPHANUMERIC, CURATED_MIXED_CASE, CURATED_UPPERCASE } from './curated.js'
export { EXCLUDED_ACRONYM_KEYS, EXCLUDED_ACRONYMS, EXCLUDED_CODE_TRUNCATIONS, EXCLUDED_COMMON_WORDS } from './excluded.js'
export {
  AcronymValidationError,
  acronymKey,
  assertValidAcronym,
  isProjectableAcronym,
  projectAcronyms,
  resolveAcronyms,
  resolveDefaultAcronyms,
  resolveGlossaryAcronyms,
  validateAcronym,
  type AcronymEntry,
  type AcronymLayer,
  type DefaultAcronymOptions,
  type GlossaryAcronymOptions,
  type GlossaryRule,
  type ResolveAcronymsOptions,
  type ResolvedAcronymCatalogue,
} from './resolve.js'
export { UPSTREAM_ACRONYMS, UPSTREAM_META, type UpstreamSnapshotMeta } from './upstream-data.js'
