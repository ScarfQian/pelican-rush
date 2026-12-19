# 鹈鹕飞骑 · 排行榜服务

2026-12-19　创建人：**ScarfQian**

[公开榜单](https://scarfqian.github.io/pelican-rush/leaderboard/)与[游戏](https://scarfqian.github.io/pelican-rush/play/)从同一服务读取数据。V5.2 的生产 API 位于 `https://pelican-rush-scarfqian.team-af85f1c-9302.chatgpt.site/api/5.2`。线上数据库为 D1，绑定名为 `DB`。游戏与官网的公开地址写在 [leaderboard.json](../config/leaderboard.json)。

## V5.2 和 V5.1

[旧版榜单](https://scarfqian.github.io/pelican-rush/leaderboard-v5.1/)和[旧版游戏](https://scarfqian.github.io/pelican-rush/v5.1/)继续使用原路径 `/api`。新版走 `/api/5.2`。入口在服务端固定规则版本，开局核对客户端版本，结算按玩家、对局编号和版本共同查找。不同版本共用骑手身份与公开装扮，分别统计历史最佳、参赛人数、赛季奖牌和房间名次。

迁移 [0001](drizzle/0001_room_rules.sql) 为好友房加上 `rules`，现有房间归入 5.1。既有对局和成绩保留原版本字段。网页把待补交对局及选中的房间按版本分别保存。网站、游戏和榜单更新时保留旧版资源的固定路径。

## 发布与维护

1. 修改 [Worker 入口](src/index.js) 和 [迁移目录](drizzle/)。保持已有的数据库绑定，已发布的迁移保留原样。新迁移使用递增序号，SQL 语句以 `--> statement-breakpoint` 分隔。
2. 在对应的托管项目中，把入口复制为 `worker/index.js`，将迁移放在根目录 `drizzle/`。Worker ESM 构建将入口放入 `dist/server/index.js`，把迁移复制到 `dist/drizzle/`，并保留平台生成的托管配置与项目标识。通过 Sites 发布。GitHub Pages 只发布前端。
3. 记录托管发布状态与实际绑定。若计分机制调整到无法直接比较，服务与前端同时更新规则版本。同步维护技能、进化、勋章和装扮的允许范围。发布时不向线上写入演示数据。

## 请求与数据范围

| 路由 | 用途 |
| --- | --- |
| `/register`、`/recover`、`/rename`、`/me` | 登记、切换设备、改名及查看本人的在线身份 |
| `/start`、`/finish` | 服务端记录开局时间与组别，按对局编号一次入库，保存成绩与搭配 |
| `/board`、`/players/{编号}` | 分页排名、本人和上一名、骑手最佳成绩、赛季奖牌 |
| `/rooms`、`/invite`、`/join`、`/leave` | 好友房管理、邀请摘要、确认加入与退出 |
| `/report` | 登录骑手举报已公开的异常成绩 |

公开查询使用 GET，写入使用 POST。带身份的查询可用 POST 并标记 `readOnly`。浏览器将设备凭据放在请求体中，服务端仅保存凭据摘要。不要把骑手恢复码、浏览器导出数据、托管凭据或私人房间码发到公开仓库。

`players` 保存昵称和展示信息，`runs` 绑定在线开局，`scores` 保存成绩，`loadouts` 保存该局装扮与技能。好友赛使用 `rooms` 和 `room_members`。按北京时间计算赛季，跨月后读取榜单或骑手档案时把已结束赛季写入 `season_results` 并标记 `seasons`。操作限频记录在 `quotas`，玩家举报写入 `reports`。

仅展示状态为 `accepted` 的成绩。待复核对局的原因保存在 `runs.reason`，维护者结合举报和实际规则复核。仅凭浏览器上报无法确认每次命中或还原完整战斗。
