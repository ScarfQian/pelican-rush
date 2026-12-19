---
layout: bay
key: devlog
title: 开发日志
en: DEV LOG
description: 从一只骑车的鹈鹕到可以分享的海滨射击游戏。这里记录每次改动的缘由、结果和还没解决的问题。
---

## 2026-12-19 · 把海湾公路搬上网

V4 的单文件可以直接发送给朋友，但调整卡片、修正图标之后，每个人都要再收一份文件。现在可以分享一个固定的[游戏地址](https://scarfqian.github.io/pelican-rush/play/)。源码与数值表在 [GitHub 仓库](https://github.com/ScarfQian/pelican-rush)维护，想保留某一版的玩家仍可以下载离线文件。

为首页截取实机画面时，起手三张牌里有一张「重锤踏板」，圆形徽章里是空的。检查资源后发现，技能表引用了图标库中不存在的 `arrow-fat-up`。公开版改用已收录的 `arrow-up`，同一张牌的等级、触发条件和伤害都没有变化。[查看修正](https://github.com/ScarfQian/pelican-rush/commit/f050935ce3f4b12c586ecf07cf4d51344e8c0741)

![从车后看阳光海岸赛道](https://scarfqian.github.io/pelican-rush/media/chase.jpg)

首发后，用桌面 Chrome 从首页进入在线版，确认菜单列出三种模式，无限模式可以进入起手三选一。首页的第一人称、第三人称和选卡截图来自同版游戏。网站直接下载、[V4.0.0 发行附件](https://github.com/ScarfQian/pelican-rush/releases/tag/v4.0.0)与线上游戏文件内容一致。

在 390 像素宽的浏览器窗口中检查了导航和文档排版，调整了窄屏标题换行。浏览器禁止写入剪贴板时，分享按钮会显示可手动复制的游戏地址。手机实机、长时间游玩和整场首领战仍需要更多反馈。[参与首轮兼容性记录](https://github.com/ScarfQian/pelican-rush/issues/1)

## 2026-12-19 · 为什么把选卡放进无限模式

下面是根据本地各版游戏整理的开发回顾。公开提交历史从 [V4 导入](https://github.com/ScarfQian/pelican-rush/commit/7294437) 开始。

- **V1，先让人骑起来。** 自行车自动前进，玩家把注意力放在走位、瞄准和连击上。切换到车后能看见骑手，回到第一人称则能看见车把和水枪。
- **V2，让路况影响射击。** 加入跳跃、展翼、横闪和临时武器。巨浪到来时要起跳，货车翻倒时可以开炮清路，冒险终点有机械章鱼守关。
- **V3，骑完一圈再来一圈。** 随着生存时间增长，障碍和事件变得密集，水炮的伤害、射速也随之提升。首领战继续计入生存时间，下一圈的公路从击败首领后重新计时。
- **V4，让每局有自己的打法。** 在原有自动成长之外加入三选一。两项技能都升到 2 级可以结成一对，配对之后会关闭各自的其他路线。选卡时暂停，玩家可以翻开图鉴再做决定。

## 下一次想弄清楚的问题

有人会把第一笔金币花在生存能力上，有人可能想攒起来换一只骑手。V5 会先明确结算和保存的规则，再考虑强化价格。当前已有[设计草案](https://scarfqian.github.io/pelican-rush/design.html)，还没有足够的试玩数据确定经济数值。

[查看真实提交记录](https://github.com/ScarfQian/pelican-rush/commits/main/) · [提供反馈](https://github.com/ScarfQian/pelican-rush/issues/new)
