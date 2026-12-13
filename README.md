# 逃逸速度 · Escape Velocity

**[在线试玩](https://rawcdn.githack.com/tuvefou/escape-velocity/20ebed358b8287af4d60c68f1cbdf200de8a89ae/index.html)**　·　[下载完整源码](https://github.com/tuvefou/escape-velocity/archive/refs/heads/main.zip)

四年前，大一期中项目里的小恐龙偷走了喷气背包。那时按下 ↓，它只会变小。现在它终于学会贴地滑行了。

一路穿过浮空群岛、熔金船坞和星环，躲开追击，带着背包逃出去。剧情模式全程 96 秒，最后有一只机械翼龙在等你。想挑战更长的路线，可以在标题画面按 **Tab** 切换到无尽模式。

![星环终局中贴地躲过追猎者的光束](preview/night.jpg)

## 开始游戏

点上方 **在线试玩**。如果 rawgit.hack 显示外部内容提示，确认地址属于本仓库的固定版本后点 **Open the page**。游戏无需登录。建议使用电脑浏览器，加载完成后按 **Enter**。

在仓库首页选择 **Code → Download ZIP**，解压后用桌面浏览器打开 **index.html**，按 **Enter** 开始。无需安装依赖，也能离线游玩。想先看一遍完整路线，在标题画面按 **A**。

| 按键 | 动作 |
| --- | --- |
| 空格、W 或 ↑ | 跳跃，在空中再按一次启动二段跳 |
| ↓ 或 S | 按住下趴，空中按下快速落地 |
| Shift 或 X | 冲破力场，反击发光核心 |
| Enter | 开始，失败后从当前幕重试 |
| P 或 Esc | 暂停或继续 |
| R / H | 从头开始 / 返回标题 |
| F / M | 全屏 / 静音 |

提示牌变亮时再按键。遇到宽刺，在第一跳接近最高点时再跳。飞机和高处的光束要一直趴到它们经过，低处的光束要跳过。晶石会加分，漏掉也能通关。

| 浮空群岛 | 熔金船坞 |
| --- | --- |
| ![跳过尖刺](preview/sky.jpg) | ![二段跳越过宽刺](preview/port.jpg) |

## 改一改游戏

游戏使用原生 JavaScript 和 Canvas 2D。直接修改文件，刷新浏览器就能看到变化。

- [flight.js](flight.js) 负责关卡、物理、碰撞和按键回放。修改 `chart` 可以调整障碍出现的节奏，时间以障碍经过角色中心为准。
- [pilot.js](pilot.js) 和 [boss.js](boss.js) 绘制小恐龙和机械翼龙。[world.js](world.js) 负责场景和视差。三张远景使用 OpenAI 图像生成工具制作。
- [chase.js](chase.js)、[cinema.js](cinema.js) 和 [hud.js](hud.js) 负责关卡物件、漫画演出和界面。[main.js](main.js) 处理输入、音频和主循环。
- [tools/music.py](tools/music.py) 和 [tools/sfx.py](tools/sfx.py) 合成配乐与音效。重新生成时需要 Python、NumPy 和 imageio-ffmpeg。

用 Node.js 运行 `node tools/test.cjs` 可以检查通关、按键容错、章节重试及无尽模式。用 Python 运行 `python tools/pack.py` 可以生成单文件离线版 `dist/逃逸速度.html`。

**全收集目标：48 连击，208 颗晶石，14,882 分。**
