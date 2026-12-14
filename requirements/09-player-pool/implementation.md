# 多人测试积分奖池结算 · 实现记录

2026-11-27，[需求 v0.1](requirement.md)，#game研讨会:#56。候选 `0a31d47` 合入 `6e3b6be`。下文包含后续接入陪练和账号 GM 后的调用路径，按 `8b48cbd` 核对。

## 一轮如何结算

1. [同局服务](../../server/shared-arena.mjs)在新库默认启用奖池。旧库首次补配置时只改会话设置，已开始的轮次继续按原规则结算。有 GM 配置的库重启时沿用已保存的模式。
2. [轮次](../../prototype-playtest/round.mjs)创建时取得会话设置。[封盘](../../prototype-playtest/betting.mjs)固定回报率和规则。奖池轮带 `settlementRules = 2`，缺省时走[旧倍率](../05-settlement/requirement.md)。[竞技场页面](../../prototype-playtest/app.mjs)在下注期间读取公共 `poolView`，封盘后读取快照。
3. 服务端 `settleRound` 按账号汇总确认回执，再加入已确认的陪练投入。系统参照投入只影响队伍总投和强化。[奖池函数](../../prototype-playtest/settlement-pool.mjs)用整数乘除和取余计算每人的份额，依据[分配与退款规则](requirement.md#3-结算公式)处理余点。
4. [个人结算](../../prototype-playtest/settlement.mjs)写入本人实扣、入账、净变化和结算后余额。同局服务在同一事务保存历史与余额。陪练款项另存 `sim`，观战者无个人历史。下载包内公共奖池与本人明细见[字段对照](../10-gm-multiplayer/requirement.md#5-导出与验收)。

## 真人与陪练的分配顺序

`c683094` 的 `settleRound` 先按 `bets.rowid` 读取真人回执，以每个账号首次确认的顺序汇总，再追加 `bot_bets` 中按确认时间读取的陪练。`settlePlayerPool` 对相同余数按传入顺序分配剩余点数。两张表没有共用的行号。陪练比真人先确认且两者余数相同时，真人仍排在前面。

[GM57-06](../../testing/runs/2026-11-27-gm-multiplayer-independent.md#gm57-06-真人与陪练平分奖池)记录了这一差异。跨表时如何应用[首次确认顺序](requirement.md#3-结算公式)待确认。

## 验收与复测

- [IT24-09-01 至 05](../../testing/cases/player-pool-2026-11-27.xmind)覆盖双边、观战、退款、非整除分配和旧库续轮。[独立验收及结算复核](../../testing/runs/2026-11-27-player-pool-independent.md)保留首轮返工、合入版本和余数样例。
- [奖池函数测试](../../prototype-playtest/settlement-pool.test.mjs)核对分配与守恒。[同局服务测试](../../server/shared-arena.test.mjs)核对公共回报率、个人历史和下载。[功能知识](../../knowledge/features/05-settlement.md#同局多人奖池结算规则-2)
