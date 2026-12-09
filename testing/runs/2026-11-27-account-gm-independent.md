# 账号 GM 面板独立验收

2026-11-27，功能卡 #58。[需求 v0.2](../../requirements/11-gm-panel/requirement.md) · [面板 XMind](../cases/account-gm-2026-11-27.xmind) · [GM57 XMind](../cases/gm-multiplayer-2026-11-27.xmind) · [账号双标签复验](2026-11-25-shared-arena-tab-session-independent.md) · [功能知识](../../knowledge/features/08-shared-arena.md#账号-gm-设置)

11 月 27 日，首版候选 `7bde6a9` 并入 `develop`（`313b487`），137 项自动回归通过。试玩时，从 GM 页点「前往登录」会在登录后跳到竞技场。v0.2 在 `c4f8fe7` 修正了这个跳转，合入 `8625922`。当日的 Edge 复验使用合入版本和隔离的 SQLite 副本。[直链修复](https://github.com/LauSkyun/bet_Arena/commit/c4f8fe7c3368f292cf908971073edb5ce6332f1c) · [合入版本](https://github.com/LauSkyun/bet_Arena/commit/8625922a1e467f51e62c416aa61e1a632eec049e)

| 用例 | 实测结果 |
| --- | --- |
| GM58-01 | 从竞技场进入 GM，白名单可保存 3 人、每人 100–300 点。保存后保留第 2 轮生效提示。当轮仍关闭陪练，普通账号第 2 轮的存档含 3 笔陪练。 |
| GM58-02 | 普通账号只读摘要以中文呈现，直接提交保存被拒，设置保持原值。 |
| GM58-03 | 同浏览器各标签独立判权。白名单退出后回到未登录状态，换普通账号后为只读。 |
| GM58-04 | 11 月 27 日复验回执记录了两条路径。白名单账号从 `/gm/` 点「前往登录」，经 `/?returnTo=gm` 登录后在原标签回到可写面板。普通账号从首页登录进入 `/arena/`，再打开 GM 页看到只读摘要。 |

工作脑试玩入口沿用原 8798 和原 SQLite。切换前通过 SQLite 在线备份保留恢复点，切换后核对原有账号和余额。上线核对使用页面和已有会话的读取，请求样例中的保存、切换与试玩下注均使用隔离库。

## 12 月 9 日补验 GM58-04

在 `develop` 的 `fe9fb4a` 上启动本机服务，使用空的内存 SQLite 和同一 Edge 实例的三个新标签。白名单账号和普通账号分别从 `/gm/` 点「前往登录」，均经 `/?returnTo=gm` 在原标签回到 `/gm/`。白名单账号看到可写表单，普通账号看到只读摘要。第三个标签从首页 `/` 登录普通账号，进入 `/arena/`。[本次复测版本](https://github.com/LauSkyun/bet_Arena/tree/fe9fb4a89053c22b0a8a50586fd7400180a5915c)
