# AGENTS.local

Project rules for `@miorin/cs-ai-acronyms` supplement [AGENTS.md](AGENTS.md).

- [DESIGN.md](DESIGN.md) owns data scope, source layering, license hygiene and observable behavior in Chinese.
- [README.md](README.md) and [README.zh.md](README.zh.md) cover installation and usage in English and Chinese.
- Keep `src/` free of runtime dependencies, DOM types, Node ambient types and `@deepseek-ai/*` references.
  Upstream snapshots are generated offline into static TypeScript modules so both browser
  and Node consumers import them without filesystem reads.
- Never execute upstream code. Any upstream refresh must verify exact release versions and license texts,
  and keep `licenses/` and `THIRD-PARTY-NOTICES.md` synchronized.
- Keep project-specific private acronyms (such as `DSH`) out of the public catalogue;
  callers supply them through user global or workspace layers in `resolveAcronyms`.
- Use Node.js 22.18 or newer and run `npm run check` and `npm pack --dry-run` before reporting complete.
  In the shared workspace, format edited Markdown with `PYTHONPATH=../../tools/reflow/src python3 -m reflow md <path>`.
  Keep `AGENTS.md` identical to the workspace shared template.
