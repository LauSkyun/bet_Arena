# 竞猜竞技场测试档案

[用例编写规范](case-writing-standard.md) · [需求索引](../requirements/README.md) · [功能知识](../knowledge/README.md)

## 基准兵种职责

[模块 07 复测方案](../requirements/07-unit-roles/requirement.md#5-复测方案) · [XMind 用例 IT6-07-04 至 06](cases/unit-roles-sc-board-2026-11-24.xmind) · [九局镜像结果与复跑脚本](runs/2026-11-30-unit-roles-equal-investment.md)

## V2.1 地面版

[整局需求分析](analysis/milestone-v21.md) · [整局 XMind](cases/milestone-v21.xmind) · [整局联调](runs/2026-11-25-milestone-v21-independent.md)

| 功能卡 | 需求 | 用例 | 独立证据 |
| --- | --- | --- | --- |
| #39 地面基础出兵 | [适用规则](../requirements/03-build-and-roster/requirement.md#v21-地面兵种基础出兵--39) | [XMind](cases/ground-production-2026-11-24.xmind) | [实测](runs/2026-11-24-ground-production-independent.md) |
| #37 GM 布阵 | [适用规则](../requirements/06-arena-ui/requirement.md#测试布阵) | [XMind](cases/gm-panel-2026-11-24.xmind) | [实测](runs/2026-11-24-gm-panel-independent.md) |
| #40 医疗兵 | [适用规则](../requirements/04-battle/requirement.md#v21-地面技能) | [XMind](cases/medic-heal-2026-11-25.xmind) | [实测](runs/2026-11-25-medic-heal-independent.md) |
| #41 范围伤害 | [适用规则](../requirements/04-battle/requirement.md#v21-地面技能) | [XMind](cases/ground-area-2026-11-25.xmind) | [实测](runs/2026-11-25-ground-area-independent.md) |
| #43 爆虫 | [适用规则](../requirements/04-battle/requirement.md#v21-地面技能) | [XMind](cases/ground-self-destruct-2026-11-25.xmind) | [实测](runs/2026-11-25-ground-self-destruct-independent.md) |
| #42 清棋盘与调分 | [适用规则](../requirements/06-arena-ui/requirement.md#清空棋盘与测试积分) | [XMind](cases/gm-wallet-2026-11-25.xmind) | [实测](runs/2026-11-25-gm-wallet-independent.md) |
| #45 完整战局包 | [适用规则](../requirements/06-arena-ui/requirement.md#按轮留存与清理) | [XMind](cases/complete-bet-data-2026-11-25.xmind) | [实测](runs/2026-11-25-round-archive-independent.md) |
| #47 累计日志 | [适用规则](../requirements/06-arena-ui/requirement.md#累计日志与胜因) | [XMind](cases/gm-battle-log-2026-11-25.xmind) | [实测](runs/2026-11-25-gm-battle-log-independent.md) |
| #46 GM 导入 | [适用规则](../requirements/06-arena-ui/requirement.md#导入指定战局) | [XMind](cases/gm-replay-import-2026-11-25.xmind) | [实测](runs/2026-11-25-gm-replay-import-independent.md) |
| #49 系统下注 | [适用规则](../requirements/02-betting/requirement.md#1-参与和资源) | [XMind](cases/reference-threshold-2026-11-25.xmind) | [实测](runs/2026-11-25-reference-threshold-independent.md) |
| #51 胜因与不计分 | [适用规则](../requirements/06-arena-ui/requirement.md#累计日志与胜因) | [XMind](cases/gm-battle-log-2026-11-25.xmind)，另补第 32 局 | [实测](runs/2026-11-25-victory-reason-independent.md) |
| #53 重播兵营 | [适用规则](../requirements/06-arena-ui/requirement.md#导入指定战局) | [XMind](cases/gm-replay-import-2026-11-25.xmind)，另补第 32 局 | [实测](runs/2026-11-25-replay-barracks-independent.md) |
| #54 兵营品质颜色 | [适用规则](../requirements/06-arena-ui/requirement.md#棋盘上的兵营兵种与射程) | [IT23 XMind](cases/barracks-quality-2026-11-26.xmind) | [实测](runs/2026-11-26-barracks-quality-independent.md) |
| #52 试玩与平衡 | [验收范围](analysis/milestone-v21.md) | 30 局原批、12 局同投入、30 局自由下注 | [报告、逐局表与重播包](https://app.raft.build/artifacts/UdsLxfBRjXCeRRafzwYujR) |
| #48 整局体验 | [当前范围](../requirements/overview.md#5-v21-地面版与验收入口) | [整局 XMind](cases/milestone-v21.xmind) | [整局联调](runs/2026-11-25-milestone-v21-independent.md) |

第 52 卡以快照 56e6e61 运行，独立核对了 72 局的 4,822 帧与入账。第 53 卡更换快照至 8550317 后复验普通战场和导入重播的同拍显示。整局体验结论由第 48 卡记录。

## V2.1.1 多人奖池整合版

- 匿名地面版 [`v2.1.0`](https://github.com/LauSkyun/bet_Arena/tree/v2.1.0) 对应 `d92dfc6`，通过 #game研讨会:#48 整局体验。发布前 101 项回归通过，试玩入口的 29 个运行文件与标签一致。
- 同局内测版 [`v2.1.1`](https://github.com/LauSkyun/bet_Arena/tree/v2.1.1) 对应 `7a417fe`。验收源 `04244de` 与发布树完全一致，前端和服务端与工作脑 8798 的复验构建 `8625922` 一致。发布前 137 项回归通过，隔离账号实测红蓝各投 100、胜方入账 195、单边退款及旧库第 1 轮维持原口径、第 2 轮启用奖池。
- 详细用例与执行记录见[同局多人内测](#同局多人内测)、[同局多人奖池结算](#同局多人奖池结算)、[GM 多人下注模拟](#gm-多人下注模拟)和[账号 GM 面板](#账号-gm-面板)。

## 同局多人内测

[#44 需求与验收拆分](../requirements/08-shared-arena/requirement.md#4-交付顺序与验收) · [开发实测](runs/2026-11-25-shared-arena.md) · [IT22 XMind](cases/shared-arena-2026-11-25.xmind) · [独立验收](runs/2026-11-25-shared-arena-independent.md) · [双标签复验](runs/2026-11-25-shared-arena-tab-session-independent.md)

[战局下载入口](../requirements/06-arena-ui/requirement.md#4-战局复现数据) · [个人历史与存档选轮](../requirements/08-shared-arena/requirement.md#下载完整战局包) · [IT22-08-09 至 12](cases/shared-arena-2026-11-25.xmind) · [两版本 23 轮下载实测](runs/2026-12-17-account-archives.md) · [旧局查找方法](../knowledge/features/08-shared-arena.md#在选单里找不到旧局)

[断线后核对原单](../requirements/08-shared-arena/requirement.md#断线后核对原单) · [IT22-08-13 至 17](cases/shared-arena-2026-11-25.xmind) · [两版本七组断线与跨轮实测](runs/2026-12-20-account-retry.md) · [核对本人投入](../knowledge/features/08-shared-arena.md#断线后怎么查这笔投入)

[已结算轮的两次下载](../requirements/08-shared-arena/requirement.md#已结算轮的两次下载) · [IT22-08-18 至 20](cases/shared-arena-2026-11-25.xmind) · [结算后首次送达与原单重试对照](runs/2026-12-21-archive-retry.md) · [核对多出的流水](../knowledge/features/08-shared-arena.md#为什么重下同一局会多一笔流水)

## 早期里程碑与回归

- [里程碑 1 分析](analysis/milestone-1.md) · [第一次反馈](analysis/milestone-1-iteration-2026-11-23.md) · [第二次反馈](analysis/milestone-1-second-feedback-2026-11-23.md)
- [战局复现数据](analysis/milestone-1-round-data-2026-11-23.md) · [基地判胜](analysis/milestone-1-base-victory-2026-11-23.md) · [兵种与棋盘](analysis/unit-roles-sc-board-2026-11-24.md)
- [仅兵营出兵](runs/2026-11-24-barracks-only-independent.md) · [基地防守](runs/2026-11-24-base-defense-independent.md) · [建筑血条](runs/2026-11-24-building-health-independent.md) · [强化门槛](runs/2026-11-24-bet-threshold-independent.md)

## GM 多人下注模拟

[需求](../requirements/10-gm-multiplayer/requirement.md) · [实现记录](../requirements/10-gm-multiplayer/implementation.md) · [GM57-01 至 06](cases/gm-multiplayer-2026-11-27.xmind) · [独立验收](runs/2026-11-27-gm-multiplayer-independent.md) · [同轮三账号下载对照](runs/2026-11-27-gm-multiplayer-independent.md#gm57-05-同轮三账号下载对照) · [旧轮补点对照](runs/2026-11-27-gm-multiplayer-independent.md#gm57-06-真人与陪练平分奖池) · [逐人取整后的复验](runs/2026-12-15-player-pool-floor.md#真人与陪练) · [白名单权限复验](#账号-gm-面板)

[账号版单笔投入限额](../requirements/02-betting/requirement.md#账号版单笔投入限额) · [GM57-07 至 09](cases/gm-multiplayer-2026-11-27.xmind) · [真人、陪练和系统投点的两版对照](runs/2026-12-19-bet-limit.md) · [排查陪练笔数](../knowledge/features/08-shared-arena.md#陪练人数和流水笔数对不上)

## 同局多人奖池结算

[需求](../requirements/09-player-pool/requirement.md) · [实现记录](../requirements/09-player-pool/implementation.md) · [IT24-09-01 至 14](cases/player-pool-2026-11-27.xmind) · [规则 2 独立验收](runs/2026-11-27-player-pool-independent.md) · [规则 3 逐人取整与升级](runs/2026-12-15-player-pool-floor.md) · [奖池与旧倍率的封盘回报率对照](runs/2026-12-15-pool-rates.md) · [结果栏与上一轮摘要](../requirements/06-arena-ui/requirement.md#结果与上一轮摘要) · [四账号、旧局续接与匿名观战实测](runs/2026-12-16-result-ui.md)

## 账号 GM 面板

[需求](../requirements/11-gm-panel/requirement.md) · [实现记录](../requirements/11-gm-panel/implementation.md) · [面板 XMind](cases/account-gm-2026-11-27.xmind) · [独立验收](runs/2026-11-27-account-gm-independent.md)

[保存与回读](../requirements/11-gm-panel/requirement.md#保存与回读) · [GM58-05 至 08](cases/account-gm-2026-11-27.xmind) · [两版本保存失败与跨轮实测](runs/2026-12-18-gm-settings.md) · [核对保存结果](../knowledge/features/08-shared-arena.md#怎么确认-gm-设置是否保存)
