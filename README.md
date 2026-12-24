# Weirholt 简体中文汉化项目

面向在线文字 RPG **Weirholt**（<https://weirholt.com/>）的本地资料归档与 Tampermonkey 客户端汉化工程。

- 当前版本：**v1.0.24（reviewed）**
- GitHub：<https://github.com/LinLei0102/weirholt-zh>
- ScriptCat（脚本猫）：<https://scriptcat.org/zh-CN/script-show-page/9764>（脚本 ID `9764`）
- 直链安装：<https://raw.githubusercontent.com/LinLei0102/weirholt-zh/main/userscript/weirholt-zh.user.js>
- 汉化方式：Tampermonkey 用户脚本，在浏览器里做 DOM 文本替换与结构化内容渲染；不修改游戏服务器、不拦截网络请求
- 覆盖率：**可翻译语义单元 11922 / 11922 = 100%**
- 快照日期：2026-12-18；最近实机巡检：2026-12-24（Asia/Shanghai）

## 快速使用（Tampermonkey / ScriptCat）

1. 在浏览器中安装 **Tampermonkey**（篡改猴）或 **ScriptCat**（脚本猫）扩展。
2. 选择任意一种安装方式：
   - ScriptCat 脚本页：<https://scriptcat.org/zh-CN/script-show-page/9764>
   - 直链安装（raw）：<https://raw.githubusercontent.com/LinLei0102/weirholt-zh/main/userscript/weirholt-zh.user.js>
   - 本地文件：打开 [userscript/weirholt-zh.user.js](userscript/weirholt-zh.user.js)，把全文粘贴进新建脚本并保存，或在扩展管理页选择“导入”/直接打开该文件安装。
3. 访问 <https://weirholt.com/> 并刷新页面。导航、登录/注册、百科/更新日志和游戏内界面都会显示简体中文。
4. 在 Tampermonkey 的扩展菜单中可使用：
   - **切换中文 / 显示英文原文**：即时还原/恢复翻译
   - **重新扫描当前页面**：手动补扫
   - **查看汉化状态**：查看词条数、动态规则数和本次运行命中统计

脚本为单文件、自包含（约 531 KB，4339 个词条、75 条动态规则、138 条结构化更新日志），不依赖本地服务。支持 LiveView 动态渲染后的界面；输入框中的玩家输入和游戏命令不会被改写；只翻译 `placeholder`、`title`、`aria-label`、`aria-valuetext`、`alt` 与 `optgroup` 的 `label` 等展示用属性；原生 `window.confirm` 对话框只在显示前本地化消息，仍调用浏览器原生确认框并保持确认/取消结果，关闭中文时恢复英文。更新日志正文以结构化译文块渲染，可完整还原原文。

## 覆盖率（v1.0.24）

`node scripts/coverage` 的统计口径与结果（完整数据见 [extract/coverage-final.json](extract/coverage-final.json)）：

| 范围 | 覆盖 | 总量 |
|---|---:|---:|
| 物品名称 / 副标题 / 描述 | 723 / 723 / 723 | 723 件物品 |
| 任务名称 / 描述 / 发布者 / 地点 | 149 / 149 / 149 / 149 | 149 条任务 |
| 任务目标（asks） | 233 / 233 | 233 条 |
| 任务奖励（rewards） | 419 / 419 | 419 条 |
| 配方名称/需求/消耗/产出 | 324 / 324 | 81 条配方 × 4 字段 |
| 更新日志标题与内容块 | 138 / 138 条；260 / 260 块；481 / 481 列表项 | 138 条日志 |
| 卡牌图鉴/生物/套装文案 | 304 / 304（302 条翻译 + 2 条有意保留） | 304 条 |
| 动态注册/登录校验提示与提交按钮状态 | 10 / 10 | 8 条校验错误 + 2 条提交中按钮状态 |
| 动态游戏日志与实机房间文案 | 659 / 659 | 201 条实机捕获日志/房间文案 + 458 条派生模板变体 |
| 界面叶子字符串 | 6375 / 6375 有效覆盖 | 6375 条 |
| 可翻译展示属性（ARIA/title 等） | 435 / 435 有效覆盖 | 435 条 |

有效覆盖构成（叶子字符串）：

- 词典 + 动态规则 + 结构化组合规则直接覆盖：**5078 条**
- 由 138 条结构化更新日志内容覆盖：**1257 条**
- 有意保留的专名/用户名/键位/品牌名：**40 条**（如玩家名、排行榜用户名、`Ctrl+1`、`Enter`、`Discord`）
- 未覆盖：**0 条**

全部语义单元合计 **11922 / 11922（100%）**。因此“100%”指所有可翻译内容与展示字段均已本地化，或作为玩家名/键位/品牌名明确保留，而不是把任意字符串逐字替换成中文。

## 本地提取成果

```
site/raw/                         公开站点原始归档（约 65 MB、1464 个文件）
  pages/                          13 个公开页面/入口（登录、注册、百科首页、物品/配方/任务列表、更新日志及 4 个分类、robots.txt）
  items/                          723 个物品详情页完整 HTML（gzip 压缩）
  details/                        723 个物品详情侧栏 HTML 片段
  assets/css/ assets/js/          编译后的 CSS（363 KB）与 JS（161 KB）
  images/ favicon.ico             站点图标资源
site/authenticated/               本地研究账号登录后可访问的界面快照
  pages/                          角色选择、角色创建、角色详情、设置入口
  states/                         25 个游戏界面状态（HUD、排行榜、统计、传送、背包、角色、任务、技能循环、按键、显示、卡牌图鉴、仓库、狩猎、自动采集等）的 HTML、纯文本与截图
extract/
  manifest.json                   页面/资源哈希、字节数、提取计数、失败项
  coverage-final.json             语义覆盖率明细（100%）
  data/items.json                 723 件物品结构化详情
  data/recipes.json               81 条配方、10 个制作台
  data/quests.json                149 条任务（发布者、地点、描述、要求、奖励）
  data/changelog.json             138 条更新日志原文（分类、日期、标题、正文 HTML/纯文本）
  data/ui-strings-all.json        合并后的界面字符串资产（6375 条字符串 + 435 条属性）
  data/ui-strings-review.txt      待译清单（供继续维护）
  data/game-strings-review.txt    登录后界面逐状态文本清单
  data/game-strings-panel-diff.txt 面板新增文案清单
  data/game-log-messages.json     动态游戏日志实机捕获与同模板变体
  data/validation-strings.json    动态注册/登录校验与提交按钮文本清单
  final-summary.json              最终校验与覆盖率汇总
locales/
  zh-CN.json                      简体中文主词库（4311 个精确词条；另有 72 条动态规则）
  changelog-zh.json               138 条更新日志结构化译文块
  names-zh.json                   任务/地点/人物译名映射
userscript/
  weirholt-zh.user.js             可安装的 Tampermonkey 脚本（约 522 KB，自包含）
  weirholt-zh.core.js             运行时源文件（构建时注入词库）
work/
  translation-tasks/              8 个翻译子任务切片（物品 a/b/c、任务 a/b、更新日志 a/b/c）+ 卡牌任务
  translations/                   items-a/b/c.json、quests-b/a1/a2/af3.json、changelog-a/b/c.json、cards.json 等译文产物
  reviews/
    terminology-review.json       子智能体术语审校报告（33 项冲突、44 条词库增补）
    quality-review.json           子智能体质量审校报告（全量 723 物品+138 日志：1 high、10 medium、26 low）
    terminology-normalization.json 规范化与质量修复执行记录
    integration-report.json       全量合并校验与冲突记录
docs/                             术语表、翻译进度、使用说明
screenshots/                      登录页、游戏内、百科、更新日志汉化效果截图
```

### 提取范围说明

- **公开页面全量归档**：13 个入口页、723 个物品详情页、81 条配方、149 条任务、138 条更新日志，以及全部可获取静态资源。
- **物品详情**：`/wiki/items` 列表中的 723 个条目均逐个请求 `/wiki/items/<slug>`，保存完整页面（gzip）并抽取 `#item-detail` 侧栏为结构化 JSON，无残余失败项。
- **登录后界面**：为覆盖油猴脚本实际运行的游戏界面，注册了本地研究账号并创建 1 个 1 级战士角色，用于界面巡检、战斗/任务/采集/交易/制作等实机日志捕获，并抓取了 25 个界面初始状态。该账号与角色仅属于本次本地研究，不参与公开页面归档。
- **不是游戏数据包**：本地归档是站点公开内容与客户端可见界面的快照，不是服务器代码、数据库或可离线运行的游戏服务端。
- 站点 HTML 中有一个失效的哈希 favicon 引用返回 404，已记录为 `knownMissingOnOrigin`；实际存在并保存的是 `favicon.ico`、SVG favicon 和 apple-touch-icon。

