# 鹈鹕飞骑 · Pelican Rush

[**立即开玩**](https://scarfqian.github.io/pelican-rush/play/)　·　[游戏首页与操作指南](https://scarfqian.github.io/pelican-rush/)　·　[下载离线版](https://github.com/ScarfQian/pelican-rush/releases/latest)　·　[提交反馈](https://github.com/ScarfQian/pelican-rush/issues/new)

一只戴头盔的鹈鹕，一辆自行车，一门水炮。沿着海滨公路自动骑行，打靶连击，跳过巨浪，闪开蟹群，最后迎战机械章鱼。可以贴着车把瞄准，也可以切到车后看路。

[![鹈鹕骑着装有水炮的自行车经过灯塔](docs/media/hero.jpg)](https://scarfqian.github.io/pelican-rush/play/)

## V4 无限进化

- **无限模式**　开局、每生存 30 秒、每次击败首领都可以三选一。12 种技能，每局携带 6 种，重复叠到 5 级。两项未配对的搭档各到 2 级自动进化，每局最多 3 对。过圈保留，新局重置。
- **海湾冒险**　初始 180 秒，冲过三段公路，先击破机械章鱼的四处关节，再集中火力打双眼。
- **限时挑战**　初始 60 秒，瞄准金靶、保持连击，争取打破自己的最高分。

支持 WebGL 的浏览器即可打开，单人游玩，无需登录。最高分保存在当前浏览器，设备间不会自动同步。离线游玩可下载 [Releases](https://github.com/ScarfQian/pelican-rush/releases) 中的 HTML 附件，在浏览器直接打开。

| 操作 | 键鼠 |
| --- | --- |
| 转向、调速 | A / D、W / S |
| 瞄准、连射、蓄力 | 移动鼠标、按住左键、按住右键后松开 |
| 跳跃、滑翔 | 空格、空中再按一次 |
| 闪避、冲刺 | Q / E、按住 Shift |
| 变身、切换视角、暂停 | R、C、Esc 或 P |
| 选择技能、刷新选项 | 1 / 2 / 3、F |

触屏建议横屏，左手拖动摇杆，右手拖动瞄准并射击，点选卡片后再确认。遇到问题请在 [Issues](https://github.com/ScarfQian/pelican-rush/issues) 附上设备型号、浏览器、模式和操作步骤。

## 开发进度

| 文档 | 主要内容 | 网站 |
| --- | --- | --- |
| [开发日志](docs/devlog.md) | 设计取舍、开发过程和已知限制 | [阅读](https://scarfqian.github.io/pelican-rush/devlog.html) |
| [版本更新](docs/changes.md) | 每次公开发行的变化和修正 | [阅读](https://scarfqian.github.io/pelican-rush/changes.html) |
| [更新计划](docs/roadmap.md) | 目标日期、阶段任务与验收条件 | [阅读](https://scarfqian.github.io/pelican-rush/roadmap.html) |
| [游戏设计](docs/design.md) | V4 的 12 组配方和 V5 局外养成草案 | [阅读](https://scarfqian.github.io/pelican-rush/design.html) |

[里程碑](https://github.com/ScarfQian/pelican-rush/milestones)和[议题](https://github.com/ScarfQian/pelican-rush/issues)记录实际进度。V5 的金币、永久升级、角色和装扮尚处于设计阶段。

## 维护游戏

游戏代码在 [src](src)，运行时资源和第三方声明在 [assets](assets)。[成长节奏](config/progression.json)、[技能](config/skills.json)和[进化配方](config/evolutions.json)分别配置。修改技能标识时同步检查 [技能逻辑](src/roguelike)、[选卡](src/ui/selection.js)与配方引用。

在仓库根目录运行 Python 3 标准库打包工具，不需要安装前端依赖。

```sh
python3 tools/build.py --check-config
python3 tools/build.py --web
```

第二条命令会核对配置并重新生成 [docs/play/index.html](docs/play/index.html)，这是在线游戏和单文件下载共用的产物。提交时将它和修改过的源码、配置一起提交。需要单独保留一个候选包时，执行 `python3 tools/build.py --name Pelican-Rush-preview.html`，输出到本机 `releases/V4/`，同名文件不会覆盖。

## 维护网站与发行

1. 在 GitHub 上直接编辑上表里的 Markdown 文档。保留开头的页面配置，开发日志记录实际改动，版本更新只列已发布内容，排期变动同步修改里程碑和对应议题。
2. [首页](docs/index.html)、[共用页面](docs/_layouts/bay.html)、[样式](docs/bay.css)和[交互](docs/bay.js)放在 `docs/`。GitHub Pages 从 `main` 分支的 `/docs` 构建，合并后可在 [Actions](https://github.com/ScarfQian/pelican-rush/actions) 查看部署状态。游戏本体没有 Jekyll 页头，按静态文件发布。
3. 发行新版本前核对 [站点配置](docs/_config.yml)、首页、README、日志与游戏内容。确认部署后从对应提交创建版本标签和 GitHub Release，将同一份单文件游戏作为 HTML 附件上传，保留旧版本。

## 资源致谢

3D 渲染使用 Three.js r160，界面使用 Lilita One 和 Phosphor Icons。第三方许可见 [assets/licenses.txt](assets/licenses.txt)，声明也随单文件游戏提供。原创游戏与美术 © ScarfQian。
