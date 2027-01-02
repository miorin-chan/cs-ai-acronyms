# `@miorin/cs-ai-acronyms` 设计

本文定义 `@miorin/cs-ai-acronyms` 独立词库包的数据范围、多源汇聚规则、上游许可边界与验收标准。

## 要解决的问题

通用英文大小写校对词库（如 `case-police`）必须防范把正常英文小写词改坏，因此刻意排除了大量高频计算机与人工智能缩写——
例如独立的 `AI`、`UI`、`UX`、`IP`、`ID`、`OS`、`PC`、`DB`、`PR`、`JS`、`TS`、`IDE`、`RAM`、`SSD`、`PIN`、
`MAC`、`PNG`、`GIF`，也大幅滞后于 `LLM`、`RAG`、`ASR`、`MCP`、`MLX`、`CUDA`、`VRAM`、`GGUF`、`ONNX`、
`LoRA`、`MoE`、`NVMe` 等现代技术词。

而开源拼写检查词典（如 `@cspell/dict-software-terms`）虽然传统 CS 广度很强，却混杂了复数变体（`UUIDs`、
`RPCs`、`DTOs`、`VLANs`）、日期格式占位（`DDMMYY`、`HHMM`）、普通英文高频短词（`ADD`、`GET`、`SET`、`LOG`、
`RUN`、`CAN`、`FOR` 等）与极易误撞的双字母词（`IN`、`ON`、`IS`、`AS`、`AT`、`OR`、`TO`、
`US` 等），不能直接拿来驱动高置信的缩写合并。

`@miorin/cs-ai-acronyms` 专门解决这个问题：
提供一个**轻量、零运行时依赖、面向计算机与 AI 领域的纯净缩写词库** 及**纯函数多源合并器**，
供 `@miorin/text-morphisms` 的单字母缩写合并算子及其他文本工具复用，同时绝不反向污染常规英文大小写校对词库。

## 数据范围与分层来源

本包严格收录**纯字母数字且符合单字符逐念习惯**的公共行业缩写，维护三块纯数据资产与一个纯函数合并入口：

### 1. 自维护 CS / AI 策展表（`curated`）

人工审定的高共识计算机、网络、系统硬件、软件工程与 AI / LLM / Agent 缩写，覆盖三类拼写形态：

- **纯大写缩写（2–6 字母）**：补充开源底盘缺失或被大小写词库回避的高频词，例如 `API`、`CLI`、`CPU`、`GPU`、
  `SDK`、`SSH`、`URL`、`URI`、`DNS`、`LLM`、`RAG`、`ASR`、`STT`、`TTS`、`MCP`、`MLX`、`GPT`、`GLM`、`VLM`、
  `NLU`、`NLP`、`OCR`、`CUDA`、`VRAM`、`GGUF`、`ONNX`、`RLHF`、`SFT`、`TPU`、`NPU`、`JSX`、`TSX`、`AI`、
  `UI`、`UX`、`IP`、`ID`、`OS`、`PC`、`DB`、`PR`、`JS`、`TS`、`VM`、`CI`、`CD`、`IO`、`QA`、`IDE`、`RAM`、
  `SSD`、`HDD`、`PNG`、`GIF`、`BIOS`、`UEFI`、`NFC`、`OTP`、`PIN`、`LAN`、`WAN`、`HDR`、`VGA`、`MAC`。
- **混合大小写逐字母缩写**：口述时按单字符念出、标准拼写含大小写交替的行业词，例如 `IoT`、`DDoS`、`NVMe`、
  `LoRA`、`MoE`、`SaaS`、`PaaS`、`IaaS`、`AIaaS`、`MLaaS`、`iOS`、`gRPC`、`tRPC`、`vLLM`、`eSIM`、`eBPF`、`PCIe`。
- **字母 + 数字缩写**：口述时按单字符念出的纯字母数字缩写，例如 `W3C`、`S3`、`ES6`、`K8s`、`IPv4`、`IPv6`、
  `P2P`、`B2B`、`C2C`、`O2O`、`MP3`、`MP4`、`POP3`。

**收录原则（公共行业词、单字符逐念、无符号纯字母数字）**：
- 只收公开、通用的计算机与 AI 行业缩写；特定项目或个人内部代号（如 `DSH`、`oMLX`、`V2EX`）不收入公共词库，
  由消费方在用户全局或工作区层传入。
