# GM 多人下注模拟 · 实现记录

| 项 | 内容 |
| --- | --- |
| 首版 | 2026-11-27，`24682b3` 合入 `eaf1d64` |
| 需求 | [现行需求 v0.3](requirement.md) · [首版验收与下载复核](../../testing/runs/2026-11-27-gm-multiplayer-independent.md) |
| 基线 | develop `6e3b6be`（含奖池规则 2） |
| 候选分支 | `feat/57-gm-multiplayer` |

## 代码落点

- `server/gm-bots.mjs`：纯逻辑。配置校验、种子确定性计划 `botPlan`。
- [同局服务](../../server/shared-arena.mjs)的 `extraEvents` 只取该轮冻结的 `round.gmConfig`。升级途中当前轮无配置则按原状跑完。`observeExtra` 在事件确认时将回执写入 SQLite 的 `bot_bets`，结算时将陪练入账写入该轮 `sim`。
- `prototype-playtest/betting.mjs`：`advanceBetting` 把系统参照事件与该轮额外事件（陪练）合并成按计划时点排序的单一事件流，交错 invest，强化等级归属在连续推进与补跑下一致；陪练事件同走公共总投闸门。
- `prototype-playtest/round.mjs`：`advance` 每轮从 `observe.extraEvents` 取该轮计划交给 `advanceBetting`，逐轮交错处理再封盘。
- `prototype-playtest/round-archive.mjs`：`betDataReport` 透传 `sim` 模拟账本。
- 首版使用 `X-GM-Key`。接入[账号 GM 面板](../11-gm-panel/implementation.md)后，`/api/gm/config` 由 `gmPanel` 与 `configureAs` 按当前登录账号判权。

## 配置生效与版本

- `gmConfig` 存会话级，当前轮冻结在 `round.gmConfig`，下一新建轮才用新值；`settlementMode=2` 映射 `settlementRules=2`，`=1` 映射缺省（旧倍率）。
- 旧库升级：仅当库无 `gmConfig` 时补默认配置并启用规则 2；已有 `gmConfig` 的库尊重 GM 设定，重启不翻转结算模式。

## 结算口径

- 奖池档（规则 2）：真人与陪练实扣共同成池，按 `settlePlayerPool` 分配；陪练入账写 `sim`。当真人与陪练的分成余数相同时，当前实现先给真人补点，见[分配顺序及待确认项](../09-player-pool/implementation.md#真人与陪练的分配顺序)。
- 旧倍率档：按封盘冻结倍率 `winningCredit(amount, rates[side])` 核陪练入账，平局/作废退本金，负方为 0。
- 真人余额/历史只按真人账号结算；陪练不建账号、不扣真人余额、不落真人历史。

## 持久化与恢复

- 计划由种子＋轮号＋**该轮冻结配置**确定性重算；回执按 `(round, request_id)` 唯一键落库。升级途中当前轮无轮内配置时不生成陪练，新配置只供下一轮。
- `advanceBetting` 对 catch-up 中每一轮都把参照与陪练事件按时点交错处理，到点才落库回执；封盘后不再补单。
- 停机跨封盘：重启后按同一计划重算、唯一键跳过已下单时点；连续运行与跳转恢复的逐笔 effects 归属、封盘快照与账本一致（固定种子 42 对照）。

## 导出

`archiveEntries` 合并本人请求、系统参照和不带个人回执的陪练事件。`personalRound` 按本人回执汇总 `stakes`，保留公共总投和回报率。[战局快照](../../prototype-playtest/battle-data.mjs)按此生成，结算后再把本人的结算记录放入 `battle_log.settlement`。观战者在当轮读取的个人金额为 0。[字段对照](requirement.md#5-导出与验收) · [奖池入账与归档](../09-player-pool/implementation.md)

## 自测与边界

- 130 项 Node 测试通过（GM 权限、确定性、账本隔离、重启跨封盘、旧倍率陪练入账与退款、跨轮追赶、去回执、公共总投闸门、升级途中当前轮不提前下注、逐笔 effects 连续/补跑一致）。
- 边界：人数 1–5、金额下限≤上限、金额正整数、公共总投不超 `maxReferenceThreshold`、封盘后禁补单、重复请求唯一键去重。
- 首版 HTTP 自测使用密钥。现行白名单与登录路径见[账号面板复验](../../testing/runs/2026-11-27-account-gm-independent.md)。
