# 今晚不许发芽

用考研英语词汇换取入场金币，在四条街道上种下守城的僵尸，拦住来捣乱的植物恶霸。竖屏，单机，支持 Android 和现代浏览器。游戏可离线运行，学习和战斗进度保存在本机。

[下载 Android 安装包](https://github.com/acter12/no-sprouts-tonight/releases/latest/download/no-sprouts-tonight.apk) · [下载离线网页](https://github.com/acter12/no-sprouts-tonight/releases/latest/download/no-sprouts-tonight.html) · [查看发布记录](https://github.com/acter12/no-sprouts-tonight/releases)

<p>
  <img src="docs/home.png" width="23%" alt="月光镇夜景与主菜单">
  <img src="docs/quiz.png" width="23%" alt="考研英语六选一">
  <img src="docs/draft.png" width="23%" alt="选六名守军">
  <img src="docs/battle.png" width="23%" alt="月蚀双王交战">
</p>

## 玩一局

- 每组 10 个词，英译中和中译英交替。六个选项来自同一词性。答错会显示正解，稍后换方向再考，后续轮次会抽取错词复习。
- 答对一组获得 10 金币和 2 星砂。一局消耗 10 金币。已付费的战斗可从营地续玩。
- 12 位守军中自选 6 位。观察三波来敌与天气，自行分配月光。点卡后点格子部署，同种叠放升星。战前撤回全额返还。
- 战中可调位、集火或给一路下号令。波间能重排阵型并换一张手牌。四章共 24 关，通关后可再挑战逆流、断粮和铁人。

### 词库

1,200 个考研英语阅读选词，含 400 个动词、400 个名词、350 个形容词和 50 个副词。释义取常见阅读语境中的一种用法。词库为本项目编选，未覆盖全部考试大纲，也未按真题频率排序。

## 从源码运行

需要 Python 3.9 或更新版本。生成独立网页后可用浏览器直接打开。

```sh
python3 assemble.py --offline no-sprouts-tonight.html
```

开发时也可启动仅供本机访问的服务器，在浏览器打开 [本地游戏](http://127.0.0.1:8000/)。

```sh
python3 assemble.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory assets
```

### 构建 Android

使用 Bash、JDK 17、Python 3、zip、Android SDK Platform 35 和 Build Tools 35.0.0。设置好 `JAVA_HOME` 和 `ANDROID_HOME` 后运行以下命令。

```sh
bash build.sh
```

构建会生成 `MoonRun.apk` 和同内容的 `今晚不许发芽.apk`。最低系统版本为 Android 7.0，需要支持现代 JavaScript 的系统 WebView。可以通过 `ANDROID_JAR` 和 `ANDROID_BUILD_TOOLS` 分别指定平台 JAR 和工具目录。

默认开发签名在本机生成。自有签名请通过环境变量 `KEYSTORE` 和 `KEYSTORE_PASS` 指定密钥库路径及密码。密钥和密码请勿提交到仓库。自行构建的签名与发行版不同，无法直接覆盖安装发行版。

### 测试

建议使用 Node.js 22 或更新版本，无需 npm 依赖。在仓库根目录运行以下命令。

```sh
python3 assemble.py
node test.cjs
node pilot8.cjs run=24
```

第一组测试覆盖词库、错词回访、学习进度迁移、战斗规则、触屏流程与三种自动对战策略。最后一条命令从空存档通过模拟触屏逐关游玩。测试程序使用词库作答，依照公开敌情和场上状态调整部署。脚本复跑结果不能代表真人首通率或手机帧率。

## 修改游戏

| 文件 | 内容 |
| --- | --- |
| `game.html`、`assemble.py` | 游戏主循环、触屏入口、页面组装 |
| `lexicon.js`、`words-*.tsv` | 出题与复习队列，每行用制表符分隔英文和释义，每 10 行为一个同词性干扰项池 |
| `campaign.js`、`ecology8.js`、`boss6.js` | 关卡编队、地形、敌军协作和首领技能 |
| `combat.js`、`command.js`、`scenery8.js` | 攻击结算、换防、集火和波次预览 |
| `zombies.js`、`plants.js`、`effects.js` | 角色绘制、动作和特效 |
| `story.js`、`town.js`、`score.js` | 剧情、养成与 Web Audio 音乐合成 |
| `Main.java`、`AndroidManifest.xml`、`build.sh` | Android WebView 容器及打包 |

修改源文件后重新运行 `python3 assemble.py`。生成的 `assets/index.html` 不纳入版本控制。更改词库顺序时，请同时更新 `lexicon.js` 中的词库版本标记和迁移测试。

## 许可证

本项目采用 [GNU General Public License v3.0](LICENSE)（SPDX `GPL-3.0-only`）。