- 不收非单字符逐念或带标点标准拼写的词（如 `iPadOS`、含两位数字的 `i18n`/`l10n`，
  以及通常写作 `UTF-8`/`HTTP/2` 的形式）。

### 2. 高危排除黑名单（`excluded`）

显式列出清洗上游开源词表与宿主投影词表时必须剔除的词条（按折叠大小写规范键匹配），遵循两条排除原则：

1. **普通英文高频短词与冠词/介词/代词型双字母**（在自然英语句子中极易误撞）：`AM`、`PM`、
   `AN`、`AS`、`AT`、`BE`、`BY`、`DO`、`GO`、`HE`、`IF`、`IN`、`IS`、`IT`、`ME`、`MY`、`NO`、`OF`、`OK`、
   `ON`、`OR`、`SO`、`TO`、`UK`、`UP`、`US`、`WE`、`VS`、`ADD`、`ALL`、`AND`、`ARE`、`ART`、`BAT`、`BIT`、
   `BOX`、`BUG`、`BUS`、`CAN`、`CAT`、`DAY`、`DOT`、`END`、`FIT`、`FIX`、`FOR`、`GAS`、`GET`、`HIT`、`HUB`、
   `JOB`、`KEY`、`LAB`、`LET`、`LOG`、`LOW`、`MAN`、`MAP`、`MAX`、`MIN`、`NET`、`NEW`、`NOT`、`NOW`、`ODD`、
   `OFF`、`OLD`、`ONE`、`OUT`、`PAD`、`PAY`、`PEN`、`PER`、`POP`、`PRO`、`PUB`、`PUT`、`RAW`、`RED`、`ROW`、
   `RUN`、`SET`、`SIN`、`SUM`、`TAB`、`TAG`、`TAP`、`TAR`、`TAX`、`TIP`、`TOP`、`TRY`、`TWO`、`USE`、`WAR`、
   `WAY`、`WEB`、`WIN`、`YES`、`ZIP` 等。
2. **代码与文档中惯用小写或过泛的截断缩写**：`ADMIN`、`APP`、`BIN`、`BTN`、`CN`、`CTL`、`DEV`、`DOC`、
   `ENV`、`LEN`、`LIB`、`MOD`、`OBJ`、`OPS`、`OPT`、`OU`、`REF`、`REG`、`REP`、`REQ`、`RES`、`SEC`、`SIM`、
   `SRC`、`STD`、`STR`、`SUB`、`SYS`、`VAL`、`VAR` 等。

确实需要在特定工作区启用的词条，用户仍可在个人全局或工作区层显式登记覆写。

### 3. 清洗后的开源底盘快照（`upstream`）

通过可复现的离线同步与清洗脚本（`scripts/sync-upstream.mts`），从明确宽松许可的开源上游抽取传统 CS/网络/硬件/协议缩写，
生成静态 TypeScript 模块随包发布：

- **首批上游来源**：`@cspell/dict-software-terms`（MIT 许可，npm 正式发版），
  读取其包内的 `dict/computing-acronyms.txt`、`dict/networkingTerms.txt` 与 `dict/softwareTerms.txt.gz`。
- **确定性清洗规则**：
  - 逐字核对具体子包内的 `LICENSE` 文件与本包 `licenses/` 留档一致，绝不执行上游代码；
  - 剥离 `#` 注释与 CSpell 词表前缀标记（`!`、`~`、`+`、`*`）；
  - 只接受符合纯字母数字缩写形态（2–6 字符，排除复数后缀如 `UUIDs`/`RPCs`/`DTOs`/`BTNS`/`VLANs`、
    日期格式模板如 `DDMMYY`/`MMDDYY`/`HHMM`/`DDTHH` 与全小写普通词）的词条；
  - 剔除所有命中 `excluded` 黑名单的词条并施加数量下限护栏；
  - 随包在 `package.json#files` 中显式包含 `THIRD-PARTY-NOTICES.md` 与 `licenses/`，记录精确版本号与来源链接。

### 4. 纯函数多源汇聚入口（`resolveAcronyms`）

采用**通用有序层数组 `layers[]`** 设计，
避免把宿主特定层级写死在公共 API 中（便于接入未来 `.dsh/glossary.json` 等任意层）：

