# 极限共鸣 · Apex Sync

机娘赛车策略原型。直接打开 workshop.html 进入骰面改造模式，或打开 index.html 使用上次的模式。离线运行，无需构建。推荐桌面版 Edge 或 Chrome。

## 设计与开发

[玩法设计目录](docs/README.md) · [决策核对表](docs/10-audit.md) · [交锋 Demo 验收](docs/08-validation.md)

下文记录首版原型的实际操作。新交锋和养成规则以设计目录为准，尚未在本次文档更新中实现。

## 试玩

1. 选择白夜或赤羽，在骰面工坊选择配件，再点击目标骰。原厂面固定，取下配件可还原。
2. 点击试骰测试目标，或选择出发。数字 1 和 2 切换固定朝向的全景和跟随，空格暂停。
3. 三圈八车。每圈最多一次关键抢位，满足条件直接进入对决。普通超车不中断行驶。
4. 点击骰子保留，其他骰子可重投一次。匹配赛段动作的骰子按点数相加，进攻须超过对手，守线平分即胜。

## 开发与测试

运行时使用浏览器 Canvas、JavaScript 和本地美术资源。engine.js 负责速度、交锋与排名，traffic.js 处理走线与碰撞，effects.js 和 overhead.js 负责俯视演出，faces.js 定义骰面、配件、对手目标与结算。prototype 归档早期原型，不参与当前游戏。

Windows 下安装 Node.js 和 Edge 后在项目目录运行以下命令。测试脚本默认使用 Edge 的标准安装路径。

```powershell
npm install
npm test
```

主要测试包括骰面穷举、工坊装卸、抢位次数、车身重叠与回退检查。截图输出到 checks。其他实验模式见 action-test.cjs、draft-test.cjs 和 smoke.cjs。

图标许可见 lucide-LICENSE.txt。后续计划见 TODO.md。
