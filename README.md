# @miorin/cs-ai-acronyms

English | [中文](README.zh.md)

Curated CS and AI technical acronym catalogue with a cleaned `@cspell/dict-software-terms` upstream snapshot,
an explicit high-risk exclusion list, and a pure multi-source merger.
Ships ES modules and TypeScript declarations with zero runtime dependencies.

## Usage

```ts
import { resolveAcronyms, resolveDefaultAcronyms } from '@miorin/cs-ai-acronyms'

const catalogue = resolveDefaultAcronyms({
  projected: ['API', 'IT', 'Win', 'GitHub'],
  extraLayers: [
    { source: 'global', entries: ['DSH', 'ACP'] },
    { source: 'workspace', entries: ['LOG'], disabled: ['iOS'] },
  ],
})

// catalogue.entries: sorted { term, source }[]
// catalogue.disabled: ['iOS'] — retained so downstream matchers keep protective masks
```

Use `resolveAcronyms(layers)` directly when you want full control over layer order
and per-layer `applyExcluded` filtering:

```ts
const custom = resolveAcronyms([
  { source: 'projected', entries: ['IT', 'CLI'], applyExcluded: true },
  { source: 'workspace', entries: ['DSH'], disabled: ['CLI'] },
])
```

Use `resolveGlossaryAcronyms(rules, { baseEnabled, layers, keyOf, cycles })` for effective glossary rules.
Supply the ordered personal source names, the glossary key function and the set of cyclic keys.
Spaced aliases remain explicit rules.
Muting a spaced spelling masks its compact acronym.

## Updating the upstream snapshot

The offline snapshot in `src/upstream-data.ts` is generated from `@cspell/dict-software-terms` (MIT).
To refresh and re-verify the upstream release and `LICENSE` file:

```sh
pnpm run sync:upstream
```

See [DESIGN.md](DESIGN.md) for data scope, exclusion principles, and invariants,
and [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) for upstream attributions.