```ts
export interface AcronymLayer {
  readonly source: string
  readonly entries?: readonly string[]
  readonly disabled?: readonly string[]
  /** 是否应用 excluded 黑名单过滤；默认对 upstream / projected 开启，对 curated / global / workspace 关闭 */
  readonly applyExcluded?: boolean
}
```

- 推荐默认顺序：`upstream`（过黑名单）`< projected`（宿主词库投影，**默认过黑名单**，防止 `wanxiang` 中的
  `IT`/`Win`/`Web` 穿透）`< curated`（不过黑名单）`< global`（不过黑名单）`< workspace`（不过黑名单）。
- 同名规范键（ASCII 折叠小写）由后层覆写拼写与来源；
- 任意层在 `disabled` 中声明的键，都会**既从活跃词条中移除，又保留在返回的 `disabled` 集合中**，
  以便下游（如 `spaced-acronyms` 的 Trie）将其保留为保护掩码，防止停用 `iOS` 后退化命中 `O S → OS`；
  更高优先级的层若重新在 `entries` 中声明该词，则恢复生效并移出 `disabled`。
- 提供默认基座组装辅助 `resolveDefaultAcronyms(extraLayers?)` 与词条合法性校验 `validateAcronym`。

### 5. 词表投影

`resolveGlossaryAcronyms` 使用调用方已合并的规则、规范键函数与循环成员集合，按给定的个人层顺序生成目录。
基础层开启时，混排术语的英文前缀和普通标准写法一起接受公共筛选。
关闭时只应用个人层。分写别名由原词表核对，停用分写形式会屏蔽对应的紧凑键。
循环成员同样保留掩码。

## 不变量

1. **零运行时依赖、零 DSH 依赖**：全环境 ESM + `.d.ts`，运行期零 `node:fs` 读取，浏览器与 Node 均可直接静态导入；
   `dist/` 零 `@deepseek-ai/` 引用与 Node 环境类型泄漏。
2. **数据纯净与许可合规**：所有上游快照钉死精确版本并随包附带 `licenses/` 与 `THIRD-PARTY-NOTICES.md`；
   同步脚本核对具体子包 `LICENSE` 一致后才写入快照。
3. **不污染大小写校对**：本包明确定位于强结构信号缩写集合（服务于单字母空格合并等场景），
   消费方不得将其无条件倒入普通英文小写词的自动大写规则。
4. **用户覆盖永远优先**：高优先级层的 `entries` 可显式启用黑名单词条，高优先级层的 `disabled` 可精确屏蔽任意底层词条。

## 成功标准

| 场景 | 可观察结果 |
| --- | --- |
| 广度与现代 AI 覆盖 | 默认词表同时覆盖传统 CS 缩写（如 `API`、`HTTPS`、`QUIC`、`NVMe`、`MPLS`、`SIMD`、`POSIX`、`eBPF`、`PCIe`）与现代 AI/工程缩写（如 `LLM`、`RAG`、`ASR`、`MCP`、`MLX`、`CUDA`、`VRAM`、`GGUF`、`ONNX`、`LoRA`、`MoE`、`JSX`、`TSX`、`IPv6`、`K8s`、`IoT`），且不含 `DSH` 等私有项目代号或 `iPadOS`/`i18n` 等非单字符逐念词。 |
| 噪音与高危词隔离 | 默认词表与经 `projected` 投影后的结果中均不存在任何 `excluded` 黑名单条目（如 `IN`、`IT`、`WIN`、`WEB`、`ADD`、`GET`、`LOG`、`RUN`、`DEV`、`REF`、`ZIP`），亦不存在 `UUIDs`/`DTOs`/`DDMMYY` 等上游噪音或重复规范键。 |
| 通用多层优先级与保护掩码 | `resolveAcronyms` 按 `layers[]` 顺序正确覆写与停用：工作区层添加 `DSH` 或黑名单中的 `LOG` 均生效；工作区层停用 `iOS` 后，`iOS` 从 `entries` 移除并进入返回的 `disabled` 集合；更高层重新启用 `iOS` 后恢复生效。 |
| 可复现上游同步与合规 | `sync-upstream.mts` 核对具体子包版本与 `LICENSE` 一致后产出确定性排序的静态模块；`pnpm pack --dry-run` 包含 `THIRD-PARTY-NOTICES.md` 与 `licenses/`。 |
| 构建与隔离检查 | `pnpm run check` 全绿，产物零运行时依赖、零 `@deepseek-ai/` 引用、零 Node 环境类型泄漏。 |