## 质量审校与修复

翻译完成后由独立子智能体完成两套全量审校，并由主控合并规范化：

- **术语一致性审校**：检查 723 条物品与 138 条更新日志及现有词库，记录 33 项术语冲突并给出统一建议。已落地统一：Mender→疗伤者、Kindler→燃火者/燃火会、Outrider→游骑兵、First Brand→初烙、Likeness→拟像、Old Ninetines→老九叉、Black Wat→黑沃特、Ebbing→埃宾、Gyrth→格尔斯、GyrthWyrm→格尔斯龙、Hoarfrost→白霜、Hospice→安养院、Postern→边门、Marshal→元帅、Hythe→海港（王都港区）、Wyrm→龙兽、Wyrmkeeper→驯龙人、Wyrmmaster→御龙总管、Hartwood→牡鹿林、Beaver Pond→河狸池、The Sallow→苍柳河、Tarn Gate→暗湖关等。
- **翻译质量审校**：逐条对照全部 723 件物品与 138 条更新日志，共 37 条记录（1 high、10 medium、26 low）。**1 项 high 与 10 项 medium 均已修复**，并对 low 中影响术语统一的条目同步修正。
  - High：更新日志第 105 条“霜落谷/白霜帮”整项误换成“寒冰地窖”重复句 → 已恢复正确译文。
  - Medium：法师冰霜护甲冻结时长漏掉每阶成长、升温“前 5 层”歧义、92 个浑浊酊剂命名生硬、摆渡人双关、青铜锯“最咬木”、长隧道镐误译、Old Ninetines 误译与专名不统一、Fine 品质译名、gallery 误作“画廊”等 → 已修复/规范化。
- 质量审校的 low 条目属于可选的文风润色；其原始定位与建议保留在 [quality-review.json](work/reviews/quality-review.json)，术语依据见 [terminology-review.json](work/reviews/terminology-review.json) 与 [glossary.md](docs/glossary.md)。
- **v1.0.1 追加修复（动态校验提示）**：注册/登录表单的 LiveView 实时错误（非法用户名、用户名 3–20 字符限制、密码至少 8 字符、两次密码不一致、必填项为空、用户名已被占用、登录失败）此前仅在交互后动态出现，未进入初版静态字符串清单；现已全部加入词库/动态规则并新增浏览器回归测试，截图反馈的三条错误均已中文化。
- **v1.0.2 追加修复（提交中按钮与角色列表）**：注册中按钮 `Creating account...` → **注册中……**；登录中按钮 `Logging in...` → **登录中……**；角色选择页的等级/职业/地点组合改为递归翻译，`Level 1 Warrior · Hollowbrook` 现完整显示为 **1 级 战士 · 幽溪镇**。
- **v1.0.3 追加修复（动态游戏日志）**：实机消耗测试角色的技能点与属性点，捕获并本地化滚动日志模板：`Bash is now rank 2!` → **重击已升至第 2 阶！**；`Your Strength rises by 1.` → **你的力量提升了 1 点。**；`LinLei is standing here.` → **LinLei 站在这里。**。模板支持其他职业技能与六项属性变体，并补充角色面板的 `Respec` → **洗点**。
- **v1.0.4 扩展（战斗/掉落/升级/房间/NPC 日志）**：在本地测试角色上实际探索 Hollowbrook 与 Tamarack Reach、击杀红狐/雪鞋兔/云杉松鸡并升至 2 级，捕获 114 条日志与房间文案。新增模板覆盖：怪物出现/游荡/到达、选中目标、攻击、命中/暴击、未命中、技能使用与未命中、眩晕、怪物伤害（轻咬/啄/狠狠啄/踢）、击杀、经验获得、物品掉落（单件/多件）、收藏卡牌掉落、升级与点数提示。同步加入 20 个不重复房间名、20 条房间描述及 NPC 在场/对话/验敌文本，全部写入词库或动态规则。
- **v1.0.5 扩展（任务、交易、采集与制作面板）**：实机接取并交付任务、在玛塔商店买卖、在 Cold Creek 开采煤层，新增动态规则覆盖 `Quest accepted/complete`、`You receive … experience … gold`（含多件物品奖励）、`You buy/sell … for … gold`、`You need <技能> N to work this`、`You start <采集动作> the <节点>`、`You get N <材料>. (+N <技能> XP)`，以及制作面板的等级需求、材料进度、可制作数量、堆叠数量和通用制作日志模板。补齐任务面板、商店说明、交付台词、节点标题与采集技能需求等漏翻文案，共新增 72 个词条、10 条正则规则；动态日志校验扩展为 231/231，总语义单元 11494/11494。二次实机巡检补齐了 `Talk`（交谈）、`Accept`（接取）、`STOP / Stop gathering`（停止 / 停止采集）等操作按钮，以及 `Guildkeeperperson`（公会管理员）、`Marta 说` 称谓翻译、`Stations/Craft/People/Shop/Quest/Buy/Sell` 等房间与面板标签、商店对话引号与购买提示、制作/狩猎/角色提示、地图出口说明、卡牌图鉴中的生物与节点名称及卡牌描述；过滤玩家名、键位和命令后，实机页面英文残留为 0。进一步分析 `/exits`、`/look`、`/who`、`/inventory`、`/equipment`、`/skills`、`/spells`、`/group`、`/dungeon`、`/guilds` 以及停止/错误类命令的系统日志，补齐 `Exits: north, south, east, west.` 这类出口格式及 50 余条系统提示。`/help` 的命令参考原文单独保存为对照，不计入动态日志覆盖率。地图上的方向标签也已支持，例如 `West to Tamarack Reach` → **向西通往落叶松原**、`East to Hollowbrook` → **向东通往幽溪镇**、`South to The Low Road` → **向南通往低路**、`South to The Fair Field` → **向南通往集市广场**；服务器播报 `Samoura has reached level 13!` → **Samoura 已升至 13 级！**、`Aria has found a collectible card: Bull Moose!` → **Aria 发现了一张收藏卡牌：驼鹿！**；战斗日志中嵌套在 `.damage-number` span 内的伤害数字已支持整句翻译，保留原有数字样式与 `data-school`，伤害类型提示 `Physical damage` → **物理伤害**，并保持中英切换可逆。，覆盖 north/south/east/west/up/down 全部方向。

