# 封盘回报率与个人入账对照

红方只有甲押 101 点，蓝方只有乙押 39 点。红胜时，奖池显示红方 **137%**，甲入账 **139 点**。同样的下注换到旧倍率轮，红方锁定 **132%**，甲入账 **133 点**。两种模式均符合各自规则。

2026-12-15 · [下注与封盘](../../requirements/02-betting/requirement.md#3-封盘) · [旧倍率](../../requirements/05-settlement/requirement.md#1-回报率) · [奖池展示回报率](../../requirements/09-player-pool/requirement.md#奖池展示回报率) · [奖池 XMind](../cases/player-pool-2026-11-27.xmind) · [结算知识](../../knowledge/features/05-settlement.md#同局多人奖池结算规则-3)

## IT24-09-09 同一组下注对照两种模式

用 [develop 的 e66c016](https://github.com/LauSkyun/bet_Arena/commit/e66c01656d0d968f5eff26025bcd4d351d2aea48) 和 [v2.1.1](https://github.com/LauSkyun/bet_Arena/tree/v2.1.1) 各跑两组。每组通过 `openArena` 创建独立的内存 SQLite，使用 `createArenaServer` 在本机随机端口提供页面。Node.js 24.24.0、Edge 158、390 × 844 视口。服务使用受控时钟，未操作 8798 试玩账号库。

1. 设种子 3，下注 10 秒，战斗上限 40 秒。三个标签分别登录甲、乙和观战者。首轮无人下注，甲从 GM 面板选择下一轮用奖池或旧倍率，关闭陪练。
2. 第 2 轮开盘后 100 毫秒甲押红 101，200 毫秒乙押蓝 39。系统在第 4 秒投红 100、第 8 秒投蓝 100。三个页面逐次读到下表数值，表中每一格都按红、蓝顺序排列。
3. 开盘后 10,001 毫秒核对封盘快照，刷新观战页。推进至红胜结算，刷新甲的结果页。续轮后检查余额和个人历史，从历史页下载第 2 轮的战局包。

| 时点 | 两队总投 | 奖池回报率 | 旧倍率 |
| --- | --- | --- | --- |
| 甲确认后 | 101、0 | 两队均为「待成池／退款」 | 110%、— |
| 乙确认后 | 101、39 | 137%、346% | 124%、323% |
| 系统投红后 | 201、39 | 137%、346% | 110%、502% |
| 系统投蓝后 | 201、139 | 137%、346% | 132%、191% |
| 封盘及刷新后 | 201、139 | 137%、346% | 132%、191% |

**奖池轮。** 败方池 39 点，先向下取整扣 1 点抽成，余 38 点全归甲。红方显示 `floor(139 × 100 / 101) = 137%`。按显示值倒推 `floor(101 × 137 / 100)` 只得到 138 点，少算 1 点。甲实际入账 139，余额 10,038。规则 3 另列未发余点 0，规则 2 的旧包没有该字段。

**旧倍率轮。** 系统参照计入总投，封盘红方倍率为 `floor((340 × 70 + 2800) / 201) = 132%`。甲按锁定倍率入账 `floor(101 × 132 / 100) = 133`，余额 10,032。

四组中，乙均入账 0、余额 9,961，观战者余额 10,000、无个人历史。甲刷新结果页后没有重复入账。甲乙共 8 份历史下载的 `battle_data.round.rates` 和 `battle_log.settlement.rates` 与封盘一致，入账和余额与页面及历史一致。本例只有一名赢家，多人分配的版本差异见[逐人取整复验](2026-12-15-player-pool-floor.md)。

## IT24-09-10 抽成边界与百分比取整

红方实扣 200，蓝方实扣分别为 19、20。若红胜，抽成分别为 0、1，可分额都是 19。红方均显示 **109%**，蓝方分别显示 1100%、1050%。奖池没有旧倍率的 110% 下限。

以下是函数级复核。在两个版本根目录分别以 Node.js 24 运行，每个版本的四组输入及换色对照共 8 项断言均通过。此处 `player` 表示各队公共实扣，`total` 还包含各 100 点系统参照。

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { poolRatesFor } from './prototype-playtest/settlement-pool.mjs';

for (const [a, b, x, y] of [
  [200, 0, null, null],
  [200, 19, 109, 1100],
  [200, 20, 109, 1050],
  [101, 39, 137, 346],
]) {
  const red = { player: a, total: a + 100 };
  const blue = { player: b, total: b + 100 };
  assert.deepEqual(poolRatesFor({ red, blue }), { red: x, blue: y });
  assert.deepEqual(poolRatesFor({ red: blue, blue: red }), { red: y, blue: x });
}
console.log('8 checks passed');
JS
```
