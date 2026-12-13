# 账号 GM 面板 · 实现记录

2026-11-27，[需求 v0.2](requirement.md)，#game研讨会:#58。白名单面板 `7bde6a9` 合入 `313b487`。从 GM 页登录后返回面板的修正 `c4f8fe7` 合入 `8625922`。

## 入口和权限

- [竞技场导航](../../prototype-playtest/shared-client.mjs)链接到 `/gm/`。本标签未登录时，[面板](../../prototype-playtest/shared-gm.html)的登录入口带 `returnTo=gm`。[登录脚本](../../prototype-playtest/shared-login.mjs)登录成功后按此参数返回 GM 页，普通首页登录进入 `/arena/`。
- [HTTP 服务](../../server/http.mjs)在启动时读取以逗号分隔的 `ARENA_GM_USERS`。[同局服务](../../server/shared-arena.mjs)按账号的 `normalizeName` 规则建立白名单。未配置时无人可写。`GET /api/gm/config` 调用 `gmPanel`，未登录时不返回配置。普通账号能看中文只读摘要，白名单账号能看到[设置表单](../../prototype-playtest/shared-gm.mjs)。
- 保存时，`POST /api/gm/config` 调用 `configureAs`，按本次登录身份重新判权。普通账号或未登录者提交返回 403。通过[配置校验](../../server/gm-bots.mjs)后更新服务共用的设置，面板刷新后显示生效轮号。[当前轮的配置](../10-gm-multiplayer/implementation.md#配置生效与版本)保持不变。

## 验收与复测

[GM58-01 至 04](../../testing/cases/account-gm-2026-11-27.xmind)与[独立验收](../../testing/runs/2026-11-27-account-gm-independent.md)记录了保存、只读、同一浏览器双标签切换和直链登录。12 月 9 日用独立 Edge 标签补验了两类账号登录后的返回路径。

[服务测试](../../server/gm-panel.test.mjs)覆盖白名单、普通账号提交和退出。[页面逻辑测试](../../prototype-playtest/shared-gm.test.mjs)用模拟页面核对三种显示状态及保存回执。真实浏览器路径以独立验收记录为准。[功能知识](../../knowledge/features/08-shared-arena.md#账号-gm-设置)