- **v1.0.6 扩展（熟练度提升、技能命中与狩猎解锁）**：针对实机截图中的 `Your Sword proficiency rises to 1 (+0.1%).`，新增动态日志捕获 `scripts/capture-proficiency-logs.mjs`（原始证据 `work/dynamic-capture/proficiency-logs.json`）。本轮 `locale` 新增 6 个精确术语（`Unarmed`、`Fire Damage`、`Holy Healing`、`Holy Damage`、`Poison Damage over Time`、`Poison Debuff`），补齐三类通用模板：任意熟练度名称的等级提升（武器、采集、制作、魔法）、`Your <技能> hits the <生物> for N damage.`（保留嵌套伤害数字 span 与提示）、`You have killed enough of the <生物> (N of N): you can hunt it now…`（狩猎解锁）。动态日志清单增至 **270/270**（193 条实机捕获 + 77 条派生变体），总语义单元 **11533/11533 = 100%**；验证测试增至 34 项并全绿。
- **v1.0.7 扩展（任务交付提示、已完成状态与 minimap 方向提示）**：针对截图中的定位图标 + `Hand in to Marta`，新增通用交付提示模板，支持 `Hand in to <NPC>`、小写 `hand in to <NPC>`、可选地点括号（如 `Old Ysolde (The Curio Stall)`）以及 `Done: hand in to <NPC>` 前缀。实机任务日志现显示 **交给玛塔** / **已完成：交给玛塔**，并补齐任务日志 `Completed` → **已完成**。同时修复 minimap 的 `title` 属性中 `<采集点/地名> (further this way)` 漏翻：现统一译为 **<名称>（沿此方向前往）**，多段组合与 `Leads south to … · … (further this way)` 可完整显示中文。新增回归探针 `scripts/probe-handin-tracker.mjs` 与 `work/trace-minimap.mjs`，实机复验 `handin-tracker.json` 中英文残留仅剩玩家名/键位/Discord，`minimap-title-trace.json` 中 121 个 minimap 标题在 600 ms 采样时英文残留为 0。词库增至 4093 条，动态日志与派生样例增至 **283/283**（193+90），总语义单元 **11546/11546 = 100%**；验证测试增至 38 项并全绿。
- **v1.0.8 扩展（动作栏下拉、角色/任务/装备筛选、计数短句与战斗语法）**：补齐动作栏帮助说明与底部按键提示；扩展属性观察支持 `optgroup[label]`（`Skills & spells` → **技能与法术**、`Food & potions` → **食物与药水**），并新增 `<物品> (×N)` 选项模板（`Baked Potato (×1)` → **烤马铃薯（×1）**），保留原生下拉和开关还原。角色/状态/装备筛选补齐 `Anyone/Show/Not completed/Not started/Pick a character first` 与 `Clear filters`，新增 `(lv N <职业>)` 选项模板（`Wayfareradte (lv 2 Warrior)` → **Wayfareradte（2 级 战士）**）；任务与装备计数支持完整句、单复数、零完成/全部完成及 LiveView 拆分文本节点（如 `56 items <span>Wayfareradte</span> can equip.` → **共 56 件物品， Wayfareradte 可装备。**）。战斗语法把 `viciously` 拆为独立可选副词，支持 `pecks/nips/kicks/bites`，修复 `Red Fox viciously轻咬你` 类混合输出，现输出 **赤狐狠狠轻咬你，造成 4 点伤害！**；嵌套伤害数字仍保留粗体、`data-school` 与 `title`。实机探针 `scripts/probe-v108-release.mjs`（`work/dynamic-capture/v108-release.json`）复验任务/装备筛选、动作栏弹层与实时熟练度日志 `Your Sword proficiency rises to 2 (+0.2%).` → **你的剑熟练度提升至 2（+0.2%）。**；旧版截图中的熟练度英文来自未更新的旧脚本缓存，v1.0.6 起的运行时已覆盖。词库增至 **4101** 条，动态日志派生清单增至 **312/312**（193+119），总语义单元 **11575/11575 = 100%**；验证测试增至 **44/44**。
- **v1.0.9 扩展（目标 HUD 战斗中状态、目标面板提示与移动端待选目标提示）**：针对战斗目标行 `Target: 雪鞋兔 (fighting)` 的残留英文，新增结构化 `translateTargetHud`：整句识别 `Target: <生物>` 与可选 `(fighting)` 状态，只重写 `.truncate` 内文字并保留 `.text-base-content` 生物名和 `.text-error` 状态 span 的类名/颜色，目标从待选→已选中→战斗中→停止后由 LiveView 局部更新时持续本地化。输出 **目标：雪鞋兔（战斗中）**、停止后回到 **无目标**；同时补齐目标面板的 `Level 1 (even match)` → **等级 1（势均力敌）**、进度条 `aria-valuetext="9 of 9 health"` → **生命 9/9**、`Ctrl+1 or Ctrl+Num1` → **Ctrl+1 或 Ctrl+Num1**，以及 `(fighting)` → **（战斗中）**、`fighting` → **战斗中**、`You are fighting this` → **你正在与它战斗**、`even match` → **势均力敌**。实机进一步暴露的移动端提示 `1 creature here, no target yet.` 也按单复数模板译为 **这里有 1 只生物，尚未选择目标。**，保留提示图标。`scripts/probe-target-hud.mjs` 的 `work/dynamic-capture/target-hud.json` 已同步留存原始/汉化页面证据：原始页覆盖 `No Target` / `Target: Snowshoe Hare` / `Target: Snowshoe Hare (fighting)`，汉化页覆盖 **无目标 / 目标：雪鞋兔 / 目标：雪鞋兔（战斗中）/ 停止后无目标**，移动端提示为中文，运行时 API 版本 1.0.9；采集脚本已对 LiveView 导航刷新和攻击点击时序做重试加固。词库增至 **4106** 条，动态日志与派生样例增至 **328/328**（193+135），总语义单元 **11591/11591 = 100%**；验证测试增至 **49/49**。
- **v1.0.10 扩展（物品/装备提示、背包工具与材料、技能循环条件、战斗统计与动作栏技能提示）**：针对新一批实机截图并对照登录页面的原始 DOM，补齐 49 个精确词条及相应模板/属性翻译：怪物鉴定 `A Snowshoe Hare (level 1). …` → **雪鞋兔（1 级）。半褐半白，正处在夏毛和冬毛的交替之中。**，穿脱装备日志 `You wear/remove the Leather Cap.` → **你穿上了/卸下了皮帽。**；装备详情 `Main hand · sword · two-handed · worn in your main hand` → **主手 · 剑 · 双手 · 装备在主手**、`Chest · worn in your chest · Warriors and Priests only` → **胸部 · 装备在胸部 · 仅限战士和牧师**，以及头部/脚部装备位置和 `Swing time` → **挥舞时间**；工具页 `Tool slots` / `Tools in your backpack` / `No spare tools. A smith sells them.` / `Unequip` / 工具等级 `Copper` → **工具栏位 / 背包里的工具 / 没有备用工具。铁匠有售。 / 卸下 / 铜**，材料页 `Loot` → **战利品**并补上 `Hare Pelt` → **野兔皮**；空背包 `Your backpack is empty.` → **你的背包是空的。**；聊天频道 `broadcast` → **广播**；技能循环 `Cast` / `Choose a skill or spell` / `Always, when it's ready.` / `Condition` → **施放 / 选择技能或法术 / 只要就绪就施放。 / 条件**，并补齐条件构造器的 `if`/`and`、观察对象、比较、数值、何种效果、上下移动与移除等标签、选项和属性；动作栏技能悬浮提示 `Bash: …` → **重击：…**（复用既有技能正文，仅当标题和正文都可译时按 `标签：正文` 组合）；伤害统计 `Nobody has healed anyone yet.` / `Nobody has been hurt yet.` → **还没有人治疗过任何人。/ 还没有人受到伤害。**，`Since the last reset` → **自上次重置以来**，`Damage done/taken · per second in brackets` → **造成的伤害/承受的伤害 · 括号内为每秒伤害**，行悬浮 `Name: 9 (2.0 per second)` → **Name：9（每秒 2.0）**，并对称覆盖治疗底注与汇总行。原始/汉化实机证据见 `work/dynamic-capture/v1010-raw.json`、`v1010-deep.json` 与 `v1010-release-overlay.json`；验证覆盖纯文本、真实 DOM 注入及关闭/重新开启的完整英文还原与再次中文化。词库增至 **4155** 条，动态日志与派生样例增至 **378/378**（193+185），总语义单元 **11641/11641 = 100%**；验证测试增至 **54/54**。

- **v1.0.11 扩展（公会/队伍引导、被动技能与效果、空状态提示、战斗冲锋与卷入）**：针对新截图并对照原始登录页与汉化覆盖层，补齐 25 个精确词条及相应模板：`You are not in a guild. Join or found one to share a guild strongroom.` → **你还没有加入公会。加入或创建公会，即可共用一个公会金库。**；队伍面板提示整句译为 **你不在队伍中。请选中一位冒险者并按“邀请”，或输入 invite <name>。**，新增 `translateGroupNotice` 保留命令 span 的 `text-stone-200` 样式与原始 HTML，LiveView 重新渲染或关闭/开启汉化时可还原并再次本地化。七项被动技能中补齐 `Sword Mastery` → **剑术精通**、`Outrage` → **盛怒**、`Battle Fervor` → **战斗狂热**、`Seasoned Fighter` → **老练战士**（既有 `连击`、`招架`、`反击`），并翻译全部描述、每阶效果与解锁状态：`Ready to unlock for an ability point` → **可花费 1 点技能点解锁**、`Needs an ability point` → **需要 1 点技能点**、`Unlock` → **解锁**；已学标签页空状态 `Nothing at its top rank yet. What you finish moves here.` → **还没有已达最高阶的能力。练满的能力会移到这里。**，详情占位 `Nothing selected.` → **尚未选择任何内容。**。战斗日志新增 `A Spruce Grouse charges in from the east!` → **云杉松鸡从东边冲了进来！**（覆盖 A/An/The、四正方向与上下、动态怪物名），`You're caught up in the fight! You can move again in 0.6s.` → **你被卷入了战斗！0.6 秒后才能再次移动。**（支持 `You are`、弯撇号、整数/小数秒），并对称支持单独出现的 `You can move again in Ns.` 与 `You're caught up in the fight!`。实机探针 `scripts/probe-v1011-release.mjs`（`work/dynamic-capture/v1011-release-overlay.json`，`errors: []`，运行时 `1.0.11`）验证公会/队伍面板、七项被动详情与已学空状态全部为中文，命令 `invite <name>` 原样保留；原始界面证据见 `work/dynamic-capture/v1011-nav.json`、`v1011-guild.json` 与 `v1011-double.json`。

