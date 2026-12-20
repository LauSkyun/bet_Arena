# 下注与封盘

## 当前行为

匿名版新建或确认重置后有 10,000 测试积分。账号版只在首次登录时发放，重登保留余额。红蓝可分别投入，封盘固定两队总投、本人实扣、阵容和回报率。

核对封盘时，先看本轮用哪种结算。两队总投都含系统参照，只有[旧倍率](../../requirements/05-settlement/requirement.md#1-回报率)用总投算百分比。[奖池轮](../../requirements/09-player-pool/requirement.md#奖池展示回报率)按真人和陪练的确认实扣计算。只增加系统投入时，队伍总投会变，奖池回报率保持原值。见[三账号对照](../../testing/runs/2026-12-15-pool-rates.md)。

- [当前需求](../../requirements/02-betting/requirement.md) · [实现记录](../../requirements/02-betting/implementation.md)
- [整合代码入口](../../prototype-playtest/betting.mjs) · [首轮用例](../../testing/cases/milestone-1.xmind) · [首轮实测](../../testing/runs/2026-11-22-milestone-1.md)
- 首轮 #game研讨会:#8，本次迭代 #game研讨会:#14。讨论串 #game研讨会:308b7ce1。

### 有余额却提示超过本轮可确认的总积分

先核对当前轮的红蓝总投。真人和陪练共用[账号版单笔投入限额](../../requirements/02-betting/requirement.md#账号版单笔投入限额)，已发生的系统投点也占额度。还剩 1 点时，投 2 点会整笔失败。只要仍有额度且尚未截止，改投 1 点就能重新提交。原样重试旧请求会读到原来的拒绝记录。

[余额、流水与封盘对照](../../testing/runs/2026-12-19-bet-limit.md) · [陪练确认笔数](08-shared-arena.md#陪练人数和流水笔数对不上)

## 迭代历史

- 2026-11-22 · `cab3d236` 把模块 01 的固定单次投入改成多档同队加注、系统参照、门槛与封盘快照。03 接入真实阵营强化，04 从快照起战斗，05 从快照实扣落账。

- 2026-11-23 · `d5a06eb1` 从首笔锁队、单轮上限 40 改为双边投入和余额校验，保留请求幂等。

- 2026-11-24 · #game研讨会:#35 独立候选 82d3ec8，默认每队累计 100 点触发强化，系统参照计入队伍总投。门槛可改，下一轮生效。v12 快照按 10 点打完当前轮，隔离入口各有存档。 [独立复核](../../testing/runs/2026-11-24-bet-threshold-independent.md)

## 复测关注

匿名试玩刷新时只查询原记录，见 M1-02-01 至 M1-02-04。账号版在原标签恢复时可能重发同一笔请求。先看服务是否已有这笔记录，再查首次处理时间、本人实扣和封盘阵容，见[断线后的核对方法](08-shared-arena.md#断线后怎么查这笔投入)。

本轮复测 IT2-01 至 IT2-04，见[体验反馈用例](../../testing/cases/milestone-1-iteration-2026-11-23.xmind)和[独立复核](../../testing/runs/2026-11-23-milestone-1-feedback.md)。

## V2.1 系统参照与门槛

默认 100 点，红第 4 秒、蓝第 8 秒，各按本轮锁定门槛。改设置从下一轮起生效，恰到截止的系统投入不发生；旧轮可继续以原 10 点计划结清。

[适用需求](../../requirements/02-betting/requirement.md) · [独立复核](../../testing/runs/2026-11-25-reference-threshold-independent.md) · [相关用例](../../testing/README.md#v21-地面版)
