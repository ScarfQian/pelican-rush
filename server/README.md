# 鹈鹕飞骑 · 排行榜服务

2026-12-20　创建人：**ScarfQian**

[公开榜单](https://scarfqian.github.io/pelican-rush/leaderboard/)与[游戏](https://scarfqian.github.io/pelican-rush/play/)共用 [leaderboard.json](../config/leaderboard.json)。V5.9 逆潮反击沿用 V5.3 的 [Sites 站点](https://pelican-rush-expedition.qwj-1120.chatgpt.site/)和 D1 数据库 `DB`，API 前缀为 `https://pelican-rush-expedition.qwj-1120.chatgpt.site/api/5.9`。站点根路径跳转至官网独立榜单。

## 版本与骑手证

| 客户端 | 站点及路径 | 骑手证与历史数据 |
| --- | --- | --- |
| V5.9 | 远征站 `/api/5.9` | 新增主炮实损、夺招和流派战报，保留三岛双榜与好友赛 |
| [V5.8](https://scarfqian.github.io/pelican-rush/v5.8/) | 远征站 `/api/5.8` | 新版独立战报、计分、房间和月度奖牌，保留三岛 0.1 秒竞速 |
| [V5.7](https://scarfqian.github.io/pelican-rush/v5.7/) | 远征站 `/api/5.7` | 九级潮汐、精英战报及 0.1 秒三岛竞速，独立计分、好友房和月度奖牌 |
| [V5.6](https://scarfqian.github.io/pelican-rush/v5.6/) | 远征站 `/api/5.6` | [深潮契约榜](https://scarfqian.github.io/pelican-rush/leaderboard-v5.6/)保留六级潮汐、三岛整秒排序和本版好友赛 |
| [V5.5](https://scarfqian.github.io/pelican-rush/v5.5/) | 远征站 `/api/5.5` | [极限猎手榜](https://scarfqian.github.io/pelican-rush/leaderboard-v5.5/)保留远征战报和独立奖牌 |
| [V5.4](https://scarfqian.github.io/pelican-rush/v5.4/) | 远征站 `/api/5.4` | 保留[深海狂潮榜](https://scarfqian.github.io/pelican-rush/leaderboard-v5.4/)、好友房和原有计分条件 |
| [V5.3](https://scarfqian.github.io/pelican-rush/v5.3/) | 远征站 `/api/5.3` | 继续使用[原榜](https://scarfqian.github.io/pelican-rush/leaderboard-v5.3/)，原有对局仍由 V5.3 客户端补交 |
| V5.2 | 原站 `/api/5.2` | 沿用旧站骑手证，仅计入 V5.2 榜 |
| V5.1 | 原站 `/api` | 沿用旧站骑手证，仅计入 V5.1 榜 |

旧站地址为 `https://pelican-rush-scarfqian.team-af85f1c-9302.chatgpt.site`。V5.1 和 V5.2 继续访问旧站，恢复码仅适用于旧站。所有版本由固定 URL 前缀选择规则，提交的 `rules` 如与前缀冲突，服务端拒绝请求。

V5.3 至 V5.9 共用 `PR53-` 恢复码和 `pelican.rush.online.5.3.<远征站主机名>.` 下的 `account` 和 `skip`。找回骑手证会同时更换这些版本使用的设备凭据和恢复码。房间和待提交成绩按版本及骑手编号分别保存。局外养成存档由游戏单独管理。

V5.9 的 `/start` 返回 `run`、`started`、`rules`、公开骑手编号 `player`、`group`、`mode` 和 `room`。无房间时 `room` 为 `null`，公平组远征另带 `week53`。客户端在开局成功后锁定这些字段。提交与补交都必须使用原版本、原骑手及原赛程。服务端从 `runs` 按对局、骑手和规则查找凭据，复核组别、赛程、开局房间以及公平组远征的开局周次。房间在提交时已封榜或骑手已经退出，只计入相应世界榜。已入库的同一对局再次提交时返回原结果。前端收到与原版本、对局编号相符的回执后移除队列项，结构错误、对局不存在或超过期限的记录也会移除。网络中断时保留队列。遇到版本或凭据冲突（HTTP 409）时保留该局，继续处理其余对局。旧局请从原版打开后补交。

## 无限模式的榜单

成长组 `growth` 与公平组 `fair` 分开排名。冒险 `adventure` 和快速挑战 `quick` 只排得分。V5.6 至 V5.9 的无限模式 `endless` 每组有 12 类、22 张分榜。V5.4 和 V5.5 保留前九类，V5.3 保留前六类。每名骑手在同一张榜上只展示最佳一局。V5.7 所有赛程都展示击败精英的数量，这个数字不参与排序。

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
| 最高契约潮位 | `tide` | 本局已完成契约的最高等级，降序，潮位相同先比较完成的主线圈数，圈数多者优先 |
| 高阶契约 | `pacts` | 本局完成的 4 级及以上契约数量，降序 |
| 高阶反制 | `counters` | 4 级及以上契约场内成功反制的次数，降序 |

计数榜、伤害榜和三个契约榜都只收正数，周目从 1 开始。极速榜只收对应首领的用时，未击败时省略该项。按表中条件仍相同时，依次比较得分降序、入库时间升序、对局编号升序。世界榜、个人档案、好友房和月度奖牌使用相同的排序。

首领编号按 [bosses.json](../config/bosses.json) 的顺序固定。0 至 7 依次为机械章鱼、远古巨鳄、冰川巨鲸、熔核巨龙、吞天沙虫、终极战车、亡灵旗舰和雷霆凤凰。8 至 10 依次为远古海龙、暗影鹈鹕、时空吞噬者。黄金宝藏岛没有首领。打包时将中文名称数组注入 `window.PRLeagueConfig.bossNames`。

公平组无限模式以北京时间周一零时更换路线。开局提交 `week53 = Math.floor((Date.now()+28800000+259200000)/604800000)`，服务端按开局时钟核对。公平周榜按开局周统计，跨周补交仍属于原周。其他周榜按入库时间统计。月度赛季按北京时间首次入库月份划分。

## 每周三岛

`/start` 传 `rules="5.8"`、`mode="weekly"`、`group="fair"` 和当周的数字 `week53`，不传房间。北京时间每周一零时换线。三岛编号依次为 `week53 % 8`、`(week53+3) % 8`、`(week53+6) % 8`。本赛程允许从凤凰岛出发，没有隐藏航线。开局武器 5 级，基础技能最多 4 项、进化最多 2 对。

只有 `end="win"`、`voyages=bosses=3` 且三位指定首领用时齐全的有效成绩才参赛。`times` 是编号到毫秒的映射，服务端可核对已完成的首领集合，实际击杀顺序由游戏控制。每岛赛道为 120 秒。未完赛时，首领编号须对应已完成的路线前缀。合规的失败或退赛仅保留本人战报，返回 `status="unranked"`。

两项世界榜均使用 `/board?mode=weekly&group=fair&period=week`，追加 `metric=score` 按得分降序，或 `metric=sprint` 按竞速用时升序。两项各取一次个人最佳。结算回执的 `week`、`sprint` 分别包含 `me` 和 `above`，跨周补交返回 `previousWeek=true` 和空名次。个人档案只展示当周三岛记录。三岛不设历史周查询、总榜、好友房或赛季奖牌。公平无限周榜继续使用 `mode=endless`。

V5.8 保留 `seconds = Math.floor(G.elapsed)`。三岛另交 `sprintMs57 = Math.round(G.sprintMs57)`，原始毫秒写入 `surge_reports.sprint_ms`。个人最佳、榜单、差距、结算、分享和档案统一使用 `floor((sprint_ms + 50) / 100)` 个十分之一秒。同档先比得分，再按入库时间及对局编号升序。回执 `expedition.ranks.sprint.value` 以秒表示，保留到十分之一秒。V5.6 继续按原整秒排序，两版均保留每位首领的毫秒记录。

主循环在赛道累加有效时长，首领战累加实际战斗步长。极限闪避时的慢动作只影响后者。服务端对照在线时长、整秒数、每岛 120 秒、首领战总时长、击杀用时及闪避次数校验。按 0.55 秒慢动作、0.38 倍速和最多 75 毫秒单步误差估计可缩短的时间。三岛通关至少需要 360000 毫秒，越界的对局进入复核。

## V5.9 战报附表

[0008_counter.sql](drizzle/0008_counter.sql) 增加 `counter_reports`。每条记录以 `scores.run` 为主键和外键。V5.9 沿用 V5.8 的齐射、双刃和竞速字段，新增以下字段。只有固定的 `/api/5.9` 路径会读写新附表。

| 提交字段 | 表列 | 约束 |
| --- | --- | --- |
| `style59` | `style` | 无限远征接受 breaker、barrage、dodge、control、survival 或 none。其他赛程传 none |
| `direct59`、`weak59`、`perfect59` | `direct`、`weak`、`perfect_cannons` | 非负整数。弱点、完美重炮命中可以重合，各自不超过有效主炮命中 |
| `stolen59`、`move59` | `captures`、`last_move` | 夺招不超过击败首领数，最近一次夺招对应 0～7 岛号，无夺招为 -1 |

世界榜、房间、补交、赛季和个人纪录按规则版本隔离。上述字段仅供战报展示，原有排行指标与排序规则不变。每局的时间轴留在当前浏览器内存中，练习与深海速战不申请排位票。

## V5.8 对局字段

在 `/api/5.8` 下开局和结算，除原战报外，提交非负整数 `volleys58` 和数组字符串 `mods58`。前者统计实际齐射次数，后者限两项不重复的双刃技能，非无限模式传空数组字符串。可选标识为 `boost`、`berserk`、`glass`、`cold`、`storm`、`frame`。狂暴机芯的命中频率上限随射速提高。详情按版本读取附表，旧版仍读 `impact_reports`。四条速战、复练和普通非排位均不创建在线对局。

## 发布与维护

1. 保留远征站项目、`DB` 绑定和 0000 至 0007 的全部已应用迁移。在 V5.8 库上追加 0008，原有战报和骑手证均保留。
2. 将 [Worker 入口](src/index.js) 同步到原站点的 `worker/index.js`，迁移目录同步到站点根目录的 `drizzle/`。沿用站点构建配置，分别输出到 `dist/server/index.js` 和 `dist/drizzle/`。先应用迁移，再启用新版 Worker。旧站无需变更。
3. GitHub Pages 仅托管前端。保留历代游戏、榜单脚本、样式、版本路径和原 API 前缀，V5.8 的入口为 `/v5.8/` 与 `/leaderboard-v5.8/`。V5.9 由 [leaderboard.json](../config/leaderboard.json) 和 `src/online/` 共同生成游戏与官网榜单资源。新版客户端仅向配置的远征站 HTTPS 地址及 `/api/5.8` 前缀发送设备凭据。练习和非排位续玩不请求在线开局或结算。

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

自 V5.4 起，无限模式另提交 `totalDamage` 和 `peakDamage`，分别取 `G.totalDamage54` 和 `G.peakDamage54` 四舍五入后的非负安全整数。V5.4 和 V5.5 的来源明细只在本机显示。武器实战等级 `weaponLevel` 取 `G.level`，范围为 1 至 10，临时变身不改变记录。所有远征组别的 6 至 10 级炮分别要求完成主线 1、2、4、6、8 圈。装扮快照只保留骑手、皮肤、自行车和水炮四项，编号上限分别为 7、18、7、5。无限模式基础技能至多 6 个，每个最高 5 级，进化至多 3 组。每 30 秒及每次击败首领的选卡数量保持不变，延后发牌和自动精通都不增加卡数，觉醒不计入基础技能等级。

V5.5 起的远征战报保留 `interrupts`（大招打断次数）、`wounds`（实际损失心数）、`healed`（实际恢复心数）和 `blocks`（护盾格挡次数）。四项均为非负整数，保存在 `hunt_reports` 中，仅用于展示。每周三岛和无限模式都提交这四项。

### 契约与精英战报

V5.6 和 V5.7 的 `endless`、`weekly` 在 `/finish` 请求体顶层提交契约字段。V5.7 的全部赛程另交 `elites`，三岛再交 `sprintMs57`。成绩详情和正常结算回执保留同名字段，远征回执的 `expedition` 也包含这些读数。两项 JSON 数组以字符串传递和返回。

| 字段 | 口径与约束 |
| --- | --- |
| `elites` | V5.7 全赛程必填，取 `G.elites` 非负整数。冒险和快速挑战只在新表写入对局编号及此项 |
| `sprintMs57` | V5.7 仅每周三岛必填，未完赛也保留。整数范围 0 至 86400000 毫秒 |
| `tide`、`contracts56`、`pacts` | 整数潮位、全部已完成契约数、已完成的高阶契约数。1 至 6 级分别从第 3、5、9、17、25、41 圈开放。V5.7 增加 7 至 9 级，分别从第 49、57、65 圈开放，与 [pacts.json](../config/pacts.json) 的 `tideLaps57` 同步。每个主线岛最多完成一份，零潮与每周三岛跳过签约 |
| `attempts56`、`counterTypes56`、`counters` | 反制机会、按射击打断／极限反击／环境反制排列的三个非负整数、其中来自高阶契约场的成功反制总数。V5.7 三项之和不能超过机会数，非蓄力反击和提前引爆的沙虫桶也可计入。第 17 圈起可记录高阶反制，无需先完成当圈 |
| `bossMs`、`vulnerableMs` | 首领战总毫秒数、其中可攻击的毫秒数，后者不能超过前者 |
| `device56`、`spec56` | `touch` 或 `mouse`，专精名称至多 16 字，尚未专精传空字符串。专精需要十级炮，每周三岛不开放 |
| `sources56` | 最多 6 项，每项为名称和非负整数伤害组成的二元数组。分项合计不得明显超过总有效伤害，独立四舍五入最多保留 3 点误差 |

V5.6 使用 `pact_reports`，V5.7 使用 `impact_reports`，两表各自以 `run` 引用 `scores.run`。服务端仅按固定规则前缀选择对应的表。战报、`hunt_reports`、首领计时、技能快照、骑手展示信息、成绩和对局状态在同一个 D1 `batch` 中写入。各项以同一条处于 `open` 的开局凭据为条件，最后改写对局状态。重复补交读取最先保存的结果。每周三岛只因原有 `scores.season` 外键引用月份日历，不新增赛季参赛记录。只有通过核验的三岛完赛局才写入 `weekly_win=1`。

`players` 保存昵称和展示信息，`runs` 绑定在线开局，`scores` 保存成绩、圈数、无伤次数、公平周次和两项伤害，`boss_times` 以对局和首领编号为联合主键，`loadouts` 保存该局装扮、技能和武器等级。旧成绩的伤害列默认是 0，旧武器等级为空。好友赛使用 `rooms` 和 `room_members`。操作限频记录在 `quotas`，玩家举报写入 `reports`。

`seasons` 保存共用的月份日历，`season_rules` 按版本和月份记录归档进度。迁移根据历史成绩和原日历补齐归档标记，保留已发奖牌。跨月后读取榜单或骑手档案时，服务端只把当前版本的已结束赛季写入 `season_results`，按版本、赛季、组别、赛程和具体分榜分别展示前三名奖牌。

仅展示状态为 `accepted` 的成绩。待复核对局的原因保存在 `runs.reason`。V5.4 起的 `damage` 表示总伤害、秒伤峰值与对局时长不相容，校验已给取整留出余量。`weapon` 表示主线圈数低于武器等级要求。调整 [power.json](../config/power.json) 中的武器解锁圈数时，同步更新 Worker 的 `weaponGates54`。维护者结合举报和实际规则复核，单靠浏览器上报无法确认每次命中或还原完整战斗。

V5.5 起的 `combat` 表示战报计数超出时长或恢复上限，允许深海之心提升生命上限时产生额外治疗。`pace` 命中数上限按连发、超频和组别加成计算。V5.6 起，主线 8 胜后另计风轮增压，十级炮再计雷霆弹幕的最高射速增幅。

V5.6 起的 `pact`、`counter`、`boss-window`、`sources`、`specialization` 分别表示契约进度、反制次数、可攻击时间、伤害来源或专精与其他读数矛盾。`weekly-route` 和 `weekly-finish` 表示开局周、三岛路线或完赛条件不成立。V5.7 的 `sprint-clock` 表示竞速时长异常，`elites` 表示精英击杀数超过 `ceil((seconds+1)/2) + 2*bosses + 4` 的宽松上限。结构不合法的请求直接拒绝，计数关系异常的对局留待复核。