- **v1.0.12 扩展（自动刷怪状态与日志、角色技能说明、NPC/死亡/任务界面、奖励汇总）**：对照新截图、原始登录页与汉化覆盖层，补齐 38 个精确词条及相应组合与日志模板。收获面板 `Clear` → **清除**，奖励拆句支持中点 `You receive 24 experience · 15 gold · 2 Bread` → **你获得了 24 点经验、15 金币与 2 面包。**；补齐自动刷怪开/关及徽标 `on`/`off` → **开/关**、开启/无可执行循环/关闭当前战斗的中英日志，实机验证 **自动刷怪 开** 与 **自动刷怪 关** 及可逆切换。角色面板补齐五项战士主动技能及其怒气/冷却消耗、完整说明与每阶效果：`Heroic Strike` → **英勇打击**、`War Cry` → **战吼**、`Adrenaline Rush` → **肾上腺素激增**、`Cleave` → **顺劈斩**、`Enraged Regeneration` → **狂怒再生**。NPC/任务/死亡界面补齐 `Old Ysolde:`、`You are dead`、`Returning in 30`、`Return to`、地点按钮、`The Pit of Waiting`、`Hell`、击杀/黑暗吞没/倒计时重返及房间描述；称谓与冒号栏位新增可译整句模板，奖励句容忍可选句号，错误攻击动词扩展为全小写动词通用模板（保留 `.damage-number` 样式并映射猞猁 `rakes` 等为中文）。任务下一步提示支持返回 NPC 的编号图标位置、有任务/暂无任务及地图标点说明；补齐 Jack Pine Ridge → **杰克松岭**、Keeper of the Clear Well → **清泉井守护者** 与居民对话。长任务卡对话、地点名等未在本次短时原始巡检随机出现的内容，由精确词条、纯文本断言及真实 DOM 注入/还原验证。

- **v1.0.13 扩展（区域地名全量审计、入侵提示与任务标记片段）**：回应 Tamarack Muskeg 与 `The Timber Wolf attacks you!` 的漏译反馈，先确认卡牌区域选择器 24 个主区域均已有译文，再结合原始登录页、raw 走图探针（`scripts/probe-v1013-roam.mjs`）与官方更新日志/任务/物品文本审计子地名，补齐 49 个地名及别名：`Tamarack Muskeg` → **落叶松苔沼**、`Frosted Clearing` → **霜覆空地**、`Beaver Pond` → **河狸池**、`Still Water` → **静水**、`The Burnt Stand` / `Burnt Stand` → **焦木林**、`Trapper's Cabin` → **捕兽者小屋**、`Drovers' Lane` → **赶牲口巷**，并覆盖雪原、旷野、燃烧海岸、灰烬荒原、国王猎道、偷猎者营地、炭窑场、各区域矿廊/水道/墓窟/大厅/安养院/浅滩等；`Pale Cave` 属生物名 `Pale Cave Cricket` 的一部分，未误作地名。新增 `mobAttackMsg` 处理 The/A/An 可选的主语 `X attacks you!` / `X attacks you.`：`The Timber Wolf attacks you!` → **森林狼攻击你！**、`A Red Fox attacks you.` → **赤狐攻击你。**。最终构建覆盖层探针 `scripts/probe-v1013-final.mjs`（`work/dynamic-capture/v1013-release-final.json`，`errors: []`，运行时 `1.0.13`，产物 SHA-256 核对一致）在实机地图上观察到 **落叶松苔沼、霜覆空地、河狸池、捕兽者小屋、焦木林** 全部中文，且全部 121 条可见 `title` 零英文残留；走图回放另实测带植物/矿物子项的整组译文。覆盖层审计还发现任务标记 `Marta's General Goods · A quest to hand in` → **玛塔杂货铺 · 有任务可交**，补充可复用片段 `A quest to hand in` → **有任务可交**、`A quest on offer` → **有可接任务**，可自动组合到 `Brannoc's Forge · A quest on offer` → **布拉诺克铁匠铺 · 有可接任务** 等任意可译商家。实机随机走图未触发怪物攻击日志与静水字幕，二者由原文/截图、精确词条、`translateCore` 断言及保留 `.text-red-300`/`.damage-number` 样式的真实 DOM 注入和开关还原验证。

- **v1.0.14 扩展（「下一步」提示全量审计、复活日志与灰烬荒原房间文案）**：针对三张新截图，对照原始站点与全部历史捕获，补齐 7 个精确词条。`A quest is under way.`（及无句号、`underway` 连写变体）→ **有任务正在进行中。**，并补 `A quest is ready to hand in.` → **有任务可以交付。** 的带句号变体。把「下一步」相关可译文案汇总为 16 种实测/模板形态：状态提示（进行中／可交付／现无任务）、NPC 就地提示（等待交付／有活儿／有可接地图任务）、返回交付提示（含／不含编号图标）及其人名参数化输出，全部由精确词条或 `translateCore` 模板覆盖；原始捕获到 3 种历史提示，新截图补齐进行中状态，其余同族由实机捕获语料与对照验证。补复活绿字 `Light floods back. You return to the land of the living.` → **光明重新涌现。你重返生者的世界。**；补灰烬荒原房间描写 `Grey ash drifts…` → **灰色的灰烬从余烬色的天空飘落。这里寸草不生，除了你，再无任何东西移动。**。标题 `Ashen Waste` 已在 v1.0.13 词库译为 **灰烬荒原**，本版在最终产物的真实页面注入测试中再次确认标题、父级／内层样式、复活日志与「下一步」面板均中文显示并可中英往返。

- **v1.0.15 扩展（任务进度日志全量审计、三类动作词族数字进度）**：回应反馈截图中橙色粗体 `环剥松林：击杀Porcupine 2/5` 的半译残留。核对 233 条任务目标（210 种唯一形态，仅 Bring / Slay / Talk to 三类动作）与 126 个唯一 Slay 目标，全部完整原始任务目标均已有整句译文；遗漏出在运行时 `labeledTipMsg → actMatch` 的参数用带进度计数的名词短语 `Porcupine 2/5` 未命中词典。`translateCore` 现识别尾部 `当前/总数`（容忍空白、可选 `!`/`.` 句末标点并转为中文标点），先译基础目标名，再把进度计数拼到完整动作短语之后：`The Girdled Pines: Slay Porcupine 2/5` → **环剥松林：击杀豪猪 2/5**，`The Pale Mother: Slay The Pale Mother 1/1!` → **苍白之母：击杀苍白之母 1/1！**，`Quills and Pelts: Bring Porcupine Quill 3/5.` → **尖刺与毛皮：带来豪猪刺 3/5。**，`Small Beer: Talk to Marta 1/1!` → **淡啤酒：与玛塔交谈 1/1！**；同时支持 Collect / Gather / Find / Use 的独立与带计数日志。补 11 个此前只能整句翻译、不能独立复用的名词：`Notched Stick` → **刻痕木棍**、`Ysane's Cup` → **伊珊之杯**、`Registry Seal` → **登记处印章**、`Osric's Lantern` → **奥斯里克的提灯**、`Osric's Ledger` → **奥斯里克的账簿**、`Ninetines' Antlers` → **老九叉的鹿角**、`Verderer's Badge` → **护林官徽章**、`The King's Iron` → **国王的烙铁**、`The Oldest Press` → **最古老的柜子**、`A Lantern` → **一盏灯笼**、`A Stone Seat` → **一张石椅**。最终产物在真实登录页面注入验证，保留橙色粗体与内层 span；本次未实际击杀豪猪触发原生进度行，原始句由截图与翻译组合确定，并采用真实页面 DOM 注入加关闭/开启往返验证。

