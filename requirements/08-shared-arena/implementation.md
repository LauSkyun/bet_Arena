# 同局多人、试玩账号与历史 · 实现记录

| 项 | 内容 |
| --- | --- |
| 对应需求 | [08-shared-arena v0.6](requirement.md) |
| 实现范围 | HTTP 试玩服务、SQLite、普通竞技场账号入口、个人历史和 GM 文件导入 |
| 分支 | `feat/44-shared-arena`，开发自测见运行记录 |
| 日期 | 2026-11-25 首版，2026-12-17 补验两处下载入口，2026-12-20 补验断线恢复，2026-12-21 补验结算后的拒绝流水 |

## 可运行入口

工作脑已有实例的登录地址见[同局多人内测](../../README.md#同局多人内测)。自行部署时，在项目根目录用 Node 24 LTS 执行下列命令，再从同一台电脑打开 [http://localhost:8780/](http://localhost:8780/)。

```sh
node server/http.mjs
```

默认监听 `127.0.0.1:8780`，数据库为 `data/shared-arena.sqlite`。`ARENA_HOST`、`ARENA_PORT`、`ARENA_DB` 可覆盖地址、端口和文件。新数据库的默认轮次是下注 60 秒、战斗 40 秒。首次建库可用 `ARENA_BET_SECONDS` 和 `ARENA_BATTLE_SECONDS` 设置独立测试环境的时长。重启沿用 SQLite 已保存的轮次、配置、账号和余额。

## 实现与验收

- `server/shared-arena.mjs` 使用 SQLite 写事务协调当前轮次、账号扣点、请求回执以及结算。结算时保存封盘阵容和公共帧，导出时填入当前账号的投入和结算。11 月 25 日首版账号轮次与匿名试玩共用旧倍率结算。接入奖池时使用规则 2。#59 后新建奖池轮使用规则 3，已开轮次按[原版本](../09-player-pool/implementation.md#一轮如何结算)入账。匿名 V2.1 沿用旧倍率，两种入口共用地面战斗规则。
- `server/http.mjs` 提供账号、状态、下注、历史和战局包接口。服务端签发 30 天有效的会话，页面登录后将会话保存在当前标签的 `sessionStorage`，由该标签的请求携带。退出撤销当前会话。`/arena/` 与匿名页共用棋盘和下注界面，从服务端更新。`/history/` 每页显示最多 20 条已结算的个人记录。
- 11 月 25 日完成公共轮次、个人历史及同浏览器双标签的独立验收，11 月 27 日 kaikai 在 #game研讨会:#44 确认双标签体验通过。[开发自测](../../testing/runs/2026-11-25-shared-arena.md) · [IT22-08-01 至 07 独立验收](../../testing/runs/2026-11-25-shared-arena-independent.md) · [IT22-08-08 双标签复验](../../testing/runs/2026-11-25-shared-arena-tab-session-independent.md)

历史与下载使用当前标签的会话。页面恢复可见时重新查询该会话。待确认下注仅会在本页账号匹配时重试。升级后原登录页须重新输入原用户名，原 SQLite 的 UID、余额、下注、结算与档案可直接续用。[独立登录开发复测](../../testing/runs/2026-11-25-shared-arena.md#同浏览器标签独立登录复测)

下注记录在 SQLite 原有 `bets.data` 中附加首次请求时点。导出保留确认和拒绝，按 UID 读取。旧回执可恢复确认时间，缺失的拒绝时点和系统强化保留为空并标记流水不完整。[归档复测](../../testing/runs/2026-11-25-shared-arena.md#本人拒绝记录复测)

## 待确认下注如何恢复

[竞技场页面](../../prototype-playtest/app.mjs)在提交前把请求保留在本标签的 `sessionStorage`。恢复时先同步当前账号和轮次。账号相符才把原请求交给[账号客户端](../../prototype-playtest/shared-client.mjs)。这里的 `archivedBetResult` 会再次调用 `POST /api/bets`。匿名版的[本地查询](../../prototype-playtest/storage.mjs)使用只读事务。

[同局服务](../../server/shared-arena.mjs)在 `bet` 中校验账号和参数后，先按 `(uid, round, request_id)` 查 `bets`。已有相同记录时返回原回执或原错误，并带 `replayed: true`。没有记录才检查截止时间、总投与余额。导出时 `bet_log.entries` 中本人的 `elapsedMs` 取首次记录的请求时间相对原轮开盘的偏移。

回执可以来自上一轮，响应中的 `session` 则是当前轮。复核时分别看原请求的 `roundNumber` 和 `session.round.number`。现有页面的跨轮提示未标原轮号，见[显示问题与复测步骤](../../testing/runs/2026-12-20-account-retry.md#核账与显示问题)。

[原单规则](requirement.md#断线后核对原单) · [IT22-08-13 至 17](../../testing/cases/shared-arena-2026-11-25.xmind) · [两版七组实测](../../testing/runs/2026-12-20-account-retry.md)

## 账号选轮与历史翻页

[同局服务](../../server/shared-arena.mjs)按 UID 查已结算记录。每次按轮号降序取至多 21 条，返回前 20 条。若有第 21 条，`next` 取第 20 条的轮号。[历史页](../../prototype-playtest/shared-history.mjs)把这个轮号作为 `before`，追加轮号更小的记录。例如首页最后一条是第 4 轮，本人第 3 轮只观战，翻页直接接第 2 轮。

[账号客户端](../../prototype-playtest/shared-client.mjs)的 `archiveRoundNumbers` 只读历史首页。[竞技场](../../prototype-playtest/app.mjs)按账号和当前轮号复用选单，过滤当前轮号并单列「当局」。同一轮收起再展开会沿用已取列表。刷新或换轮后重新读取，若当局已经结算，旧局选项可能比结算前少一项。

「下载当局 JSON」从页面正在展示的轮次生成快照。「下载完整战局包」与历史行的「下载」均由 `exportArchivedRound` 按账号和轮号读取，字段见[账号下载对照](../10-gm-multiplayer/requirement.md#5-导出与验收)。

[选轮规则](requirement.md#下载完整战局包) · [两版本实测](../../testing/runs/2026-12-17-account-archives.md)

### 结算后重新导出的数据来源

[同局服务](../../server/shared-arena.mjs)在 `settleRound` 保存公共战局和参与者的个人结算。每次调用 `archive`，还会通过 `personalBets` 按当前账号和目标轮号重新读取 `bets`，再由 `archiveEntries` 组装 `bet_log.entries`。因此，结算后才首次记入的截止拒绝会出现在下一份下载里。它不含确认回执，不会被 `acceptedReceipts` 计入本人实扣，也不会重算历史。

[同轮下载规则](requirement.md#已结算轮的两次下载) · [IT22-08-18 至 20](../../testing/cases/shared-arena-2026-11-25.xmind) · [恢复前后文件比对](../../testing/runs/2026-12-21-archive-retry.md)
