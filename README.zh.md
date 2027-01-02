# @miorin/cs-ai-acronyms

[English](README.md) | 中文

面向计算机与 AI 领域的纯净技术缩写词库包，包含清洗后的 `@cspell/dict-software-terms` 上游静态快照、
自维护策展表、高危排除黑名单以及纯函数多源合并器。
零运行时依赖，同时适用于浏览器与 Node.js。

## 用法

```ts
import { resolveAcronyms, resolveDefaultAcronyms } from '@miorin/cs-ai-acronyms'

const catalogue = resolveDefaultAcronyms({
  projected: ['API', 'IT', 'Win', 'GitHub'],
  extraLayers: [
    { source: 'global', entries: ['DSH', 'ACP'] },
    { source: 'workspace', entries: ['LOG'], disabled: ['iOS'] },
  ],
})

// catalogue.entries：按规范键排序的 { term, source }[]
// catalogue.disabled：['iOS']，供下游匹配器保留保护掩码
```

需要完全自定义层级顺序与过滤策略时，可直接调用 `resolveAcronyms(layers)`：

```ts
const custom = resolveAcronyms([
  { source: 'projected', entries: ['IT', 'CLI'], applyExcluded: true },
  { source: 'workspace', entries: ['DSH'], disabled: ['CLI'] },
])
```

已有生效词表时，使用 `resolveGlossaryAcronyms(rules, { baseEnabled, layers, keyOf, cycles })`。
传入基础库开关、按优先级从低到高排列的个人来源名、规范键函数和循环键集合。
显式分写别名留给词表核对，停用分写形式会屏蔽对应的紧凑缩写。

## 刷新上游快照

`src/upstream-data.ts` 中的离线快照由 `@cspell/dict-software-terms`（MIT）经清洗脚本生成。
如需核对上游新版本与 `LICENSE` 并重新生成快照：

```sh
pnpm run sync:upstream
```

数据范围、排除原则与不变量见 [DESIGN.md](DESIGN.md)，上游许可声明见 [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)。