- **v1.0.16 扩展（区域信息描写全量盘点与补齐、战斗/技能/生存信息同族修复）**：基于新截图，先确认区域信息卡的真实原始 DOM 为 `section#scene[aria-label="Where you are"]` 内的 `h2#scene-name` 与 `p#scene-description`（`title` 属性同文），再用原始未注入页面工具 `scripts/probe-v1016-{dom,step,explore,walk,wild,frontier}.mjs` 巡检 Hollowbrook、Tamarack Reach、低路与国王猎场，归档于 `work/dynamic-capture/v1016-*.json`。汇总历史捕获与新增原始房间共 **40 个唯一地点、40 条不同描写**：此前已有 22 条描写可译；本版新增 **18 条既有或新地点的缺失描写**翻译，并补 **3 个标题** `The Hart's Ford` → **雄鹿渡**、`The Mother's Pit` → **母亲之坑**、`The Pit's Rim` → **坑缘**。截图两处 `Jack Pine Ridge` → **瘦土上长着细瘦的松树。风从这里钻进来。**、`Frosted Clearing` → **枯草与柳兰的茎秆上，覆着一层白霜。** 均已补齐；同时翻译雪原/落叶松苔沼/焦木林/集市广场/赶牲口巷/东门/市政官之家/面包师之家/商人之家/旧登记处/教堂司事之家/布拉诺克铁匠铺及国王猎场诸厅的完整描写，全部 40/40 地点标题与描写在词库命中。**范围说明**：40 个是实际从原始页面或捕获 JSON 读到的地点，不等同于已穷尽整个游戏的每一间房；受等级与生存限制，未在本次原始巡检中进入的其他区域仍是覆盖空白，其标题多已由 v1.0.13 地名审计收录，但未读到的描写未凭空补写。
- **战斗、技能与生存日志**：补 `You don't have enough rage for Bash (it costs 10).` → **你的怒气不足，无法使用重击（需要 10 点）。**（模板支持 rage/mana/energy/focus 与可译技能名）、`Rotation saved: 1 rule.` → **技能循环已保存：1 条规则。**；鉴定补受伤状态 `The Red Fox is wounded. It should be easy.` → **赤狐受了伤。这应该很轻松。**、`The Spruce Grouse is barely standing. It should be easy.` → **云杉松鸡已经快站不稳了。这应该很轻松。**；出现提示 `A Snowshoe Hare appears.` → **雪鞋兔出现了。**；技能选项/悬浮 `Heroic Strike (skill)` → **英勇打击（技能）** 等六项通用 `(skill|spell|ability|food|potion)` 后缀模板，`You have learned Heroic Strike!` → **你已学会英勇打击！**，`Learned. 15 rage, instant. Rank 1/8.` → **已学会。15 怒气，瞬发。第 1 阶 / 共 8 阶。**；暴击 `Your Bash critically hits the Porcupine for 14 damage!` → **你的重击暴击了豪猪，造成 14 点伤害！**，并支持怪物暴击玩家，富文本伤害数字保留 `.damage-number`、粗体和 `title`；目标状态 `STUNNED` → **眩晕**（保留 CSS 大写）；任务完成提示 `The Girdled Pines is done: hand it in to Old Ysolde.` → **《环剥松林》已经完成：去找老伊索尔德交付。**；食物 `You consume the Bread and recover 30 health.` → **你吃下了面包，恢复了 30 点生命值。**、`You're still full (8.0s).` → **你还很饱（还需 8.0 秒）。**。
- **v1.0.16 验证与产物**：`scripts/test-validation.mjs` 增 `logT19` 的 21 条原始标题/描写映射、全部新模板纯文本断言与 `#wh-v116-wrap` 真实 DOM 注入，检查 18 个受影响地点的标题/描写保留 `font-bold text-stone-100` 与 `italic text-stone-400`、彩色日志、选择项、属性、眩晕徽标及嵌套暴击伤害，关闭后原始英文/节点恢复、再开启重新中文化；最终 **86/86 通过，0 页面错误**。串行 content **20/20**、userscript **16/16**、gamePanels **17/17**，`scripts/verify.mjs` **31 项通过，failed: []**。最终实机探针 `scripts/probe-v1016-release.mjs`（`work/dynamic-capture/v1016-release-overlay.json`，`capturedAt: 2026-12-19T13:38:41.854Z`，`errors: []`，`ok: true`）在同一登录角色原始页与最终产物覆盖层对照：位置 `13, 9`，原始 `Spruce Wood / Black spruce, close and dark, hung with old man's beard.` → 覆盖层 **云杉林 / 黑云杉密密匝匝，幽暗阴森，枝上垂着松萝。**，证明区域信息卡实机翻译；新地点卡与稀有日志在该真实页面注入后全部中文、开关往返正常（截图为 `v1016-overlay-{raw,actual,verification}.png`），不将注入项冒充原生随机触发。词库 4287 → **4311** 条（+24 = 18 条描写 + 3 个标题 + 3 个 Stunned 大小写形态），规则 72 条；派生动态样例新增 37 条，汇总 **593/593 = 193 条实机捕获 + 400 条派生**；语义覆盖 **11856/11856 = 100%**，叶子有效覆盖仍为 6375/6375（引擎/动态/组合 5081、结构化日志 1254、有意保留 40），属性 435/435。最终产物 **v1.0.16，534,522 字节，SHA-256 `2858b70ed49df72b4136f396438a1566bc88eb25e170db8e2feed95799e90e8f`**（`generatedAt: 2026-12-19T13:28:48.277Z`）。

- **v1.0.17 修复（原生确认框、蓝色兽皮名称、捕兽者小屋描写）**：针对三张新截图补齐运行时边界。`translateCore` 新增任务放弃与角色删除确认模板（放在通用 `Delete …` 规则之前，保留角色名原文），`locales/zh-CN.json` 补退款洗点、恢复默认快捷键、整包装入仓库三条原生确认文案，以及 `Lynx Pelt` → **猞猁皮** 与 `Trapper's Cabin` 的原始房间描写 → **屋里只有一间房，炉子已经冷了，墙上挂着撑皮木架。门边挂着一根刻痕木棍。**（地点标题原有译文 **捕兽者小屋** 不变）。脚本在 `document-start` 对页面 `window.confirm` 做透明包装：启用时只把待显示消息交给 `translateCore`，未知消息原样透传，再携带原参数调用浏览器原生 `confirm`；关闭中文或从菜单还原英文后显示原文，不改变确认/取消语义，不接管 `alert`/`prompt`，不改写按钮上的 `data-confirm` 源属性。当前明确盘点到的原生确认来源为：洗点退款、恢复默认快捷键、整包存入账号仓库、放弃任务（如 Empty Larder、Quills and Pelts）、删除角色（如 Wayfareradte、Aria）。
- **v1.0.17 验证与产物**：`scripts/test-validation.mjs` 新增 `logT20` 与 `#wh-v117-wrap` DOM 注入，检查 `Lynx Pelt` 的蓝色 `font-mono text-sky-300` 样式、捕兽者小屋标题/斜体描写的文字与样式，以及真实 `window.confirm` 在开启、关闭、重新开启时的原生对话框文本和未知消息透传，**93/93 通过，0 页面错误**；content **20/20**、userscript **16/16**、gamePanels **17/17** 串行回归通过，`scripts/verify.mjs` **31 项通过，failed: []**。实机探针 `scripts/probe-v1017-release.mjs` 在原始页与已加载产物的页面分别打开真实角色面板并点击 `#respec-button`，记录英文原文与中文确认框，全部对话框均取消、未接受任何洗点；证据为 `work/dynamic-capture/v1017-release-overlay.json` 与 `v1017-release-{raw-character,overlay-character,overlay-zh,overlay-en}.png`。同次探针中烤肉/采集掉落才会自然出现的蓝色 `Lynx Pelt` 与旅行后才出现的捕兽者小屋卡片是在真实已加载页面上**注入 DOM** 验证（并非自然触发掉落或旅行），并验证关闭后英文及样式原样恢复、重开后再中文化。

