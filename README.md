# HAMMER & HOUSE: 4 ends, 8 stones a side, hammer, sweeping that bends the line

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/Galabaderihu/best-curling-game-20261228-2125/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/Galabaderihu/best-curling-game-20261228-2125/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

## 比赛

- **比赛**：Make the best curling game（make.fun 免费游戏比赛）
- **奖金池**：$100，50 个付费名次
- **截止**：2027-01-04T21:25:00Z
- **比赛页**：https://make.fun/bounty/best-curling-game-20261228-2125

## 游戏

Ember（你）对 Frost（Skip Maren 的 AI），打满 4 局（ends），每局每队 8 壶轮流投，锤壶（hammer，最后一壶）归上一局没得分的一方，空局锤壶不变。

- **瞄准**：鼠标定方向，虚线预览带 curl 弯曲；Q/E 选左旋/右旋。
- **重量**：按住空格或鼠标蓄力，松开投壶；1 定点（draw）、2 击打（takeout）、3 护卫（guard）预设重量。
- **扫冰**：壶滑动时按住 S 或晃鼠标扫冰——摩擦变小、滑得更远，线路被扫弯，壶后留下刷痕。
- **物理**：冰面摩擦、随减速增强的 curl、壶壶弹性碰撞、出界移除；只有离圆心最近的一队得分。
- **AI**：Maren 会看垒：你占圆心她击打，她领先两分且局末她放护卫，你放护卫她绕开定点。
- **画面**：俯视冰道、12/8/4 英尺圆垒、hog/tee/back 线、记分牌含每局比分与剩余壶数、解说词。

## 运行

```sh
node serve.ts        # 然后打开 http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` 把 `game/` 与 `screenshots/` 复制到输出目录并写出评委读的 `dossier.json`。截图是游戏自身 `?shot=start|play|end` 预设状态的真实渲染。
