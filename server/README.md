# 鹈鹕飞骑 · 排行榜服务

2026-12-20　创建人：**ScarfQian**

[公开榜单](https://scarfqian.github.io/pelican-rush/leaderboard/)与[游戏](https://scarfqian.github.io/pelican-rush/play/)共用 [leaderboard.json](../config/leaderboard.json)。V5.5 极限猎手沿用 V5.3 的 [Sites 站点](https://pelican-rush-expedition.qwj-1120.chatgpt.site/)和 D1 数据库 `DB`，API 配置为 `https://pelican-rush-expedition.qwj-1120.chatgpt.site/api/5.5`。站点根路径跳转至官网独立榜单。

## 版本与骑手证

| 客户端 | 站点及路径 | 骑手证与历史数据 |
| --- | --- | --- |
| V5.5 | 远征站 `/api/5.5` | 使用远征骑手证，独立计分和发放奖牌，新增远征战报 |
| [V5.4](https://scarfqian.github.io/pelican-rush/v5.4/) | 远征站 `/api/5.4` | 保留[深海狂潮榜](https://scarfqian.github.io/pelican-rush/leaderboard-v5.4/)、好友房和原有计分条件 |
| [V5.3](https://scarfqian.github.io/pelican-rush/v5.3/) | 远征站 `/api/5.3` | 继续使用[原榜](https://scarfqian.github.io/pelican-rush/leaderboard-v5.3/)，原有对局仍由 V5.3 客户端补交 |
| V5.2 | 原站 `/api/5.2` | 沿用旧站骑手证，仅计入 V5.2 榜 |
| V5.1 | 原站 `/api` | 沿用旧站骑手证，仅计入 V5.1 榜 |

旧站地址为 `https://pelican-rush-scarfqian.team-af85f1c-9302.chatgpt.site`。V5.1 和 V5.2 继续访问旧站，恢复码仅适用于旧站。所有版本由固定 URL 前缀选择规则，提交的 `rules` 如与前缀冲突，服务端拒绝请求。

V5.3、V5.4 和 V5.5 共用 `pelican.rush.online.5.3.<远征站主机名>.` 下的 `account` 和 `skip`。找回骑手证会同时更换三版使用的设备凭据和恢复码。三版的 `room.<编号>` 和 `queue.<编号>` 分别保存在各自版本的键下。局外养成存档由游戏单独管理。

## 无限模式的九类榜单

成长组 `growth` 与公平组 `fair` 分开排名。冒险 `adventure` 和快速挑战 `quick` 只排得分。V5.4 和 V5.5 无限 `endless` 的九类共 19 张分榜，V5.3 保留前六类。每名骑手在同一张榜上只展示最佳一局。

| 项目 | `metric` | 取值与顺序 |
| --- | --- | --- |
| 得分 | `score` | 分数高者优先，同分依次比较击败首领总数、最长连击 |
| 生存 | `time` | `seconds` 整秒，越长越好 |
| 世界远征 | `voyages` | 普通圈完成数，越多越好 |
| 首领猎手 | `bosses` | 地图与隐藏首领的击败总数，含重复击败 |
| 完美挑战 | `flawless` | 无伤击败首领的次数，含隐藏首领 |
| 极速击杀 | `speed:0` 至 `speed:10` | 每位首领各一张榜，取正整数毫秒的最小值 |
| 最高周目 | `cycle` | 服务端按 `1 + floor(voyages / 8)` 计算，隐藏首领不增加主线圈数 |
| 单局总有效伤害 | `totalDamage` | 累计实际扣除的耐久，排除溢出伤害，越高越好 |
| 峰值每秒伤害 | `peakDamage` | 单局内连续 1 秒造成的最高有效伤害，越高越好 |

计数榜和伤害榜只收正数，周目从 1 开始。极速榜只收对应首领的用时，未击败时省略该项。得分以外的项目同值时先比得分。仍相同则先按入库时间升序，再按对局编号升序。世界榜、个人档案、好友房和月度奖牌使用相同的排序。

首领编号按 [bosses.json](../config/bosses.json) 的顺序固定。0 至 7 依次为机械章鱼、远古巨鳄、冰川巨鲸、熔核巨龙、吞天沙虫、终极战车、亡灵旗舰和雷霆凤凰。8 至 10 依次为远古海龙、暗影鹈鹕、时空吞噬者。黄金宝藏岛没有首领。打包时将中文名称数组注入 `window.PRLeagueConfig.bossNames`。

公平组无限模式以北京时间周一零时更换路线。开局提交 `week53 = Math.floor((Date.now()+28800000+259200000)/604800000)`，服务端按开局时钟核对。公平周榜按开局周统计，跨周补交仍属于原周。其他周榜按入库时间统计。月度赛季按北京时间首次入库月份划分。

## 发布与维护

1. 保留远征站项目、`DB` 绑定和现有迁移历史。在已应用 [0000](drizzle/0000_league.sql)、[0001](drizzle/0001_room_rules.sql)、[0002](drizzle/0002_expedition.sql)、[0003](drizzle/0003_deep_sea.sql) 的生产库上**只新增并应用一次 [0004_hunt.sql](drizzle/0004_hunt.sql)**。保留 `--> statement-breakpoint` 分隔符。空库才从 0000 依次应用至 0004。
2. 将 [Worker 入口](src/index.js) 同步到原站点的 `worker/index.js`，迁移目录同步到站点根目录的 `drizzle/`。沿用站点构建配置，分别输出到 `dist/server/index.js` 和 `dist/drizzle/`。先应用迁移，再启用新版 Worker。旧站无需变更。
3. GitHub Pages 仅托管前端。保留 V5.3 的游戏、独立榜单脚本、样式和 `/api/5.3` 配置，分享地址指向 `/pelican-rush/v5.3/`。V5.4 也保留独立脚本，使用 `/api/5.4` 和 `/pelican-rush/v5.4/`。V5.5 由 [leaderboard.json](../config/leaderboard.json) 和 `src/online/` 共同生成游戏与官网榜单资源。客户端仅向配置的远征站 HTTPS 地址及 `/api/5.5` 前缀发送设备凭据，地址或规则不符时只保留本机成绩。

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

无限模式结算将 `G.voyages`、`G.bossCount`、`G.flawless`、`G.times` 分别映射到 `voyages`、`bosses`、`flawless`、`times`。最后一项以字符串编号为键，值为该局该首领的最快毫秒数。每次提交绑定同一版本、同一骑手的在线开局凭据，按对局编号去重。已在线开局的成绩可在开局后 24 小时内补交。未获在线开局凭据的对局只记本机成绩。

V5.4 和 V5.5 无限模式另提交 `totalDamage` 和 `peakDamage`，分别取 `G.totalDamage54` 和 `G.peakDamage54` 四舍五入后的非负安全整数。`G.sources54` 只在本机显示。武器实战等级 `weaponLevel` 取 `G.level`，范围为 1 至 10，临时变身不改变记录。装扮快照只保留骑手、皮肤、自行车和水炮四项，编号上限分别为 7、18、7、5。基础技能至多 6 个，每个最高 5 级，进化至多 3 组。每 30 秒及每次击败首领的选卡数量保持不变，延后发牌和自动精通都不增加卡数，觉醒不计入基础技能等级。

V5.5 无限模式随结算上报 `interrupts`（大招打断次数）、`wounds`（实际损失心数）、`healed`（实际恢复心数）和 `blocks`（护盾格挡次数）。四项均为非负整数。战报表 `hunt_reports` 以 `run` 关联唯一成绩，与成绩和配装一起写入同一批事务。仅 V5.5 查询连接该表。四项只在战绩中展示，不参与排序，旧对局不补填。

`players` 保存昵称和展示信息，`runs` 绑定在线开局，`scores` 保存成绩、圈数、无伤次数、公平周次和两项伤害，`boss_times` 以对局和首领编号为联合主键，`loadouts` 保存该局装扮、技能和武器等级。旧成绩的伤害列默认是 0，旧武器等级为空。好友赛使用 `rooms` 和 `room_members`。操作限频记录在 `quotas`，玩家举报写入 `reports`。

`seasons` 保存共用的月份日历，`season_rules` 按版本和月份记录归档进度。迁移根据历史成绩和原日历补齐归档标记，保留已发奖牌。跨月后读取榜单或骑手档案时，服务端只把当前版本的已结束赛季写入 `season_results`，按版本、赛季、组别、赛程和具体分榜分别展示前三名奖牌。

仅展示状态为 `accepted` 的成绩。待复核对局的原因保存在 `runs.reason`。V5.4 和 V5.5 的 `damage` 表示总伤害、秒伤峰值与对局时长不相容，校验已给取整留出余量。`weapon` 表示主线圈数低于武器等级要求。调整 [power.json](../config/power.json) 中的武器解锁圈数时，同步更新 Worker 的 `weaponGates54`。维护者结合举报和实际规则复核，单靠浏览器上报无法确认每次命中或还原完整战斗。

V5.5 的 `combat` 表示战报计数超出时长或恢复上限，允许深海之心提升生命上限时产生额外治疗。持续射击会保留冷却余量，V5.5 无限模式的 `pace` 命中数上限按连发、超频和组别加成计算。其他赛程和旧版继续使用原有命中上限。