- **v1.0.18 修复（小数秒眩晕日志与冠词命名生物）**：针对新截图中橙色战斗日志 `The Porcupine is stunned for 2.5s!` 仍为英文，定位到既有模板 `/^The (.+) is stunned for (\d+)s!$/` 仅接受整数秒。核心脚本与覆盖率镜像同步改为捕获 `(\d+(?:\.\d+)?)`，保留原始数字文本，沿用已有句式输出：截图原文 → **豪猪被眩晕了 2.5 秒！**；同族 `1.5s`、`0.5s`、`1.0s`、`1.25s` 与既有整数秒均覆盖，不改变标点、颜色或日志子节点。新增回归同时发现：带定冠词的命名生物在日志中去掉 `The` 后，`mobZh` 只查 `Pale Mother` 会退回英文；现改为直接词典未命中时再回退查找 `The ` + 名称，使 `The Pale Mother is stunned for 2.5s!` → **苍白之母被眩晕了 2.5 秒！**，并同步改善其他共享该解析器的命名生物战斗日志。本版不新增词库条目（仍 4316 条），只扩充模板数值范围与复用已有词典。
- **v1.0.18 验证与产物**：`scripts/test-validation.mjs` 新增 `logT21`，覆盖 2.5/1.5/0.5/1.0/1.25 秒、命名生物与整数回归；注入 `#wh-v118-wrap` 的四条 `text-amber-300` 日志验证外层 class、包裹 `<span>` 与纯文本两种结构、关闭恢复英文、重开再次中文化，最终 **96/96 通过，0 页面错误**。串行 content **20/20**、userscript **16/16**、gamePanels **17/17**（首次旋转面板未打开，重跑通过），`scripts/verify.mjs` **31 项通过，failed: []**。派生动态样例由 409 增至 **413**，汇总 **606 = 193 实机捕获 + 413 派生**，语义覆盖 **11869/11869 = 100%**，词库 4316 / 规则 72 / 更新日志 138 均不变。实机探针 `scripts/probe-v1018-release.mjs`（`work/dynamic-capture/v1018-release-overlay.json`，`capturedAt: 2026-12-19T14:27:02.333Z`，`ok: true`，`errors: []`）在登录角色原始页与加载最终产物的页面校验：原始页无覆盖层且注入文本保持英文，真实覆盖层 API 版本 1.0.18，7 条样式化眩晕日志全部中文、`text-amber-300` 与计算颜色/字号/字重一致，关闭还原英文、重开恢复中文（截图 `v1018-release-{raw,overlay-zh,overlay-en,overlay-rezh}.png`）。**证据边界**：本次未在实机战斗中自然触发小数秒眩晕；两边日志均为真实页面上的 DOM 注入，不冒充原生随机触发。最终产物 v1.0.18，**536,941 字节**，SHA-256 `ff7d55fe86b1a66f8ec5d4d3d21983669faf797379a5fac95f34fb7920d8b272`。

- **v1.0.19 修复（自动刷怪双姿态提示、still-on 警告与攻击状态）**：针对截图中的天蓝色日志 `Auto-grind is still on (aggressive). Type /auto off to stop.` 未翻译，新增精确词条覆盖截图原文 → **自动刷怪仍在开启（进攻姿态）。输入 /auto off 即可停止。**，并补齐同族 `(defensive)` 与无括号变体。实机原始页探针同时发现游戏更新双姿态后的一整族自动刷怪提示仍未收录：`Auto-grind is aggressive: you fight whatever is in the room with you.` → **自动刷怪处于进攻姿态：你会与房间里的任何生物战斗。**、`Auto-grind is defensive: you only fight what attacks you.` → **自动刷怪处于防御姿态：你只会与攻击你的生物战斗。**、`Auto-grind is on: you only fight what attacks you.` → **自动刷怪已开启：你只会与攻击你的生物战斗。**，以及 `Auto-grind is already on/off/aggressive/defensive.` 四条“已经……”提示和 `/stop` 无目标时的 `You aren't attacking anything.` → **你没有在攻击任何目标。**。词库由 4316 增至 **4327** 条（+11，规则仍 72 条）；`extract/data/game-log-messages.json` 收录 8 条实机捕获 + 11 条派生样例，动态清单 **625/625 = 201 条实机捕获/房间文案 + 424 条派生样例**，总语义单元 **11888/11888 = 100%**。`scripts/test-validation.mjs` 新增 `logT22` 纯文本断言与 `#wh-v119-wrap` 真实 DOM 注入（保留 `text-sky-300` / `text-stone-200` / `whitespace-pre-wrap` 类、内层 `<span>` 与关闭恢复英文/重开再中文化），最终 **99/99 通过，0 页面错误**。实机探针 `scripts/probe-v1019-release.mjs`（`work/dynamic-capture/v1019-release-overlay.json`，`ok: true`，`errors: []`，`capturedAt: 2026-12-20` 本次运行）分别在原始页与加载最终产物的真实页面执行 `/auto`、`/auto on`、`/auto off`、`/auto aggressive`、`/auto defensive`、`/stop` 及姿态/自动刷怪按钮切换，覆盖全部 10 类实机命令日志，覆盖层全部中文、关闭后还原英文、重开重新中文化，退出时自动刷怪恢复为关闭；截图中的 still-on 行未在本次探针中自然触发，以两侧真实页面 DOM 注入 + 样式/开关往返验证，并如实记录为注入证据。最终产物 **v1.0.19，538,083 字节**，SHA-256 `32b1300ea51a82f750c8990336a15edf1992848df39c1458f78a209fc70a06c1`。

- **v1.0.20 修复（「下一步」交付提示的问号占位与不可见字符地图标记）**：针对新截图中「下一步」栏的 `回到Brannoc (the 7 on the map)那里交付任务。` 残留英文，定位到 `questBackHint` 模板只接受数字标记 `(\d+)`，遇到游戏新出现的 `?` 未解析标记（实机原始页：`Go back to Marta (the ? on the map) to hand in a quest.`）或括号内零宽字符时，会把 `Brannoc (the ? on the map)` 整段当成 NPC 名保留。本版将核心脚本与覆盖率镜像同步改为接受任意括号标记：数字 → **回到布拉诺克那里（地图上的 7 号标记）交付任务。**，`?` → **回到布拉诺克那里（地图上的标记）交付任务。**，无括号仍为 **回到布拉诺克那里交付任务。**；并在 `normalizeSpace` 中剔除零宽/不可见格式字符（`\u200b-\u200d\u2060\ufeff\u00ad`）。实机探针 `scripts/probe-v1020-release.mjs` 在原始页与覆盖层分别打开真实页面：原始 `Go back to Marta (the ? on the map) to hand in a quest.` / `Next` → 覆盖层 **回到玛塔那里（地图上的标记）交付任务。** / **下一步**，并在真实页面注入 `Brannoc` 的数字 7、`?` 与夹带零宽空格三种变体，确认 class 保留、关闭还原英文、重开再次中文化（`work/dynamic-capture/v1020-release-overlay.json`，`ok: true`、`errors: []`，截图 `v1020-next-step-zh.png`）。词库 4327 条、规则 72 条不变；派生动态样例 +3 至 **628 = 201 实机捕获 + 427 派生**，语义覆盖 **11891/11891 = 100%**；`test-validation.mjs` 增至 **102/102 通过，0 页面错误**。最终产物 **v1.0.20，538,294 字节**，SHA-256 `9dd7d521ba93c509b3cf46416d66d3c07681c2beabcd9d9aafa3418b23acc60b`。

- **v1.0.21 修复（任务对白、场景名、生物描述、空装备槽位、饱食提示、采集经验/打断/返回与采集进度条提示）**：针对用户一次性给出的 9 张截图补漏翻。新增精确词条：`Old Ysolde` 任务完成对白 → **树会自己结疤的，亲爱的。樵夫会很高兴的。拿着这个，这本来是那片林子会让他们损失的数目。**、`Brannoc` 对白 → **不错，够尖。给，你不在的时候我做了这副。反正也没别人可送。**、`Aspen Stand` → **白杨林**、`A Timber Wolf` 描述 → **一头大灰狼，因寒冬将至而身形消瘦。它并非独自一只。**、`Gather bar` 提示与标签 → **采集进度条：每次行动在进度条蓄满时产出。战斗会暂停它；离开房间则会中止它。** / **采集进度条**。动态规则补齐：`Nothing worn in your <slot> slot` 槽位名翻译（→ **手部装备栏为空** 等，修复原规则只翻 `hands` 后残留英文槽位名）、`<speaker>: "<quote>"` 冒号引号整句对白、`You're already in fine shape. Save the <food> for later.` → **你的状态已经很好。把面包留到以后吧。**、`<proficiency> XP (+/-N)` → **挖掘 经验 +1**、`The fight interrupts your <node> work.` → **战斗打断了你的泥土坑采集工作。**、`You go back to the <node>.` → **你回到了泥土坑。**；同时收紧 `actMatch` 动词模板，未命中目标名时短路返回 `null`，避免把 `Gather bar: …` 误拼成「采集bar: …」。实机探针 `scripts/probe-v1021-release.mjs` 在真实页面打开任务面板读取 Old Ysolde 对白，原始页与覆盖层对照确认 **老伊索尔德：“法杖、小玩意儿……”** 样式保留，并在真实覆盖层页面注入其余 9 类文本验证译文、class 与开关往返（`work/dynamic-capture/v1021-release-overlay.json`，`ok: true`、`errors: []`）。词库 4327 → **4333 条**（+6），规则仍 72 条；派生动态样例 +20 至 **648 = 201 实机捕获 + 447 派生**，语义覆盖 **11911/11911 = 100%**；`test-validation.mjs` 增至 **105/105 通过，0 页面错误**。最终产物 **v1.0.21，541,523 字节**，SHA-256 `af8c3d7338291024b5962340fa7df4465ba8bb4e82be9425b06cf7671d41aabe`。

