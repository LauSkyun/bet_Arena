# 同局多人、试玩账号与历史

[正式需求](../../requirements/08-shared-arena/requirement.md) · [启动说明](../../requirements/08-shared-arena/implementation.md) · [IT22 XMind](../../testing/cases/shared-arena-2026-11-25.xmind) · [独立验收](../../testing/runs/2026-11-25-shared-arena-independent.md)

可信内测使用单机服务。唯一规范化用户名续接同一 UID，首次发 10,000 点；不同 UID 共享轮次、公共总投、封盘与赛果，各自查看实扣、余额与历史。匿名试玩使用原入口与独立数据。

已接受与已拒绝的可追踪本人请求按请求号只写一次。重试读取原结果，结算事务每位玩家只入账一次。旧 SQLite 记录缺少拒绝时点时保留原结果并标明流水不完整。同一浏览器两个标签可以分别登录不同账号；刷新、历史下载、旧回执和退出都使用本标签身份。账号切换只影响本页。升级前已有账号使用原用户名在各页进入一次，SQLite 的余额和历史沿用。

完整包内公共战斗可用 GM 按实录重播，个人投注、入账和历史只取当前账号。进行中导出截至服务当前拍。重开服务需使用同一 SQLite 文件，复测核旧余额与下载终帧一致。

[同浏览器双标签复验](../../testing/runs/2026-11-25-shared-arena-tab-session-independent.md)

## 在选单里找不到旧局

先确认当前标签的账号和目标轮次是否有本人实扣。若只是观战，当局可下载，换轮后不会生成个人记录。若本人有实扣，去「我的历史」点「加载更早记录」查找。竞技场选单只读历史首页。刚结算时刷新，「当局」可能已占首页的一条，选单里就只剩 19 个旧局。

比对同一账号的两份下载时，先核文件类型和轮号。选旧局后应点「下载完整战局包」。点「下载当局 JSON」会拿到当前轮的快照。要核实到账，用完整包的 `battle_log.settlement` 对照历史行中的返还、净收益和余额。

[选轮与历史](../../requirements/08-shared-arena/requirement.md#下载完整战局包) · [IT22-08-09 至 12](../../testing/cases/shared-arena-2026-11-25.xmind) · [23 轮对照](../../testing/runs/2026-12-17-account-archives.md)

## dev 多人下注模拟

GM 保存的配置从下一新建轮次生效。升级时已开盘的旧轮维持原规则。跨轮恢复按计划时点交错处理陪练和系统投入。陪练在奖池轮参与分配，在旧倍率轮按封盘倍率结算，入账都记在模拟账本。[模块需求](../../requirements/10-gm-multiplayer/requirement.md) · [独立验收](../../testing/runs/2026-11-27-gm-multiplayer-independent.md)

核对同一时点的个人下载时，先看 `stakes` 确认本人红蓝实扣，再比 `totals` 和 `rates`。后两项应在不同账号间一致。总投包含系统参照投入，奖池排除这一部分。观战者在当轮能看到公共结果，两侧本人实扣为 0，续轮后没有该局个人历史。[战局包字段](../../requirements/10-gm-multiplayer/requirement.md#5-导出与验收) · [三账号下载对照](../../testing/runs/2026-11-27-gm-multiplayer-independent.md#gm57-05-同轮三账号下载对照)

12 月 15 日起，#59 的新奖池轮按参与者逐人取整。真人和陪练同押胜方时，交换先后仍不补发余点。核对 [GM57-06 实测](../../testing/runs/2026-12-15-player-pool-floor.md#真人与陪练)时，分别看真人历史、陪练模拟账本及观战者的公共未发余点。旧轮行为见[规则 2 对照](05-settlement.md#真人与陪练余数相同)。

## 账号 GM 设置

试玩服务用 `ARENA_GM_USERS` 配置管理员账号。竞技场里的「GM 设置」沿用当前标签的账号。直接打开 `/gm/` 时，先在该标签登录，随后会返回面板。白名单账号可改下一轮的结算和陪练设置，普通账号看到只读摘要。设置从下一轮起对服务内所有玩家生效。[模块需求](../../requirements/11-gm-panel/requirement.md) · [独立复验](../../testing/runs/2026-11-27-account-gm-independent.md)
