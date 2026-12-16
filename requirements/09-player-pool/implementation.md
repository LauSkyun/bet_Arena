# 多人测试积分奖池结算 · 实现记录

2026-12-15，[需求 v0.2](requirement.md)（`72f5e92`），#game研讨会:#59。分支 `feat/59-pool-floor` 基于 `origin/develop` 的 `b0dca0f`。首版 v0.1 见 #game研讨会:#56，候选 `0a31d47` 合入 `6e3b6be`。

## 一轮如何结算

1. [同局服务](../../server/shared-arena.mjs)把 GM 档位与轮次版本分开。新库默认开规则 3。已有库启动及两种配置入口保存时，`nextRoundConfig` 只设置会话级下一轮版本，保留已有 GM 选择和当前轮次。旧倍率仍缺省，旧奖池仍为规则 2。
2. [新轮](../../prototype-playtest/round.mjs)取会话设置，[封盘](../../prototype-playtest/betting.mjs)冻结当轮规则和公共回报率。[竞技场](../../prototype-playtest/app.mjs)和[战局包](../../prototype-playtest/battle-data.mjs)兼容两个奖池版本。结算页分别显示抽成、可分额和规则 3 的未发余点。
3. `settleRound` 按真人 UID 汇总已确认的红蓝投入，逐一加入有回执的陪练。系统参照只影响队伍总投和强化。[奖池函数](../../prototype-playtest/settlement-pool.mjs)按封盘版本以 BigInt 计算[各人分成](requirement.md#3-结算公式)，新轮的公共差额写入 `pool.undistributed`，退款记 0。
4. 规则 3 以逐人计算的公共金额替换轮次推进时的合计试算，观战者的个人字段为 0。[个人结算](../../prototype-playtest/settlement.mjs)与陪练账本 `sim` 读取同一份分账结果。服务在同一事务内写历史、余额和整轮存档。[下载](../10-gm-multiplayer/requirement.md#5-导出与验收)复用当轮结果，观战者不留个人历史。

## 回报率从哪里取

`personalRound` 用原始的公共实扣调用 [`poolRatesFor`](../../prototype-playtest/settlement-pool.mjs)，将结果放入 `poolView`。页面和战局包在封盘前读取该值，封盘后读取 `snapshot.rates`。旧倍率轮用 [`returnsFor`](../../prototype-playtest/returns.mjs) 读取两队总投。[展示公式](requirement.md#奖池展示回报率)和[同组下注对照](../../testing/runs/2026-12-15-pool-rates.md)可用于复核这两条路径。

## 真人与陪练的分配顺序

`c683094` 的 `settleRound` 先按 `bets.rowid` 读取真人回执，以每个账号首次确认的顺序汇总，再追加 `bot_bets` 中按确认时间读取的陪练。`settlePlayerPool` 对相同余数按传入顺序分配剩余点数。两张表没有共用的行号。陪练比真人先确认且两者余数相同时，真人仍排在前面。

[GM57-06](../../testing/runs/2026-11-27-gm-multiplayer-independent.md#gm57-06-真人与陪练平分奖池)记录了这一差异。按 kaikai 的决定（msg=41a56b59），仅旧轮沿用这一行为。规则 3 取消补点，不比较两张表的顺序。

## 开发自测

- Node 24.22.1 在项目根运行 `node --test prototype-playtest/*.test.mjs server/*.test.mjs`，141 项通过。[服务回归](../../server/gm-multiplayer.test.mjs)含红蓝胜方互换、拆单重试、陪练先押、截止拒单、旧轮跨轮恢复及三账号核账。
- 用 `b0dca0f` 的服务建立独立 SQLite，种子 6，第 2 轮真人和陪练各押红 100、另一人押蓝 100。分别在开盘、封盘、已落账、已续轮后用本分支重开。原轮真人 148、陪练 147，旧历史及下载不补新字段，下一新建奖池轮为规则 3。
- 通过 `createArenaServer` 启动隔离实例，用 Chromium 158 三个标签登录，种子 42、第 2 轮红 81 蓝 93 加三名各押 100 的陪练。三页及三份下载均为抽成 9、可分 172、未发 2。蓝方真人历史入账 147，净增 54，余额 10054。两名蓝方陪练各得 158，另一名得 0。实扣 474 = 入账 463 + 抽成 9 + 未发 2。
- 未更改现有试玩服务或账号库。[独立验收与旧库对照](../../testing/runs/2026-12-15-player-pool-floor.md)见 #game研讨会:#59。

## 验收与复测

- [IT24-09-01 至 14](../../testing/cases/player-pool-2026-11-27.xmind)覆盖双边、观战、退款、非整除分配、拆单合并、旧库续轮、回报率和[个人结果展示](../../testing/runs/2026-12-16-result-ui.md)。[独立验收及结算复核](../../testing/runs/2026-11-27-player-pool-independent.md)保留首轮返工、合入版本和余数样例。
- [奖池函数测试](../../prototype-playtest/settlement-pool.test.mjs)核对分配与守恒。[同局服务测试](../../server/shared-arena.test.mjs)核对公共回报率、个人历史和下载。[功能知识](../../knowledge/features/05-settlement.md#同局多人奖池结算规则-3)