- **v1.0.22 发布（GitHub 仓库、ScriptCat 上架与自动同步）**：脚本头部新增 `@homepageURL` / `@supportURL` / `@updateURL` / `@downloadURL`（均指向 `https://raw.githubusercontent.com/LinLei0102/weirholt-zh/main/userscript/weirholt-zh.user.js`）/ `@icon`（复用游戏 `apple-touch-icon` PNG 直链）/ `@license MIT`，并在 `scripts/verify.mjs` 中校验这些元数据。项目已推送到公开仓库 <https://github.com/LinLei0102/weirholt-zh>，脚本猫条目 ID `9764`（<https://scriptcat.org/zh-CN/script-show-page/9764>），同步地址绑定到本仓库 raw 直链并设置 `sync_mode: 1`（自动）。发布工具链：`tools/scriptcat-sync.mjs`（从 Skill 文档读 Key、比对远程版本后 `PUT /api/v2/scripts/9764/code`，日志打码）、`tools/pre-commit.mjs` / `tools/pre-push.mjs`（`.githooks`：提交前校验构建哈希、版本号与语法，推送 `main` 且脚本有变动时自动同步）、`.github/workflows/release-sync.yml`（云端用仓库 Secret `SCRIPT_CAT_KEY` 同步）。词库 4333 条、规则 72 条、语义覆盖 11911/11911 = 100% 不变；`verify.mjs` 31 项通过。最终产物 **v1.0.22，541,994 字节**，SHA-256 `a2becc52236019bec090a4c0d634f6070730d9baa0fe95f18d7cd7185b220647`（`generatedAt: 2026-12-20T08:04:59.552Z`）。

- **v1.0.24 补漏翻（角色表「技能与法术」技能名、消耗与描述）**：针对截图中角色表技能详情的英文残留，`Staff Strike` → **法杖打击**、`Meditate` → **冥想**、`A quick blow with your staff for 120% weapon damage.` → **用法杖快速一击，造成 120% 武器伤害。**、`no mana · Instant · 6s cooldown` → **无法力 · 瞬发 · 6 秒冷却**。新增 `staff-quick-blow` 规则支持按阶位变化的百分比伤害描述；核心脚本与覆盖率镜像同步新增 `abilityMetaPartZh`，通用处理 `消耗 · 瞬发/施法 · 冷却` 的 ` · ` 分隔元信息（大小写不敏感，与既有「N 秒冷却」口径一致），避免 `Instant` 大写或新数值导致整行漏翻。实机探针 `scripts/probe-v1024-release.mjs` 在真实角色表确认「重击」详情汉化，并以截图同结构 DOM 注入验证译文、class 保留与开关往返（`work/dynamic-capture/v1024-release-overlay.json`，5 项全真）。词库 4335 → **4339 条**（+4），规则 74 → **75 条**（+1）；派生动态样例 +7 至 **659 = 201 实机捕获 + 458 派生**，语义覆盖 **11922/11922 = 100%**；`test-validation.mjs` 增至 **111/111 通过，0 页面错误**。最终产物 **v1.0.24，543,690 字节**，SHA-256 `ebf6dd3be21296f5159e752afccb78111ccb88eb83c989c19b90611b3131546f`。

- **v1.0.23 补漏翻（重新登录欢迎提示）**：针对截图中蓝色提示条 `Welcome back!` 未翻译，词库新增 `Welcome back!` → **欢迎回来！** 与 `Welcome back` → **欢迎回来**，并新增两条动态规则 `welcome-back-player-bang` / `welcome-back-player-dot`，把 `Welcome back, <name>!` / `Welcome back, <name>.` 统一译为 **欢迎回来，<name>！** / **欢迎回来，<name>。**。实机探针 `scripts/probe-v1023-release.mjs` 在真实覆盖层页面注入同结构蓝色 alert（保留 `svg` 图标与 class）验证译文、英文还原与重开中文化全部通过（`work/dynamic-capture/v1023-release-overlay.json`，`ok: true`）。词库 4333 → **4335 条**（+2），规则 72 → **74 条**（+2）；派生动态样例 +4 至 **652 = 201 实机捕获 + 451 派生**，语义覆盖 **11915/11915 = 100%**；`test-validation.mjs` 增至 **108/108 通过，0 页面错误**。最终产物 **v1.0.23，542,265 字节**，SHA-256 `cc86af42ed5acd20f03111d24995377c2de0a34dd49c4ad658cd5a373245f757`（`generatedAt: 2026-12-23T06:58:13.039Z`）。

## 测试状态（2026-12-24）

