# 鹈鹕飞骑 · 排行榜服务

2026-12-20　创建人：**ScarfQian**

[公开榜单](https://scarfqian.github.io/pelican-rush/leaderboard/)与[游戏](https://scarfqian.github.io/pelican-rush/play/)共用 [leaderboard.json](../config/leaderboard.json)。V5.3 群岛远征使用专用 Sites 站点和独立的 D1 数据库，绑定名为 `DB`。V5.3 的生产 API 位于 `https://pelican-rush-expedition.qwj-1120.chatgpt.site/api/5.3`。[线上入口](https://pelican-rush-expedition.qwj-1120.chatgpt.site/)指向官网独立榜单。

## 版本与骑手证

| 客户端 | 站点及路径 | 骑手证与历史数据 |
| --- | --- | --- |
| V5.3 | 新站 `/api/5.3` | 重新登记，独立编号、成绩、奖牌、房间和补交队列。恢复码以 `PR53-` 开头 |
| V5.2 | 原站 `/api/5.2` | 沿用旧站骑手证，仅计入 V5.2 榜 |
| V5.1 | 原站 `/api` | 沿用旧站骑手证，仅计入 V5.1 榜 |

旧站地址为 `https://pelican-rush-scarfqian.team-af85f1c-9302.chatgpt.site`。保留旧页面的独立脚本、样式和原站 API 配置。**旧恢复码仅适用于旧站。** V5.3 不读取、复制或上传旧站的设备凭据，旧骑手编号即使与新编号相同，也不代表同一玩家。V5.3 本机存储统一以 `pelican.rush.online.5.3.<新站主机名>.` 开头，分别保存 `account`、`skip`、`room.<编号>`、`queue.<编号>`。找回骑手证会更换设备凭据和恢复码。局外养成存档由游戏单独管理。

## 无限模式的六类榜单

成长组 `growth` 与公平组 `fair` 分开排名。冒险 `adventure` 和快速挑战 `quick` 只排得分。无限 `endless` 支持以下六类，好友房沿用相同的指标。每位玩家在同一榜单仅保留最佳一局。

| 项目 | `metric` | 取值与顺序 |
| --- | --- | --- |
| 得分 | `score` | 分数高者优先，同分依次比较击败首领总数、最长连击 |
| 生存 | `time` | `seconds` 整秒，越长越好 |
| 世界远征 | `voyages` | 普通圈完成数，越多越好 |
| 首领猎手 | `bosses` | 地图与隐藏首领的击败总数，含重复击败 |
| 完美挑战 | `flawless` | 无伤击败首领的次数，含隐藏首领 |
| 极速击杀 | `speed:0` 至 `speed:10` | 每位首领各一张榜，取正整数毫秒的最小值 |

三类计数榜只收正数。极速榜只收对应首领的用时，未击败时省略该项。得分以外的项目同值时先比得分。仍相同则先按入库时间升序，再按对局编号升序。世界榜、个人档案、好友房和月度奖牌使用相同的排序。

首领编号按 [bosses.json](../config/bosses.json) 的顺序固定。0 至 7 依次为机械章鱼、远古巨鳄、冰川巨鲸、熔核巨龙、吞天沙虫、终极战车、亡灵旗舰和雷霆凤凰。8 至 10 依次为远古海龙、暗影鹈鹕、时空吞噬者。黄金宝藏岛没有首领。打包时将中文名称数组注入 `window.PRLeagueConfig.bossNames`。

公平组无限模式以北京时间周一零时更换路线。开局提交 `week53 = Math.floor((Date.now()+28800000+259200000)/604800000)`，服务端按开局时钟核对。公平周榜按开局周统计，跨周补交仍属于原周。其他周榜按入库时间统计。月度赛季按北京时间首次入库月份划分。

## 发布与维护

1. 仅在新项目中为 `DB` 绑定新的 D1。空库按顺序应用 [0000](drizzle/0000_league.sql)、[0001](drizzle/0001_room_rules.sql)、[0002](drizzle/0002_expedition.sql)，每份只应用一次。保留 `--> statement-breakpoint` 分隔符。无需修改旧站或复制旧库。
2. [Worker 入口](src/index.js) 对应站点 `worker/index.js`，迁移放在站点根目录 `drizzle/`。托管构建分别输出到 `dist/server/index.js` 和 `dist/drizzle/`，使用新站自己的项目标识与托管配置。
3. 取得新站公开地址后，将 [leaderboard.json](../config/leaderboard.json) 的 `endpoint` 设为新站 HTTPS 根地址加 `/api/5.3`，再生成游戏和官网榜单资源。固定 `rules` 为 `5.3`。保留兼容路由的代码，旧版页面继续访问原站。GitHub Pages 仅托管前端。

## 请求与数据范围

| 路由 | 用途 |
| --- | --- |
| `/register`、`/recover`、`/rename`、`/me` | 登记、切换设备、改名及查看本人的在线身份 |
| `/start`、`/finish` | 服务端记录开局时间与组别，按对局编号一次入库，保存成绩与搭配 |
| `/board`、`/players/{编号}` | 分页排名、本人和上一名、骑手最佳成绩、首批 48 枚赛季奖牌 |
| `/players/{编号}/honors?page=N` | 按 `nextHonors` 继续读取更早的奖牌，`honorCount` 为总数 |
| `/rooms`、`/invite`、`/join`、`/leave` | 好友房管理、邀请摘要、确认加入与退出 |
| `/report` | 登录骑手举报已公开的异常成绩 |

公开查询使用 GET，写入使用 POST。带身份的查询可用 POST 并标记 `readOnly`。浏览器将设备凭据放在请求体中，服务端仅保存凭据摘要。不要把骑手恢复码、浏览器导出数据、托管凭据或私人房间码发到公开仓库。

`/board` 使用 `group`、`mode`、`metric`、`period`、`page`、`size`，可加 `player` 定位骑手。时间范围支持 `week`、`season`、`all` 和 `YYYY-MM`。公平组无限还支持 `week:<周次>`。指定 `room` 时按已加入房间的组别、赛程和指标查询。收到邀请只展示摘要和本人加入状态。房间需在开局前加入，成绩须在截止前入库，已封榜的成员仍可回看。

无限模式结算将 `G.voyages`、`G.bossCount`、`G.flawless`、`G.times` 分别映射到 `voyages`、`bosses`、`flawless`、`times`。最后一项以字符串编号为键，值为该局该首领的最快毫秒数。皮肤编号为 0 至 18。每次提交绑定同一张在线开局凭据，按对局编号去重。已在线开局的成绩可在开局后 24 小时内由同一骑手补交。未获在线开局凭据的对局只记本机成绩。

`players` 保存昵称和展示信息，`runs` 绑定在线开局，`scores` 保存成绩、圈数、无伤次数及公平周次，`boss_times` 以对局和首领编号为联合主键，`loadouts` 保存该局装扮与技能。好友赛使用 `rooms` 和 `room_members`。跨月后读取榜单或骑手档案时把已结束赛季写入 `season_results` 并标记 `seasons`。按版本、赛季、组别、赛程和具体分榜分别取前三名展示奖牌。操作限频记录在 `quotas`，玩家举报写入 `reports`。

仅展示状态为 `accepted` 的成绩。待复核对局的原因保存在 `runs.reason`，维护者结合举报和实际规则复核。仅凭浏览器上报无法确认每次命中或还原完整战斗。
