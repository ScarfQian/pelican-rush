---
layout: bay
key: roadmap
title: 更新计划
en: ROADMAP
description: 当前可玩版本为 V4「无限进化」。接下来先处理兼容性，再分四步制作 V5「海湾传奇」的局外养成。
---

## 版本排期

以下是 2026-12-19 拟定的目标日期，可根据试玩反馈和开发进度调整。点击每个版本查看任务清单和最新状态。功能正式开放后会写入[版本更新](https://scarfqian.github.io/pelican-rush/changes.html)。

| 目标日期 | 版本与任务 | 预期结果 |
| --- | --- | --- |
| 2026-12-26 | [V4.1 · 发布与兼容性](https://github.com/ScarfQian/pelican-rush/issues/1) | 跟踪首发反馈，核对在线版和离线版的键鼠、触屏、暂停与选卡流程。 |
| 2027-01-09 | [V5.0 · 金币与本地存档](https://github.com/ScarfQian/pelican-rush/issues/2) | 先实现对局结算、钱包与存档迁移。确认金币只发放一次，再开放消费。 |
| 2027-01-23 | [V5.1 · 训练、车库与武器](https://github.com/ScarfQian/pelican-rush/issues/3) | 接入三条永久强化线，并提供统一基础属性的公平挑战。 |
| 2027-02-06 | [V5.2 · 角色与装扮](https://github.com/ScarfQian/pelican-rush/issues/4) | 完成角色被动、外观、双视角预览和收藏界面。 |
| 2027-02-20 | [V5.3 · 海湾基地与成就](https://github.com/ScarfQian/pelican-rush/issues/5) | 把成长、商店、成就和骑手等级接入海湾基地，依据试玩结果调整经济。 |

[查看全部里程碑](https://github.com/ScarfQian/pelican-rush/milestones) · [查看所有议题](https://github.com/ScarfQian/pelican-rush/issues?q=is%3Aissue)

## 各阶段完成条件

### [V4.1　核对在线与离线版的操作和首轮兼容性](https://github.com/ScarfQian/pelican-rush/issues/1)

记录浏览器、设备和窗口方向，分别覆盖 GitHub Pages 与下载的单文件。

- 键鼠完成开局、选卡、刷新、暂停与恢复，记录结果。
- 触屏检查横屏布局、摇杆和二次确认，记录测试机型。
- 核对本地最高分、离线打开和 WebGL 不可用时的提示，列出已知限制。

### [V5.0　实现单局金币结算、钱包与本地存档](https://github.com/ScarfQian/pelican-rush/issues/2)

先把一局收入算清楚，让玩家知道每一笔金币的来源。

- 定义有效对局、命中上限、主动退出与失败的收益，展示逐项明细。
- 结算仅入账一次，覆盖重试、刷新、重复点击等场景。
- 提供带版本号的本地存档、旧成绩迁移、导出、导入及重置确认。

### [V5.1　接入三条永久强化线与公平挑战](https://github.com/ScarfQian/pelican-rush/issues/3)

金币结算稳定后，支持鹈鹕、自行车、水炮的独立升级。

- 每条线有 8 个升级项目，各 5 级，购买前展示效果差异。
- 检查余额不足、满级、重复购买与重新加载。
- 公平挑战禁用永久加成和角色被动，分开记录成绩，保留局内选卡。

### [V5.2　制作可解锁骑手、皮肤与双视角预览](https://github.com/ScarfQian/pelican-rush/issues/4)

让玩家能先看清效果再决定是否花费金币。

- 逐个核对 8 名骑手的被动效果、价格与解锁状态。
- 提供骑手、车身、水炮外观和两种视角预览，纯外观不改变属性。
- 保存装备选择，重复进入时恢复，已拥有物品不会重复扣款。

### [V5.3　整合海湾基地、成就与骑手等级](https://github.com/ScarfQian/pelican-rush/issues/5)

把训练、收藏和出发入口放在同一个可旋转的海滨车库中。

- 支持从基地直接开局，移动端可操作并可减少动态效果。
- 接入 12 项成就与 100 级骑手经验，奖励只领取一次。
- 依据实际对局检查首购时间、金币收入和强化收益，把修改依据写入开发日志。

## 反馈会怎样影响排期

如果出现无法开局、触屏不能操作、结算重复扣款或存档丢失等问题，优先修复，再安排下一项功能。涉及强度、价格和掉落频率的调整会在开发日志中说明依据。

[提交反馈](https://github.com/ScarfQian/pelican-rush/issues/new)时，请写下设备、浏览器、游戏模式、操作步骤、预期和实际结果。截图请先遮住个人信息。