- `extract/userscript-test-report.json`：**16/16 通过，0 个页面错误**；覆盖匿名登录页、标题/导航/表单、主 HUD、动态打开背包、服务端推送聊天日志、关闭还原英文、重新开启、723 物品大型百科页。
- `extract/game-panel-test-report.json`：**17/17 通过，0 个页面错误**；覆盖排行榜、统计、传送、背包、角色、任务日志、技能循环、按键绑定、显示设置、卡牌图鉴、仓库、狩猎、自动采集、公会/效果页签、技能提示、角色创建页。
- `extract/content-test-report.json`：**20/20 通过，0 个页面错误**；覆盖 723 物品列表、物品详情、149 任务、81 配方、138 条更新日志全文与日期、关闭/恢复原文、分类筛选视图。
- `extract/validation-test-report.json`：**111/111 通过，0 个页面错误**；v1.0.24 新增 `Staff Strike` / `Meditate` / `no mana · Instant · 6s cooldown` / `A quick blow with your staff for 120% weapon damage.` 及派生变体的纯文本断言，以及 `#wh-v124-wrap` 角色表技能详情 DOM 注入（保留 class）的译文、英文还原与重开中文化断言；v1.0.23 新增 `Welcome back!` / `Welcome back` / `Welcome back, <name>!` / `Welcome back, <name>.` 的纯文本断言，以及 `#wh-v123-wrap` 蓝色 alert 提示条 DOM 注入（保留 `svg` 图标与 class）的译文、英文还原与重开中文化断言；v1.0.21 新增任务完成对白（`Old Ysolde`/`Brannoc`）、`Aspen Stand`、`Timber Wolf` 描述、`hands` 空槽位、饱食留食提示、`Digging XP`、采集打断/返回与 `Gather bar` tooltip 的纯文本断言，以及 `#wh-v121-wrap` 真实 DOM 注入（对白两节点、标题、生物描述、各日志 class 与 `title` 属性）的 class 保留、英文还原与重开中文化断言；v1.0.20 新增「下一步」交付提示的 `?` 占位、数字 7、无括号与 `Brannoc`/`Marta` 参数化断言，以及 `#wh-v120-wrap` 真实 DOM 注入（`Next` 标签、`?` 标记、数字 7、夹带零宽空格的标记）的 class 保留、英文还原与重开中文化断言；v1.0.19 新增自动刷怪双姿态提示、still-on 警告、already 状态与无目标 `/stop` 状态的纯文本断言，以及 `#wh-v119-wrap` 注入后日志类/内层 `<span>` 保留、关闭英文还原与重开中文化的往返断言；v1.0.18 新增小数秒眩晕时长、命名生物冠词回退、整数回归，以及注入彩色日志的 class/子节点保留和关闭/重开往返断言；覆盖注册/登录全部动态提示、注册中……/登录中……按钮状态、角色列表等级职业地点标签，以及实机捕获与动态注入的阶位提升、属性提升、战斗伤害、怪物伤害、击杀、经验、掉落、卡牌掉落、升级、房间描述、NPC 对话、任务接取/完成、奖励发放、商店买卖、采集开始/结算、制作面板与制作日志模板，以及 NPC 称谓、房间标签、商店/制作/狩猎/地图提示、卡牌图鉴文案，以及出口、在线名单、背包/装备、技能、队伍、地下城、公会排行和各类命令错误提示；v1.0.17 新增原生 `confirm` 的洗点/快捷键/仓库/放弃任务/删除角色译文、未知消息透传、关闭英文与重开恢复，以及蓝色 `Lynx Pelt` 和捕兽者小屋标题/描写的 DOM 注入与样式恢复断言；并覆盖 `damage-number` 嵌套伤害数字的混合 DOM 日志翻译与开关恢复；v1.0.6 新增熟练度提升（武器/采集/制作/魔法）、技能命中（含嵌套伤害数字）与狩猎解锁的实机断言、动态注入断言和富 DOM 伤害 span 保留断言；v1.0.7 新增任务交付提示（6 种输入）、`Completed` 状态大小写、minimap 4 种组合的纯文本断言，以及带定位图标 span 的交付提示、`Completed` 状态节点与 minimap `title` 属性的实机动态注入断言；v1.0.8 新增角色/任务筛选、`(lv N 职业)` 选项、动作栏说明与堆叠选项、`viciously nips` 富 DOM 伤害日志、任务/物品计数完整与拆句变体、真实 DOM 注入及 optgroup `label`/计数文本的开关还原断言；v1.0.9 新增目标 HUD 的 `Target: … (fighting)` 整句、纯括号战斗状态、`Level N (matchup)` 提示、`N of M health`、快捷键别名、拆分 span 样式保留、`aria-valuetext` 与移动端 `N creature(s) here, no target yet.` 单复数断言，并在真实 DOM 注入中验证中英切换后样式/图标/属性完整还原与再次本地化。v1.0.10 新增鉴定/穿脱装备日志、装备位置与职业限制属性、`Swing time`、工具栏位/背包/卸下/空状态与材料 `Hare Pelt`、频道 `broadcast`、技能循环规则/条件构造器及效果选择、动作栏 `Bash: …` 完整悬浮提示、伤害统计空状态/底注/行标题与治疗对称项的 `translateCore` 断言，以及真实 DOM 注入、英文原文/属性完整恢复和二次本地化断言；同时加固 `scripts/test-game-panels.mjs` 的面板打开重试，消除 LiveView 响应较慢导致的瞬时误报；v1.0.11 新增公会金库引导、带 `invite <name>` span 的队伍提示、战斗冲锋/卷入整句与拆句、七项被动名称/说明/每阶效果、解锁状态与两处空状态提示的纯文本断言，以及真实 DOM 注入、英文原文与 span 样式完整还原、二次本地化断言；v1.0.12 新增任务奖励与 NPC 称谓/对话、自动刷怪开关状态及中英日志、死亡倒计时/返回地点/冥界文案、任务提示与错误攻击动词的纯文本断言，并验证真实 DOM 注入后英文原文完整恢复、徽标 `on`/`off` 与奖励分隔符等再次本地化；v1.0.13 新增全部 49 个新地名的 `translateCore` 对照、含/不含冠词与两类句末标点的怪物入侵句、产物任务标记片段及商家的纯文本断言，并以真实 DOM 注入验证区域标题/入侵日志保留原有节点与样式、任务 `title`/文本在英文还原与二次本地化间往返；v1.0.14 新增 `logT17` 对任务进行中状态、`underway` 连写、带/不带句号的交付提示、复活绿字与灰烬荒原标题/描写的直接断言，并在真实页面注入完整 Next-step 面板、12 种同族提示及房间/复活日志，验证标题与文本、图标、`role=status` 及颜色样式保留，关闭时英文原文完整恢复、再开启重新中文化；v1.0.15 新增 `logT18` 对任务进度日志的原始截图句、三类任务动作、四类扩展动作、独立动作、首尾标点、空白计数及 11 个新增基础名词作纯文本断言，并在真实 DOM 注入 `#wh-v115-wrap` 的 Slay / Bring / Talk to 彩色日志及 Collect / Gather / Find / Use 行，验证计数与句末标点位置、橙色粗体/琥珀色/翠绿色/天蓝色类名与标题内层 span 保留，关闭后完整恢复英文结构与文本，再开启重新中文化；v1.0.16 新增 `logT19` 对资源不足错误、技能保存、受伤/濒危鉴定、出现、技能类型选项、学习与页脚、暴击/怪物暴击、任务完成、进食/饱腹、眩晕及 21 项原始地点标题/描写作纯文本断言，并以 `#wh-v116-wrap` 真实 DOM 注入核对全部输出、彩色类名、嵌套伤害数字、六项技能选项及 API 还原/再本地化。
- `node scripts/verify.mjs`：**31 项结构/覆盖率/构建/测试报告校验全部通过**；语义覆盖率 **11922/11922 = 100%**。

## 发布与 ScriptCat 自动同步

- 仓库：<https://github.com/LinLei0102/weirholt-zh>（公开，`main` 分支）
- 脚本猫条目：ID `9764`，主页 <https://scriptcat.org/zh-CN/script-show-page/9764>
- 同步设置：`sync_url` = 本仓库 `userscript/weirholt-zh.user.js` raw 直链，`sync_mode = 1`（自动），说明页取自 `tools/scriptcat-content.md` raw 直链。
- 本地钩子：`git config core.hooksPath .githooks` 已启用；`pre-commit` 校验 `@version`、内嵌版本、`package.json`、`locales/zh-CN.json`、`build-info.json` 哈希与 `node --check`；`pre-push` 仅在 `main` 且 `userscript/weirholt-zh.user.js` 有变化时调用 `tools/scriptcat-sync.mjs`。
- 云端同步：`.github/workflows/release-sync.yml` 在脚本文件/说明/同步工具变动时用仓库 Secret `SCRIPT_CAT_KEY` 调用同一脚本，`concurrency` 串行防并发覆盖。Key 不写入任何入库文件；本地脚本优先读环境变量 `SCRIPT_CAT_KEY`，未设置时从本机 `game-localization` Skill 的发布手册读取。
- 手动补发：`node tools/scriptcat-sync.mjs`（远程已是当前版本会跳过；`SCRIPT_CAT_CHANGELOG` 可自定义更新说明）。

## 继续维护

词库以 [locales/zh-CN.json](locales/zh-CN.json) 为唯一数据源，更新日志以 [locales/changelog-zh.json](locales/changelog-zh.json) 为源。常用命令：

```bash
node scripts/login.mjs                 # 本地研究账号会话过期时刷新 private/session.json
node scripts/extract-public-fast.mjs   # 复用已下载页面，仅补抓缺失文件并重建结构化数据
node scripts/build-inventory.mjs       # 重新生成界面字符串清单与待译列表
node scripts/normalize-terminology.mjs # 应用术语规范/质量修复（幂等，可重复执行）
node scripts/semantic-coverage.mjs     # 重新计算语义覆盖率并写入 extract/coverage-final.json
node scripts/build-userscript.mjs      # 把 locales + changelog pack + core 编译成 .user.js
node scripts/verify.mjs                # 归档/词库/覆盖率/构建哈希/测试报告一致性校验
node scripts/test-userscript.mjs       # 登录页 + 主 HUD + 动态背包 + 开关 + 大页面
node scripts/test-game-panels.mjs      # 17 个游戏面板/页面的逐项中文检查
node scripts/test-content.mjs          # 物品/任务/配方/更新日志内容页检查
node scripts/test-validation.mjs       # 注册/登录动态校验错误提示检查
node scripts/capture-proficiency-logs.mjs # 实机捕获熟练度提升日志与原始 DOM（需本地研究角色）
node scripts/probe-proficiency-sheet.mjs  # 读取角色面板中的熟练度标签
```

修改词库或翻译源文件后，先 `node scripts/integrate-translations.mjs`（非 `--partial`）再 `node scripts/normalize-terminology.mjs`，随后重新构建并运行测试。若运行时发现新文案，先查 `extract/data/ui-strings-all.json` 的原文与来源，再更新词库/规则或内容 JSON；不要在 `userscript/weirholt-zh.user.js` 中手工编辑已构建文件。

## 目录与本地文件

- `private/`：本地研究账号凭据、会话 cookie 与测试角色信息。**仅限本地使用，不要提交或发送给他人。** 已列入 `.gitignore`。
- `node_modules/`：提取/构建/测试依赖（cheerio、playwright-core）；已列入 `.gitignore`。
- `work/`：翻译任务切片、子智能体译文产物与审校报告，可复查翻译来源与审校结论。
- `screenshots/`：验证用截图，可直接打开查看实际效果。

> 汉化是浏览器端展示层替换；游戏版本更新后如出现新文案，按上述流程补词库/规则或内容块并重新构建即可。
