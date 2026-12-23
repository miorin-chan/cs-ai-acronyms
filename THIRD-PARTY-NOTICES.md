# Third-Party Notices

- The cleaned upstream snapshot in `src/upstream-data.ts` extracts technical acronym entries
  from [`@cspell/dict-software-terms` v5.4.16](https://www.npmjs.com/package/@cspell/dict-software-terms/v/5.4.16)
  (`dict/computing-acronyms.txt`, `dict/networkingTerms.txt`, and `dict/softwareTerms.txt.gz`),
  part of [`streetsidesoftware/cspell-dicts`](https://github.com/streetsidesoftware/cspell-dicts),
  Copyright (c) 2017-2025 Street Side Software, under the [MIT License](licenses/cspell-software-terms-MIT.txt).
  The sync script strips CSpell directives, plurals, date placeholders, and high-risk general words
  without executing any upstream code.
