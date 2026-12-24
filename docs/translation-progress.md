# 翻译进度与质量报告

更新时间：2026-12-24（Asia/Shanghai）  
版本：**v1.0.24（reviewed）**  
结论：**可翻译语义单元 11922 / 11922 = 100% 有效覆盖；未覆盖 0。**

## 1. 提取与内容规模

| 项目 | 数量 | 状态 |
|---|---:|---|
| 公开入口页归档 | 13 | 已完成 |
| 静态资源归档 | 5 | 已完成（另记录站点自身 404 的失效 favicon 引用） |
| 物品摘要 / 详情页原始归档 / 详情侧栏 | 723 / 723 / 723 | 全部成功，无失败项 |
| 配方 | 81（10 个制作台） | 已结构化并翻译 |
| 任务 | 149 | 已结构化并翻译 |
| 更新日志 | 138 条（260 个内容块，481 个列表项） | 已结构化并翻译 |
| 登录后界面快照 | 25 个状态 | 已采集并校验 |
| 精确翻译词条 | 4339 | 含子智能体批量译文、术语规范、质量修复与动态捕获文案 |
| 动态正则规则 | 75 | 运行时忽略大小写、按顺序匹配 |
| 结构化更新日志内容 | 138 条 | 由脚本嵌入并支持开关还原 |
| 卡牌图鉴/生物/套装文案 | 304 条（302 译 + 2 有意保留） | 已覆盖 |

## 2. 语义覆盖率（enforced by scripts/semantic-coverage.mjs）

完整机器可读结果见 [extract/coverage-final.json](../extract/coverage-final.json)。

### 2.1 内容与界面单元

| 范围 | 覆盖 | 总量 |
|---|---:|---:|
| 物品名称 / 副标题 / 描述 | 723 / 723 / 723 | 723 × 3 |
| 任务名称 / 描述 / 发布者 / 地点 | 149 / 149 / 149 / 149 | 149 × 4 |
| 任务目标 asks | 233 / 233 | 233 |
| 任务奖励 rewards | 419 / 419 | 419 |
| 配方字段（名称/需求/消耗/产出） | 324 / 324 | 81 × 4 |
| 更新日志条目 + 内容块 | 138 + 260 = 398 / 398 | 全部 138 条 |
| 卡牌与图鉴字符串 | 304 / 304（含 2 条保留） | 304 |
| 动态注册/登录校验提示与提交按钮状态 | 10 / 10 | 8 条校验错误 + 2 条提交中按钮状态 |
| 动态游戏日志与实机房间文案 | 659 / 659 | 201 条实机捕获日志/房间文案 + 458 条派生模板变体 |
| 界面叶子字符串 | 6375 / 6375 | 6375 |
| 展示属性（ARIA/title/placeholder 等） | 435 / 435 | 435 |

**所有语义单元合计：11922 / 11922 = 100.00%。**

### 2.2 叶子字符串构成（6375 条）

- 词典、动态规则、结构化数量/列表/前后缀组合直接覆盖：**5078 条**
- 由 138 条结构化更新日志内容替代渲染：**1257 条**
- 有意保留（玩家名、排行榜用户名、键盘键名、Discord 品牌）：**40 条**
- 未翻译且非有意保留：**0 条**

> 口径说明：更新日志正文存在大量被内联标签拆开的英文碎片，因此采用 138 条结构化译文块整体渲染；这些碎片单独计为“结构化更新日志覆盖”，不要求逐片机翻。用户名、键位和品牌名不属于待译自然语言，计为有意保留。其余全部界面、提示、物品、任务、配方与卡牌内容均进入翻译覆盖。

## 3. 翻译执行方式（子智能体并行）

- 将 723 件物品按列表顺序分为 3 个分册（各 241 条），每册输出名称、副标题与全部描述。
- 将 149 个任务分为 2 个分册（75 / 74 条），输出名称、描述、发布者、地点、目标与奖励。
- 将 138 条更新日志分为 3 个分册（各 46 条），按段落与列表项结构翻译。
- 卡牌图鉴 304 条字符串单独成批，保留明确不译的 2 条。
- 全部译文写入 `work/translations/`；合并、术语规范化与质量修复由项目脚本执行，可复查 [work/reviews/integration-report.json](../work/reviews/integration-report.json) 与 [work/reviews/terminology-normalization.json](../work/reviews/terminology-normalization.json)。

## 4. 独立审校与修复

### 4.1 术语一致性审校

审校范围：全部 723 件物品 + 138 条更新日志 + 既有词库。  
审校结果：[work/reviews/terminology-review.json](../work/reviews/terminology-review.json) 记录 **33 项术语冲突、73 种译法、122 条双语定位、44 条词库增补建议**。

已统一并在全库强制规范的主要条目：

| 英文 | 统一译名 | 说明 |
|---|---|---|
| Mender / Menders | 疗伤者 | 战地救护、安养院护理语境 |
| Kindler（个体） / The Kindlers（教团） | 燃火者 / 燃火会 | 避免“纵火者”贬义与“司火师”像炉工 |
| Outrider / Outrider Captain | 游骑兵 / 游骑兵队长 | 同一骑乘军职 |
| First Brand | 初烙 | 与“初烙鳞胫甲”一致 |
| Likeness / Likenesses / Likeness Mask | 拟像 / 拟像 / 拟像面具 | 统一物品与图鉴 |
| Old Ninetines | 老九叉 | 保留 nine tines 双关 |
| Black Wat | 黑沃特 | 避免“瓦特”误读 |
| Ebbing | 埃宾 | Sallow 河畔村庄专名，不意译 |
| Gyrth / GyrthWyrm | 格尔斯 / 格尔斯龙 | 王室名与龙名同根 |
| Hoarfrost | 白霜 | 白霜帮、白霜逃兵一致 |
| Hospice | 安养院 | 收容疗护机构 |
| Postern | 边门 | 避免“后门”的现代贬义 |
| Marshal | 元帅 | 军职，不是治安执法官 |
| Hythe | 海港（王都港区） | 不把港区等同整座王冠港 |
| Wyrm / Wyrmkeeper / Wyrmmaster | 龙兽 / 驯龙人 / 御龙总管 | 普通名词与官职一致 |
| Hartwood / Beaver Pond / The Sallow | 牡鹿林 / 河狸池 / 苍柳河 | 固定地名 |
| Tarn Gate / Tarnsteel / Tarnholm | 暗湖关 / 暗湖钢 / 暗湖镇 | 同一词根统一 |
| ash tree / ash wood | 白蜡树 / 白蜡木 | 弃用生僻“梣” |
| arming sword | 武装剑 | 历史武器类型名 |
| Melt-Sick / melt sickness | 融疫 / 融疫者 | 卡牌与日志同词族统一 |
| Malachy | 马拉奇 | 物品/卡牌/任务统一 |
| Ysane | 伊珊 | 物品/卡牌/任务/日志统一 |

此外统一了 92 个浑浊酊剂命名格式为“浑浊·部位词条酊剂”，例如“浑浊·胸部每 5 秒生命回复酊剂”。

### 4.2 翻译质量审校

审校范围：全部 723 件物品 + 138 条更新日志逐条对照英文原文与中文译文。  
报告：[work/reviews/quality-review.json](../work/reviews/quality-review.json)：**37 条（high 1、medium 10、low 26）**。

**高/中风险修复结果：**

| 级别 | 条目 | 修复结果 |
|---|---|---|
| high | 更新日志 #105“霜落谷/白霜帮”被误换成“寒冰地窖”重复句 | 已恢复：落叶松原以北、冰层之下，便是霜落谷，适合 5 至 8 级。白霜帮已经盘踞于此。 |
| medium | #15 冰霜护甲冻结时长漏译每阶成长 | 已改为“每次命中……3% 几率冻结四分之一秒；每提升一阶，几率再增加 3%，冻结时长再增加四分之一秒” |
| medium | #15“升温”层数上限歧义 | 已改为“每层（最多计前 5 层）还会使火球术与炎爆术……” |
| medium | 92 个 cloudy-* 酊剂名称直堆、易误读 | 已统一为“浑浊·部位词条酊剂”带分隔格式，并修正每 5 秒生命/法力回复语序 |
| medium | 摆渡人靴子 `wear nothing else` 双关被抹平 | 已改为“摆渡人除了这个，什么都不穿。” |
| medium | 青铜锯 “It bites on the push.” 译成“最咬木”病句 | 已改为“往前推时，锯齿才咬进木头。” |
| medium | 长隧道镐把“被落在半路”误作工程“半途而废” | 已改为“来自开凿长隧道的那群工人的一把镐，被落在半路，又被人捡了回来。” |
| medium | 具名生物 Old Ninetines/Black Wat/First Brand 多名 | 已统一为 老九叉 / 黑沃特 / 初烙；具体描述同步修正 |
| medium | #48 Fine 品质译名与档位不一致 | 已统一为“精良” |
| medium | gallery 在中世纪语境误作现代“画廊” | 已改为“廊道与长廊” |

**low 条目（26 条）处理说明**：  
其中与术语统一、错译语义、UI 名称相关的项目已在规范化步骤中顺手修正（如 Ebbing、ash、Gyrth、Kindlers、Menders、Word Downstream、Compound、Postern、Hythe 港区等）；其余为可读性或文风层面的润色建议。全部原始定位与建议保留在审校报告中，供后续版本继续打磨；不影响覆盖率与功能正确性。

## 5. 验证记录（全部为绿）

| 测试 | 结果 |
|---|---|
| `scripts/test-userscript.mjs` | **16/16 通过，0 页面错误** |
| `scripts/test-game-panels.mjs` | **17/17 通过，0 页面错误**（面板打开遇到 LiveView 瞬时慢响应时最多重试 5 次，每次等待目标文本至多 7 秒） |
| `scripts/test-content.mjs` | **20/20 通过，0 页面错误**（含 138 条更新日志日期本地化与开关还原） |
| `scripts/test-validation.mjs` | **96/96 通过，0 页面错误**（v1.0.18 新增小数/整数眩晕时长、命名生物冠词回退与注入日志开关往返；动态校验提示、注册中/登录中按钮状态、角色列表标签，实机捕获与注入的阶位/属性/战斗/掉落/升级/房间/NPC、任务接取/完成、商店买卖、采集结算和制作模板，以及 NPC 称谓、房间标签、工具提示、系统命令日志与嵌套伤害数字 DOM；v1.0.6 新增熟练度提升、技能命中、狩猎解锁的纯文本/动态注入断言，以及技能命中富 DOM 伤害 span 保留断言；v1.0.7 新增任务交付提示（含定位图标插入）、`Completed` 状态与 minimap `title` 属性的纯文本/动态注入断言；v1.0.8 新增动作栏帮助与堆叠选项、角色/任务筛选、`(lv N 职业)` 选项、`viciously nips` 富 DOM 伤害、任务与装备计数完整/拆句变体及开关还原断言；v1.0.9 新增目标 HUD 整句/状态 span、目标面板 `aria-valuetext` 与属性、快捷键别名、移动端待选提示单复数的纯文本/动态注入断言，以及样式/图标/属性在开关中英切换后完整还原与再次本地化断言；v1.0.10 新增怪物鉴定/穿脱日志、装备位置与职业限制属性、`Swing time`、工具栏位/卸下/备用工具空状态/材料野兔皮、频道 `broadcast`、技能循环规则与条件构造器全部观察对象及效果选择、动作栏 `Bash: …` 完整标题悬浮提示、伤害/治疗统计空状态底注与行标题的纯文本/动态注入断言，并验证开关后英文原文和属性完整恢复与再次本地化；v1.0.11 新增公会金库引导、保留 invite <name> span 的队伍提示、冲锋/卷入整句与拆句、七项被动名称/描述/每阶效果与解锁状态、两处空状态占位的纯文本断言，并用真实 DOM 注入验证英文原文、span 类名与二次本地化；v1.0.12 新增自动刷怪中英日志与徽标 on/off、奖励中点分隔与句号容忍、NPC 称谓/冒号与对话、死亡/倒计时/冥界、任务提示、错误伤害动词 rakes 的纯文本断言，以及真实 DOM 注入、完整英文还原和再次本地化；v1.0.13 新增 49 个区域/地名的 `translateCore` 对照、9 条含/不含冠词与两类句末标点的怪物入侵句、任务标记片段及两处商家 `title`/可见文本组合断言，并通过真实 DOM 注入 `#wh-v113-wrap` 检查红字攻击日志外层 `text-red-300`、内层伤害 span 保留、地图 `title` 与任务提示在开关后英文原文恢复和再次中文化；v1.0.14 新增 `logT17` 对进行中状态、连写与标点变体、复活绿字、灰烬荒原标题/描写的直接断言，并在真实 DOM 注入 `#wh-v114-wrap` 验证完整 Next-step 面板、12 种同族提示、原型按钮/图标及颜色样式保留、英文原文恢复和再次中文化；v1.0.15 新增 `logT18` 对任务进度日志的截图原句、任务动作词族、扩展动词、标点与 11 个基础名词直接断言，并通过真实 DOM 注入 `#wh-v115-wrap` 验证橙色粗体主句与彩色同族行、计数位置、内层 span 和样式保留，关闭恢复英文结构与文本、再开启重新中文化；v1.0.16 新增 `logT19` 对资源错误、保存、鉴定、出现、技能类型/学习页脚、暴击/怪物暴击、任务完成、进食/饱腹、眩晕与 21 条原始地点标题/描写直接断言，并通过真实 DOM 注入 `#wh-v116-wrap` 验证彩色日志、选择项、属性、富文本伤害数字、徽标以及 18 个受影响场景标题/描写的样式保留、英文还原和再次中文化） |
| `scripts/verify.mjs` | **31 项通过**，强制检查语义覆盖率 100% 与四份测试报告为绿 |

构建产物：`userscript/weirholt-zh.user.js`，v1.0.18，536,941 字节，SHA-256 `ff7d55fe86b1a66f8ec5d4d3d21983669faf797379a5fac95f34fb7920d8b272`。

### v1.0.1 增量修复

用户反馈的注册表单截图显示，LiveView 交互后才生成的错误提示此前未进入静态字符串清单。现已补齐并验证：

- `can only use letters, numbers, _ and -` → 只能使用字母、数字、下划线和连字符
- `should be at least 3/8 character(s)` → 至少需要 3/8 个字符（另有通用 `at least N` 规则）
- `should be at most 20 character(s)` → 最多只能有 20 个字符（另有通用 `at most N` 规则）
- `does not match password` → 两次输入的密码不一致
- `can't be blank` → 不能为空
- `is already taken` → 该用户名已被占用
- `Invalid username or password` → 用户名或密码错误

动态校验错误已纳入 `extract/data/validation-strings.json` 与语义覆盖率强制检查，当前 8/8 覆盖。

### v1.0.2 增量修复

- 注册提交中按钮 `Creating account...` → **注册中……**；已用重复用户名触发真实提交并记录按钮过渡文本验证。
- 登录提交中按钮 `Logging in...` → **登录中……**；已验证动态文本替换。
- 角色选择页：`Level 1 Warrior` → **1 级 战士**，`Level 1 Warrior · Hollowbrook` → **1 级 战士 · 幽溪镇**；修复了等级规则提前返回而导致职业与地点捕获组未继续翻译的问题。
- 动态字符串清单更新为 10 条（8 条校验提示 + 2 条提交中按钮），总语义单元增至 **11263 / 11263 = 100%**。

### v1.0.3 增量修复

在本地测试角色（Wayfareradte）上通过真实角色面板消耗 1 点技能点与 1 点属性点，捕获服务端日志并新增动态模板：

- `Bash is now rank 2!` → **重击已升至第 2 阶！**
  - 通用规则：`<技能> is now rank N!` → `<技能名>已升至第 N 阶！`，覆盖战士及其他职业技能名。
- `Your Strength rises by 1.` → **你的力量提升了 1 点。**
  - 通用规则：`Your <属性> rises by N.` → **你的<属性名>提升了 N 点。**，支持力量/体质/敏捷/智力/智慧/魅力。
- `LinLei is standing here.`（在线玩家共处一室时捕获）→ **LinLei 站在这里。**
- 花费技能点后角色面板出现的 `Respec` 按钮 → **洗点**。

实机捕获与同模板派生示例保存在 `extract/data/game-log-messages.json`；语义覆盖率新增“动态游戏日志”域，并在 v1.0.4 扩展为 124/124，总语义单元更新为 **11387 / 11387 = 100%**。

### v1.0.4 增量捕获（战斗、掉落、升级、房间与 NPC）

使用本地研究角色实际探索 Hollowbrook 与 Tamarack Reach，击杀红狐、雪鞋兔、云杉松鸡并升至 2 级，初轮采集 **114 条**不重复日志/房间文案（含 20 个房间名、20 条房间描述；后续各版本持续捕获，当前动态清单汇总为 193 条实机捕获）；派生模板变体随各版本扩展，当前为 119 条。原始会话记录在 `work/dynamic-capture/`。

已覆盖的动态日志类别：

- **房间**：标题与描述、无路可走提示。
- **NPC/玩家在场**：`X is here.`、`X is standing here.`、`X arrives from the ...`、`X wanders in/off...`、NPC 说话与 `[Broadcast]` 广播。
- **选中/攻击**：`You are now targeting...`、重复攻击提示、`You attack...`、`You miss...`、`Your Skill misses...`、`You use Skill.`、`You don't see... here.`。
- **命中与技能**：`You hit ... for N damage.`、怪物未命中、眩晕、怪物轻咬/啄/狠狠啄/踢伤害。
- **击杀/奖励**：击杀提示、经验获得、单件/多件掉落、收藏卡牌掉落（含图鉴计数）。
- **升级**：`You are now level N! You feel stronger.`、新点数使用提示。
- **其他**：阶位提升、属性提升、缺目标时使用技能提示、`Respec` 按钮。

`verify.mjs` 要求 `extract/data/game-log-messages.json` 中实机捕获与派生示例全部可由运行时模板翻译；当前已随 v1.0.15 扩展为 **556/556 = 100%**（193 条实机捕获 + 363 条派生模板变体）。

### v1.0.5 增量捕获（任务、交易、采集、制作与系统命令）

本轮继续在本地研究角色上实机推进，捕获并补译以下动态文本：

- **任务**：接取空食橱/收获帮手（`Quest accepted: …`）、交付收获帮手（`Quest complete: …!`）、奖励结算（`You receive 20 experience and 15 gold.`）、玛塔的交付台词，以及`可接取`、`进行中`、`可交付`、`交付`、`放弃`、`任务进行中`、`任务可以交付`等任务面板文案。
- **交易**：在玛塔杂货铺购买烤马铃薯（`You buy Baked Potato for 4 gold.`）与出售狐皮（`You sell Fox Pelt for 3 gold.`），并补齐商店的出售说明与价格单位 `4g`。
- **采集**：在 Cold Creek 点击煤层成功开采，捕获 `You start mining the Coal Seam.` 与 `You get 1 Coal. (+1 Mining XP)`；同时保留技能不足提示 `You need Digging 10 to work this.`。补齐节点标题 `Digging: gives Sand. Click to gather.` 及采集类通用开始/停止/结算模板，并覆盖多个节点名称（煤层、沙洲、煤层伴生矿点等）。
- **制作**：探测 Log Bridge 的锯木坑、工坊等制作台，补齐制作面板的等级需求 `Needs …`、材料进度 `0/2 Pine Logs`、经验进度 `0/100 XP`、制作数量 `Can make 0`、`X1/X10/ALL`、配方名 `Pine Planks x2`/`Venison Roast x2`、工具 `Saw` 等漏翻文案；运行时同时加入通用制作开始/结算模板（`You start cooking …`、`You make N …. (+N … XP)`），由校验样本强制覆盖。

本轮新增 72 个精确词条、10 条正则规则，并在 `translateCore` 中新增任务/交易/采集/制作动态模板；`extract/data/game-log-messages.json` 通过 `scripts/build-dynamic-inventory.mjs` 重新汇总为 **183 条实机捕获 + 48 条派生模板变体 = 231 条**，`semantic-coverage.mjs` 与 `verify.mjs` 强制全绿。

二次实机巡检（`scripts/audit-residual.mjs`）覆盖房间主界面、商店、制作、背包、任务、循环、按键、显示、卡牌、仓库、狩猎、自动采集、传送和角色面板：

- 修正 NPC 称谓：`Guildkeeperperson` → **公会管理员**；`Marta says, …` → **玛塔 说：……**，并保留玩家角色名 `LinLei` 等不改写。
- 补齐任务与房间操作按钮：`Talk` → **交谈**、`Accept` → **接取**、`STOP` → **停止**、`Stop gathering` → **停止采集**，以及 `Has a quest for you: talk to Marta` 等提示；同时给大小写回退加入 Title Case 匹配。
- 补齐 `Stations / Craft / People / Shop / Quest / Buy / Sell` 等大小写变体标签，加入词库大小写回退匹配。
- 补齐 `Marta:`、商店引号台词、`Buy 5 for 20 gold`、`Your gold`、`Time per craft at your level`、`Click to rebind`、`Your gold` 等交易/制作/按键文案。
- 补齐地图出口提示（`… · A quest on offer`、`… · Leads west to …`）、`Hearth: Cooking. Click to craft.`、`Trade with Marta`、`Quest in progress: talk to Marta` 等属性提示。
- 让卡牌详情中的生物/节点名称继续递归翻译（如雪鞋兔、铜矿脉），并补译狐狸卡牌描述；修复 `24 experience · 15 gold · 2 Bread`、熟练度总经验、技能升级提示、狩猎进度等动态片段。
- `scripts/audit-residual.mjs` 最终巡检中，过滤玩家名、键名/快捷键、品牌名和命令示例后，剩余英文条目 **0**。

### v1.0.5 追加：出口与系统命令日志

通过 `/help` 梳理可用系统命令后，实机发送 `/exits`、`/look`、`/who`、`/inventory`、`/equipment`、`/skills`、`/spells`、`/group`、`/dungeon`、`/guilds`、停止/取消类命令以及若干错误输入，新增系统日志翻译：

- **出口**：`Exits: south.`、`Exits: north, south, east, west.`、`Exits: north, east, up.` → `出口：南。`、`出口：北、南、东、西。`、`出口：北、东、上。`。
- **在场与名单**：`Adventurers online: 2`（无句点变体）、`LinLei - Hollowbrook` → `LinLei - 幽溪镇`。
- **背包与装备**：`You are carrying:` / `You are wearing:` 及物品、槽位、工具行，如 `Baked Potato - restores 12 health` → `烤马铃薯 - 恢复 12 点生命`，`weapon Rusty Longsword` → `武器：生锈长剑`，`offhand nothing` → `副手：无`。
- **技能列表**：`Your skills:`、`Your spells:`，`Bash 10 rage, learned` → `重击：10 怒气，已学会`，`Heroic Strike 15 rage, unlocks at level 3` → `英勇打击：15 怒气，3 级解锁`，`War Cry no rage, unlocks at level 10` → `战吼：无怒气，10 级解锁`。
- **队伍/地下城/公会**：`You are not in a group.`、`There is no dungeon here.`、`The greatest guilds:` 及公会排行行（保留公会名与标签，翻译等级/威望/人数段）。
- **状态、停止与错误提示**：伤害统计空报告、未狩猎/未采集/未制作/未自动挑战/未跟随/未交易等提示，以及 `Unknown command: /foobar. Type /help for a list of commands.`、`Attack what? Pick a target or type /attack <name>.`、`No one called NoSuchUser is online.`、`You are not in a guild.`、升级所需经验提示等。
- **地图方向标签**：`West to Tamarack Reach` → **向西通往落叶松原**、`East to Hollowbrook` → **向东通往幽溪镇**、`South to The Low Road` → **向南通往低路**、`South to The Fair Field` → **向南通往集市广场**；支持 north/south/east/west/up/down 任意方向与目的地递归翻译，并补齐 `The Fair Field` 的独立地名译名。
- **服务器金广播**：`Samoura has reached level 13!` → **Samoura 已升至 13 级！**、`Aria has reached level 5!` → **Aria 已升至 5 级！**、`Aria has found a collectible card: Bull Moose!` → **Aria 发现了一张收藏卡牌：驼鹿！**（保留玩家名，卡牌名递归翻译）。
- **混合 DOM 战斗日志**：真实战斗日志把伤害数字放在 `<span class="damage-number" title="Physical damage">20</span>` 中；运行时新增 `translateRichLogs`，按整句翻译并保留数字 span 的粗体样式、`data-school` 与属性提示（`Physical damage` → **物理伤害**）。覆盖 `You hit … for 9 damage.`、`You critically hit … for 20 damage!`、`The Spruce Grouse viciously pecks you for 1 damage!` 等；关闭汉化时恢复原 DOM，重新开启后再次翻译。
- `/help` 的完整原文另行保存在 `work/dynamic-capture/command-logs.json` 作为命令索引参考，不纳入动态日志覆盖率；其余命令输出均已纳入 `extract/data/game-log-messages.json` 与自动校验。

### v1.0.6 增量修复（熟练度提升、技能命中与狩猎解锁）

针对用户截图中的 `Your Sword proficiency rises to 1 (+0.1%).`，在本地研究角色上补充实机捕获（脚本 `scripts/capture-proficiency-logs.mjs`，原始日志、DOM 与稳定快照保存在 `work/dynamic-capture/proficiency-logs.json`；本次捕获 113 条日志、38 种唯一文本）并用 `scripts/probe-proficiency-sheet.mjs` 探测角色面板的熟练度标签。重新汇总动态日志后，新捕获暴露 3 条漏翻并全部补齐：

- **熟练度提升**：`Your <熟练度> proficiency rises to N (+X%).` → **你的<熟练度>熟练度提升至 N（+X%）。**。支持全部武器类型（Sword/Axe/Mace/Hammer/Dagger/Staff/Spear/Bow/Unarmed）、采集与制作技能（Woodcutting/Mining/Digging/Herbalism/Smelting/Smithing/Carpentry/Masonry/Leatherworking/Tailoring/Alchemy/Cooking）与魔法效果名称（Fire Damage/Holy Healing/Holy Damage/Poison Damage over Time/Poison Debuff），并补齐这些复合名称的缺失词条（Unarmed→徒手、Fire Damage→火焰伤害、Holy Healing→神圣治疗、Holy Damage→神圣伤害、Poison Damage over Time→毒素持续伤害、Poison Debuff→毒素减益）。该日志为纯文本，走现有文本节点翻译。
- **技能命中**：`Your Bash hits the Snowshoe Hare for 16 damage.` → **你的重击击中了雪鞋兔，造成 16 点伤害。**。模板 `Your <技能> hits the <生物> for N damage.` 递归翻译技能与生物名；实机 DOM 中数字是嵌套的 `<span class="damage-number" title="Physical damage">16</span>`，现有 `translateRichLogs` 负责整句翻译后按序回填数字 span，保留粗体、`data-school`、`title`（`Physical damage` → 物理伤害）及开关恢复。
- **狩猎解锁**：`You have killed enough of the Spruce Grouse (10 of 10): you can hunt it now. Type /hunt to set off.` → **你已击杀了足够多的云杉松鸡（10/10）：现在可以狩猎它了。输入 /hunt 出发。**。模板支持任意生物名与 `N of M` 进度计数。

本轮 `locales/zh-CN.json` 精确词条 4085 → **4091**（新增 6 条术语），动态模板继续位于运行时核心与覆盖率校验的同构实现中，locale 正则保持 72 条；`scripts/build-dynamic-inventory.mjs` 的派生样例追加 29 条（8 种其它武器 + 12 种采集/制作 + 5 种魔法 + 2 条技能命中 + 2 条狩猎解锁）。`extract/data/game-log-messages.json` 汇总为 **193 条实机捕获 + 77 条派生模板变体 = 270 条**（193/77 均较 v1.0.5 增加 10 条实机与 29 条派生）。

`scripts/test-validation.mjs` 新增普通/动态注入/富 DOM 断言并增至 **34/34 通过（0 页面错误）**；四套测试（userscript 16/16、gamePanels 17/17、content 20/20、validation 34/34）全绿，`scripts/verify.mjs` 31 项通过，语义覆盖率 **11533/11533 = 100%**。构建 `userscript/weirholt-zh.user.js` 为 **v1.0.6，496,960 字节，SHA-256 `265fcd5f793e7898776279ffd3bedf559f189b6d652048f64e196ed9adc1e3a2`**。

### v1.0.7 增量修复（任务交付提示、Completed 状态与 minimap 方向提示）

针对用户截图中的定位图标 + `Hand in to Marta`，实机复验任务日志 `Done: hand in to Marta` 与 `Completed`，并对 `work/dynamic-capture/minimap-title-trace.json` 的 121 个 minimap `title` 属性进行对照诊断：

- **任务交付提示**：新增通用模板，支持 `Hand in to <NPC>` / 小写 `hand in to <NPC>`、可选地点括号 `(<地点>)` 以及 `Done: hand in to <NPC>` 前缀。截图型提示译为 **交给玛塔**；实机任务日志译为 **已完成：交给玛塔**；带地点变体保留全角括号并递归翻译 NPC 与地点（如 `Old Ysolde (The Curio Stall)` → **老伊索尔德（古玩摊）**）。定位图标 span 原样保留。
- **已完成状态**：补齐任务日志 `Completed` → **已完成**，大小写回退自动覆盖 `COMPLETED` 与 `completed`。
- **minimap 方向提示**：`<名称> (further this way)` → **<名称>（沿此方向前往）**；递归翻译地点/采集点名称，多段 ` · ` 组合及 `Spruce Wood · Leads south to The King's Chase · Dirt Patch (further this way)` → **云杉林 · 向南边通往国王猎场 · 泥土坑（沿此方向前往）** 均可完整显示中文。实机重建后 121 个 minimap 标题在 600/1200/2500/5000 ms 采样均无英文残留；任务探针在打开日志后 `handin-tracker.json` 仅剩玩家名 `Wayfareradte`、键位、品牌 `Discord`、命令/快捷键示例等有意保留项。
- **回归验证**：`scripts/test-validation.mjs` 新增交付提示（6 种输入）、`Completed` 三种大小写、minimap 4 种组合的 `translateCore` 断言，以及含定位图标 span 的真实 DOM 注入、`Completed` 文本节点与 minimap `title` 属性动态断言，验证套件增至 **38/38 通过（0 页面错误）**。四套测试（userscript 16/16、gamePanels 17/17、content 20/20、validation 38/38）全绿，`scripts/verify.mjs` 31 项通过，语义覆盖率 **11546/11546 = 100%**。
### v1.0.8 增量修复（动作栏下拉、角色/任务/装备筛选、计数短句与战斗语法）

针对用户提供的动作栏弹层、角色与任务筛选、任务状态/计数以及战斗日志截图（m02126–m02138），逐项在本地实机原始 DOM 与安装汉化层后的对照中定位原因并修复：

- **动作栏模态框**：补齐说明 `Put a skill, spell or food on each slot, then press its key (or click it) to use it. Changes save as you pick.` → **把技能、法术或食物放到每个栏位上，然后按下对应按键（或点击栏位）使用。选择后会立即保存。** 与底部 `Change the keys with the Keys button.` → **可在“按键”按钮中更改快捷键。**。根因之一是原生 `optgroup` 的标签存在 `label` 属性而非文本节点：运行时与观察器把 `optgroup[label]` 纳入翻译/还原（普通元素的 `label` 属性不误翻），`Skills & spells` → **技能与法术**、`Food & potions` → **食物与药水**；新增堆叠选项模板 `^(.+?) \((?:×|[xX])(\d+)\)$`，递归翻译物品名（`Baked Potato (×1)` → **烤马铃薯（×1）**）。原有 `Bash (skill)` → **重击（技能）**、`Empty` → **空** 保持。
- **角色、任务与装备筛选**：补齐精确词条 `Anyone`→**任意角色**、`Show`→**显示**、`Not completed`→**未完成**、`Not started`→**未开始**、`Pick a character first`→**请先选择角色**、`Clear filters`→**清除筛选**；新增 `^(.+?) \(lv (\d+) (Warrior|Mage|Priest|Dikles|Assassin|Spiritmancer|Paladin)\)$`（忽略大小写）模板并递归翻译职业，`Wayfareradte (lv 2 Warrior)` → **Wayfareradte（2 级 战士）**，适用于任务角色筛选、装备可装备角色筛选和其他同模板下拉选项。
- **任务与装备计数拆句**：实机 LiveView 将计数拆成多个文本节点，例如任务 `149 quests · <span>Wayfareradte</span> has completed 1.`，以及装备 `56 items <span>Wayfareradte</span> can equip.`。新增整句与节点级模板，覆盖任务已完成 N 个、尚未完成任何任务、全部完成/零完成、单数 `1 quest`，以及装备 `N items`/`1 item` 的 `can equip.` 尾句。翻译为 **共 149 个任务， Wayfareradte 已完成 1 个。**、**共 149 个任务， LinLei 尚未完成任何任务。**、**共 56 件物品， Wayfareradte 可装备。**，保留动态玩家名与原有 LiveView 更新能力。装备筛选实机新增暴露的 `56 items`、`can equip.`、`Clear filters` 也在同一版本补全。
- **战斗语法与熟练度**：怪物命中正则把 `viciously` 拆为独立可选副词并枚举 `pecks/nips/kicks/bites`，从根源修复非贪婪匹配把 `viciously` 吞进怪物名导致的 `Red Fox viciously轻咬你` 混合输出；`The Red Fox viciously nips you for 4 damage!` 现译为 **赤狐狠狠轻咬你，造成 4 点伤害！**，原有狠狠啄/轻咬/踢/咬及标点行为保持，富 DOM 中嵌套的 `.damage-number` 仍保留数字、粗体、`data-school` 与 `title` 物理伤害本地化。截图中的 `Your Sword proficiency rises to 2 (+0.2%).` 在 v1.0.6 起已由通用模板覆盖；在 v1.0.8 实机页面向日志区域注入英文原文，运行时输出 **你的剑熟练度提升至 2（+0.2%）。**，并验证伐木、火焰伤害等其他熟练度。旧截图中的英文熟练度来自仍加载旧脚本缓存的页面，需要更新/重新安装脚本并刷新。
- **实机回归证据**：探针 `scripts/probe-v108-release.mjs` 同步保存未装脚本与已装脚本的原始/译文状态到 `work/dynamic-capture/v108-release.json`，截图见 `work/dynamic-capture/v108-release-{raw,translated}-*.png`。最终构建复验：`/wiki/quests` 的默认/选择角色/待完成/已完成/全部状态计数分别实时更新为中文，状态徽章显示 **进行中/未开始/已完成**；`/wiki/items` 选择角色后计数为 **共 56 件物品， Wayfareradte 可装备。**、清除链接文字为 **清除筛选**，筛选后的英文残留只剩账号/玩家名与品牌名 `Weirholt`；动作栏打开后全部 8 个栏位共 16 个 `optgroup` 标签为 **技能与法术/食物与药水**，选项为 **空/重击（技能）/烤马铃薯（×1）**，说明文案为中文。运行时的 `translateCore` 与真实 DOM 注入均通过。
- **回归验证**：`scripts/test-validation.mjs` 新增动作栏帮助、堆叠选项、筛选标签、等级职业选项、猎物副词、任务/装备整句与拆分计数断言，并在真实 DOM 注入中保存/恢复原始英文与二次本地化结果；验证套件由 38 增至 **44/44 通过（0 页面错误）**。四套测试（userscript 16/16、gamePanels 17/17、content 20/20、validation 44/44）全绿，`scripts/verify.mjs` 31 项通过，语义覆盖率 **11575/11575 = 100%**。
- **构建统计**：`locales/zh-CN.json` 精确词条 4093 → **4101**（新增 8 条），locale 正则保持 72 条；`scripts/build-dynamic-inventory.mjs` 派生样例追加 29 条（4 条猎物副词变体、3 条等级职业选项、3 条堆叠选项、14 条任务计数整句/拆句、5 条装备计数整句/拆句），`extract/data/game-log-messages.json` 汇总为 **193 条实机捕获 + 119 条派生模板变体 = 312 条**。构建 `userscript/weirholt-zh.user.js` 为 **v1.0.8，500,401 字节，SHA-256 `9cf77041db247eef68e66c193ecd64f4152da922c25a47aa646b0d76c10afb0f`**。

- **v1.0.9 增量修复（目标 HUD 战斗中状态、目标面板提示与移动端待选目标提示）**

针对战斗目标行截图中的 `Target: 雪鞋兔 (fighting)`，在实机原始页面和汉化页面中对照采集目标 HUD 的结构、状态切换与相关属性，并补齐以下漏翻：

- **目标 HUD 整句与嵌套状态 span**：原始 `#current-target .truncate` 将生物名放在 `.text-base-content` span、战斗状态放在红色 `.text-error` span 中，末尾另有独立血量节点。此前 `Target:`、`(fighting)` 分属不同节点且整句不在词典/模板内，导致状态残留英文。运行时新增 `translateTargetHud(root)`：归一化整句文本后识别 `Target: <生物>` 与可选 `(<状态>)`，递归翻译生物名/状态，只改写 `.truncate` 内部文字，将原生物名与状态 span 克隆回对应位置（保留类名、颜色等样式），并记录 `richStates` 供中英切换时完整还原；LiveView 后续局部替换文字或节点时由 MutationObserver 再次本地化。截图路径现输出 **目标：雪鞋兔（战斗中）**；未选中时 **无目标**，选中时 **目标：云杉松鸡**，战斗结束回到 **无目标**。
- **目标面板/房间目标的相邻属性与短句**：新增 `Target: <生物> (optional status)`、`Level N (matchup)`、`N of M health`、`Ctrl+N or Ctrl+NumN` 模板，输出 **目标：…（…）**、**等级 1（势均力敌）**、**生命 9/9**、**Ctrl+1 或 Ctrl+Num1**；属性观察由 `aria-label`/`title` 等扩展至 `aria-valuetext`，覆盖进度条的 `9 of 9 health`。同时补齐精确词条 `Target:` → **目标：**、`(fighting)` → **（战斗中）**、`fighting` → **战斗中**、`You are fighting this` → **你正在与它战斗**、`even match` → **势均力敌**，使目标按钮的 `title`、屏幕阅读器专用状态和等级悬浮提示完整中文化，且开关切换后原文/原属性可逆。
- **移动端待选目标提示（实机新发现）**：首轮实机探针在房间有生物但尚未选择目标时捕获到 `#mobile-target` 中的纯文本 `1 creature here, no target yet.`，原词典无对应项。新增通用单复数模板 `^(\d+) creatures? here, no target yet\.$`，递归保留数量并译为 **这里有 1 只生物，尚未选择目标。**（`4 creatures…` → **这里有 4 只生物，尚未选择目标。**），提示图标 span 原样保留；未战斗/无目标时与 **无目标** 同时显示。
- **实机回归证据**：加固并运行 `scripts/probe-target-hud.mjs`，原始/汉化对照结果保存于 `work/dynamic-capture/target-hud.json`。原始页完整捕获 `No Target` → `Target: Snowshoe Hare` → `Target: Snowshoe Hare (fighting)`（最终 `capturedFight: true`）；汉化页同一流程捕获 **无目标** → **目标：雪鞋兔** → **目标：雪鞋兔（战斗中）** → 停止后 **无目标**，其中 `.text-error` 状态节点文本为 **（战斗中）**，`#current-target` 进度条 `aria-valuetext` 为 **生命 7/10**，移动端待选提示为 **这里有 1 只生物，尚未选择目标。**，目标按钮与房间生物列表同步为 **生物/等级/雪鞋兔/战斗中**。运行时 `window.__WEIRHOLT_ZH__.version` 为 1.0.9，`translateCore` 对未选中/已选中/战斗中/雪兔/状态片段等样例均返回中文；探针 `errors: []`。采集脚本补充了 LiveView 导航刷新后的重试、目标选中后的短暂稳定等待与攻击点击重试，确保原始页和汉化页都能稳定捕获战斗中状态。
- **回归验证**：`scripts/test-validation.mjs` 新增 `logT12` 与移动端提示单复数断言；真实 DOM 注入覆盖带 `.text-base-content`/`.text-error` 样式的目标 HUD、`.sr-only` 战斗状态、目标按钮 `title`、进度条 `aria-label`/`aria-valuetext`、快捷键别名和 `#mobile-target` 提示，并验证关闭汉化后英文 DOM/属性/图标完整还原、重新开启后再次全部中文化。验证套件由 44 增至 **49/49 通过（0 页面错误）**；四套测试（userscript 16/16、gamePanels 17/17、content 20/20、validation 49/49）全绿，`scripts/verify.mjs` 31 项通过，语义覆盖率 **11591/11591 = 100%**。
- **构建统计**：`locales/zh-CN.json` 精确词条 4101 → **4106**（新增 5 条），locale 正则保持 72 条；`scripts/build-dynamic-inventory.mjs` 派生样例追加 16 条（14 条目标 HUD/目标面板/快捷键/生命属性变体 + 2 条移动端待选提示单复数），`extract/data/game-log-messages.json` 汇总为 **193 条实机捕获 + 135 条派生模板变体 = 328 条**。构建 `userscript/weirholt-zh.user.js` 为 **v1.0.9，504,168 字节，SHA-256 `d983be8382978241e386b0802fb3546f22527871ed544b23305186fa9c68d77d`**。

### v1.0.10 增量修复（物品与装备详情、背包工具与材料、技能循环条件、战斗统计、动作栏提示）

围绕新一批截图，先用未安装汉化脚本的原始登录页面逐项交互取证（`scripts/probe-v1010-ui.mjs` → `work/dynamic-capture/v1010-raw.json`；`scripts/probe-v1010-deep.mjs` → `work/dynamic-capture/v1010-deep.json`），再在最终构建上运行汉化覆盖层探针 `scripts/probe-v1010-release.mjs`（证据 `work/dynamic-capture/v1010-release-overlay.json`，最终采集 `capturedAt: 2026-12-19T09:39:05.884Z`，`errors: []`，运行时版本 `1.0.10`）。

- **怪物鉴定、穿脱装备与装备详情**：补齐 `A Snowshoe Hare (level 1). Half brown, half white, caught between its summer coat and its winter one.` → **雪鞋兔（1 级）。半褐半白，正处在夏毛和冬毛的交替之中。**，`The Snowshoe Hare is in perfect health. It should be easy.` → **雪鞋兔状态绝佳。这应该很轻松。**，以及装备动作日志 `You wear the Leather Cap.` / `You remove the Leather Cap.` → **你穿上了皮帽。/ 你卸下了皮帽。**。装备详情中带位置的穿着短语与职业限制不是孤立词典项，新增结构化模板/递归组合后输出：`Main hand · sword · two-handed · worn in your main hand` → **主手 · 剑 · 双手 · 装备在主手**；`Chest · worn in your chest · Warriors and Priests only` → **胸部 · 装备在胸部 · 仅限战士和牧师**；`Head · worn in your head` → **头部 · 装备在头部**；`Feet · worn in your feet` → **脚部 · 装备在脚部**。`Swing time` → **挥舞时间**。未知职业不会被误译或吞并。
- **背包、工具、材料与频道**：工具页标题、空状态、各工具卡与按钮：`Tool slots` → **工具栏位**，`Tools in your backpack` → **背包里的工具**，`No spare tools. A smith sells them.` → **没有备用工具。铁匠有售。**，`Unequip` → **卸下**，工具等级 `Copper` → **铜**（运行时不区分大小写）；材料页 `Loot` → **战利品**，新增 `Hare Pelt` → **野兔皮**，与 `Raw Meat` → **生肉**、`Grouse Feather` → **松鸡羽毛**、`Fox Pelt` → **狐皮** 统一。补齐空背包 `Your backpack is empty.` → **你的背包是空的。** 与频道名 `broadcast` → **广播**；`#command-input` 标签由英文片段节点和 `#channel` 子 span 组成，切换 BCast 后实机显示 **输入（默认频道： 广播)**，不再残留 `broadcast`。
- **技能循环规则与条件构造器**：补齐 `Cast` → **施放**、`Choose a skill or spell` → **选择技能或法术**、`Always, when it's ready.` → **只要就绪就施放。**、`Condition` → **条件** 以及无图标文本 `+ Condition` 的正则处理。原始条件构造器可动态添加多个条件并按所选观察对象出现额外效果下拉；现全部中文化：`if`/`and` → **如果/并且**，`What to look at` → **观察什么**，`My health %` → **我的生命值%**、`My rage %` → **我的怒气值%**、`Target's health %` → **目标的生命值%**、`Enemies in the room` → **房间内的敌人**、`Enemies attacking me` → **正在攻击我的敌人**、`My spirits out` → **我召唤出的精魂**、`Seconds left on target of` / `Stacks on target of` → **目标身上该效果的剩余秒数/层数**，自身及队伍成员同类观察项、`Comparison` → **比较**、`Value` → **数值**、`Which effect` → **哪种效果** 均已覆盖；规则上下移动/移除及条件的 `title`/`aria-label` 一并观察、可逆还原。
- **动作栏技能完整悬浮提示**：原始热键栏 `title` 为 `Bash: Slam your weapon into a foe … gathering itself for.`，此前仅正文和带 `Instant. Click to use.` 的旧组合有词条，带标题的新形态整句缺译。现在通用 `可译标题: 可译正文` 模板仅在两段均可翻译时组合，输出 **重击：将武器猛砸向敌人，造成全额武器伤害，并按阶位使其眩晕 0.5 秒：期间无法攻击，还会丢失正在采集的目标。**；两段沿用技能名与正文既有术语，其他带标题说明可复用。
- **伤害统计空状态、表尾与行悬浮**：补齐 `Nobody has healed anyone yet.` → **还没有人治疗过任何人。**、`Nobody has been hurt yet.` → **还没有人受到伤害。**（伤害页既有 **还没有人造成伤害。**），`Since the last reset` → **自上次重置以来**，`Damage done · per second in brackets` / `Damage taken · per second in brackets` → **造成的伤害/承受的伤害 · 括号内为每秒伤害**，并对称补齐 `Healing done · per second in brackets` → **造成的治疗 · 括号内为每秒伤害**。角色行 `title` 模板 `Name: 9 (2.0 per second)` → **Name：9（每秒 2.0）**，支持汇总/战斗计时中不同小数与名次。
- **最终实机与运行时证据**：最终构建的原始/汉化覆盖层探针退出 0，`errors: []`；汉化页面频道为 **广播**，锁子甲详情为 **锁子甲衫 / 胸部 · 装备在胸部 · 仅限战士和牧师 / 护甲 5 / 沉重、吵闹，却让人格外安心。 / 卸下**，脚部、头部和消耗品详情均为中文；工具页全卡为中文且显示 **铜**、**卸下**、**没有备用工具。铁匠有售。**；材料列表实测为 **战利品 4 生肉 ×6 野兔皮 ×5 松鸡羽毛 ×3 狐皮 ×1**；规则、13 项观察对象、效果下拉与属性均为中文；此次实机房间为云杉松鸡，鉴定日志为 **云杉松鸡（1 级）。一只肥嘟嘟、不慌不忙的鸟，任你径直走到它跟前。**，统计空状态三个页签与重置后提示均已中文化。此前一次已进入战斗的实机运行（与最终版仅差 `Hare Pelt` 精确词条）实际捕获并验证：伤害底注 **造成的伤害 · 括号内为每秒伤害**（值 8、行标题 **Wayfareradte：8（每秒 1.2）**）、承受底注 **承受的伤害 · 括号内为每秒伤害**（值 6、行标题 **Wayfareradte：6（每秒 0.6）**）、汇总 **自上次重置以来 · 0:18**（行标题 **…（每秒 0.4）**）、无治疗数据 **还没有人治疗过任何人。**、重置后 **还没有人造成伤害。**；最终版运行时纯文本断言与真实 DOM 测试再次确认相同模板。修复前的覆盖层证据另存为 `work/dynamic-capture/v1010-release-overlay-before-pelt.json`，用于对比野兔皮由英文残留变为 **野兔皮**。
- **回归验证**：`scripts/test-validation.mjs` 新增 `logT13`（约 50 条 `translateCore` 断言）与 3 个新增检查组，覆盖鉴定/穿脱日志、装备位置/职业限制/工具提示/统计/工具栏/空背包/材料与频道，以及循环规则/条件全部观察对象和效果；真实 DOM 注入测试验证文本、`title`、`aria-label`、`option` 与嵌套图标，关闭汉化后完整恢复英文、重新开启再次本地化。验证套件由 49 增至 **54/54 通过，0 页面错误**。四套测试最终串行结果：userscript **16/16**、gamePanels **17/17**、content **20/20**、validation **54/54**；`scripts/verify.mjs` **31 项检查全部通过，failed: []**。测试期间 LiveView 偶发延迟导致面板首次未打开，已将 `scripts/test-game-panels.mjs` 的交互改为最多 5 次打开重试、每次等待目标文本 7 秒并取新快照，最终报告为绿。
- **构建统计**：`locales/zh-CN.json` 精确词条 4106 → **4155**（新增 49 条），locale 正则保持 72 条；`scripts/build-dynamic-inventory.mjs` 派生样例追加 50 条，`extract/data/game-log-messages.json` 汇总为 **193 条实机捕获 + 185 条派生模板变体 = 378 条**；语义覆盖 **11641/11641 = 100%**，叶子字符串 6375/6375，其中引擎/动态/组合 **5063 条**、结构化更新日志 **1272 条**、有意保留 **40 条**，展示属性 435 条中 434 条覆盖、1 条有意保留。构建 `userscript/weirholt-zh.user.js` 为 **v1.0.10，508,891 字节，SHA-256 `8a6e3e0c05e99dbb1bc8296d9da3d09cfd30ad60eaf71fd8a73a8d642cbe5337`**（生成时间 `2026-12-19T09:26:15.116Z`）。

### v1.0.11 增量修复（公会/队伍引导、被动技能与效果、空状态、战斗冲锋与卷入提示）

围绕截图中的公会金库/队伍提示、被动技能页、空状态和战斗日志，先对未装汉化的登录原始页面取证：`scripts/probe-v1011-raw.mjs`（`work/dynamic-capture/v1011-nav.json`）枚举角色面板的技能/法术/被动/全部/已学会标签与战士被动目录；`scripts/probe-v1011-guild.mjs`（`work/dynamic-capture/v1011-guild.json`）抓取公会/队伍面板原文与 DOM；`scripts/probe-v1011-double.mjs`（`work/dynamic-capture/v1011-double.json`）补采连击详情。最终构建覆盖层探针 `scripts/probe-v1011-release.mjs` 写入 `work/dynamic-capture/v1011-release-overlay.json`（`capturedAt: 2026-12-19T10:10:25.212Z`，`errors: []`，运行时 `1.0.11`，七项被动 `clickedOk: true`），截图 `work/dynamic-capture/v1011-overlay-{guild,group,passive}.png`。

- **公会与队伍引导**：补齐 `You are not in a guild. Join or found one to share a guild strongroom.` → **你还没有加入公会。加入或创建公会，即可共用一个公会金库。**；原始登录页实查到的较长公会文案 `You are not in a guild. A guild can invite you, or you can found your own with a guild registrar for 1,000 gold, from level 5.` 原已有词典译文，继续保留。队伍提示 `You are not in a group. Target an adventurer and press Invite, or type invite <name>.` → **你不在队伍中。请选中一位冒险者并按“邀请”，或输入 invite <name>。**。由于 `#group-empty` 原文将命令包在 `span.text-stone-200` 中且周围有缩进空白，新增 `translateGroupNotice(root)` 整句识别并保留原始 HTML；按 span 原文在译文中重新安放克隆节点，保留 `invite <name>` 与类名，支持 LiveView 重渲染、关闭汉化英文还原和再次本地化。
- **七项被动技能目录、说明与效果**：补齐 `Sword Mastery` → **剑术精通**、`Outrage` → **盛怒**、`Battle Fervor` → **战斗狂热**、`Seasoned Fighter` → **老练战士**，与既有 `Double Attack` → **连击**、`Parry` → **招架**、`Riposte` → **反击** 统一。七项说明全部按术语译出：剑术精通 **长期的剑术练习：每阶使你在持剑时获得 +1 命中与 +1 伤害。**；盛怒 **你的怒火吸引了所有人的目光：每阶使你的一切行为产生的仇恨提高 50%。**；招架 **用武器拨开攻击，使其不造成伤害：每阶使招架近战攻击的几率提高 2%，力量在 10 点以上每有 5 点还会额外提高 1%。需要手持武器。**；战斗狂热 **每一次命中都会让你更加坚毅：每阶使你造成伤害的 4% 化作吸收所受伤害的护盾。护盾最多可增长至你的最大生命值。战斗结束后护盾会消退，但不会低于最大生命值的十分之一：这部分护盾会保留到下一场战斗。**；连击 **一次挥击化作两次：每阶使任意一只手的自动攻击有 2% 的几率立刻追加第二次攻击。**；反击 **招架后立刻用武器回敬一次普通攻击：每阶使反击几率提高 4%；力量与体质合计在 20 点以上每有 5 点，反击几率还会额外提高 1%。需要招架达到第 5 阶。**；老练战士 **你对每一种武器的钻研都会留下印记。每阶：所有已学会武器的熟练度等级相加后，每 10 级使你的最大生命 +1，每 100 级使你的招架几率 +1%。招架需要手持武器。**。每阶效果依次为 **每阶：+1 命中，+1 伤害**、**每阶：+50% 仇恨**、**每阶：+2% 招架**、**每阶：+4% 吸收**、**每阶：+2% 连击**、**每阶：+4% 反击**、**每阶：武器最大生命 +1，武器招架 +1%**。状态与按钮：`Ready to unlock for an ability point` → **可花费 1 点技能点解锁**、`Needs an ability point` → **需要 1 点技能点**、`Unlock` → **解锁**；等级解锁沿用既有规则输出 **5/10/20/25 级解锁**。
- **空状态与占位提示**：补齐已学/满阶区域的 `Nothing at its top rank yet. What you finish moves here.` → **还没有已达最高阶的能力。练满的能力会移到这里。**，详情占位 `Nothing selected.` → **尚未选择任何内容。**；均以精确整句匹配，不替换真实技能描述或名称中的词。
- **战斗冲锋与卷入提示**：`translateCore` 新增 `A/An/The <怪物> charges in from the <方向>!` 模板，复用动态怪物译名与东/南/西/北/上/下方方向词，`A Spruce Grouse charges in from the east!` → **云杉松鸡从东边冲了进来！**。新增卷入整句 `You're/You are caught up in the fight! You can move again in <N>s.` → **你被卷入了战斗！N 秒后才能再次移动。**，支持直/弯撇号与整数或小数秒（如 `0.6s`、`1.25s`）；同时支持独立的 `You can move again in <N>s.` → **N 秒后才能再次移动。** 与 `You're caught up in the fight!` → **你被卷入了战斗！**。`scripts/semantic-coverage.mjs` 同步镜像，确保动态语料与运行时输出逐字一致。
- **最终实机验证**：覆盖层打开 `#leaderboard-button` 后等级/财富/采集/制作/卡牌统计均为中文，概览/公会/效果/队伍页签为 **概览 / 公会 / 效果 / 队伍**；公会页显示既有长文案中文与 **最伟大的公会**，在无队伍角色上队伍页输出 **你不在队伍中。请选中一位冒险者并按“邀请”，或输入 invite <name>。** 且 `#group-empty span.text-stone-200` 仍保留命令原文与类名。角色面板被动页：剑术精通为可花费 1 点技能点解锁，盛怒/招架为 5 级解锁，战斗狂热为 10 级解锁，连击/反击为 20 级解锁，老练战士为 25 级解锁；逐项点选七项后 `#ability-details-name` 均与预期中文名一致，`clickedOk: true`，说明、每阶效果与状态无英文残留，解锁按钮为 **解锁**。已学页实测尾部出现 **还没有已达最高阶的能力。练满的能力会移到这里。** 与 **尚未选择任何内容。**，全部页原有技能与状态保持中文。短版公会金库提示及随机触发的冲锋/卷入日志未在本次实机随机事件中出现，已由词典、`translateCore` 断言与真实 DOM 注入/还原测试验证。原始证据另存 `work/dynamic-capture/v1011-nav.json`、`v1011-guild.json`、`v1011-double.json`。
- **回归验证**：`scripts/test-validation.mjs` 新增 `logT14`：5 组新增纯文本检查覆盖战斗冲锋/卷入整句与拆句、公会/队伍/短提示、被动名与解锁状态、七项描述、七项效果；并新增真实 DOM 注入（含带 span 的 `#group-empty`、样式保留的战斗日志、被动名/说明/效果/状态/按钮与空状态），验证关闭汉化后英文原文与 `span.text-stone-200` 样式完整恢复、重新开启后再次中文化。验证套件由 54 增至 **61/61 通过，0 页面错误**。四套测试最终串行：userscript **16/16**、gamePanels **17/17**、content **20/20**、validation **61/61**；`scripts/verify.mjs` **31 项全部通过，failed: []**。期间 userscript 套件一次因 LiveView 慢导致面板未打开而瞬时失败，单独重跑即通过；其余套件与最终报告均为绿。
- **构建统计**：`locales/zh-CN.json` 精确词条 4155 → **4180**（新增 25 条），locale 正则保持 72 条；`scripts/build-dynamic-inventory.mjs` 派生样例追加 35 条（10 条战斗冲锋/卷入变体 + 2 条公会/队伍提示 + 4 条新被动名 + 14 条描述/每阶效果 + 5 条解锁状态/空状态），`extract/data/game-log-messages.json` 汇总为 **193 条实机捕获 + 220 条派生模板变体 = 413 条**；语义覆盖 **11676/11676 = 100%**，叶子字符串 6375/6375，其中引擎/动态/组合 **5067 条**、结构化更新日志 **1268 条**、有意保留 **40 条**，展示属性 435 条中 434 条覆盖、1 条有意保留。构建 `userscript/weirholt-zh.user.js` 为 **v1.0.11，515,387 字节，SHA-256 `ccbf974015b200f8510891f75103fde023fbae3023e67263edeba52a215db78c`**（生成时间 `2026-12-19T10:02:44.435Z`）。

### v1.0.12 增量修复（自动刷怪与奖励汇总、主动技能说明、NPC/死亡/任务界面）

围绕截图中残留的自动刷怪开关与提示、奖励汇总、NPC 称谓及死亡界面，先用 `scripts/probe-v1012-raw.mjs` 采集登录原始页面（`work/dynamic-capture/v1012-raw.json`、`v1012-raw.html`），再用 `scripts/probe-v1012-live.mjs` 实际切换自动刷怪并遍历角色面板技能（`work/dynamic-capture/v1012-live.json`）。最终构建覆盖层探针 `scripts/probe-v1012-release.mjs` 写入 `work/dynamic-capture/v1012-release-overlay.json`（`capturedAt: 2026-12-19T10:37:38.876Z`，`errors: []`，运行时 `1.0.12`），截图保存为 `work/dynamic-capture/v1012-overlay-{base,autog-on,autog-off,skills}.png`。

- **自动刷怪状态与中英日志**：实测原始 `#auto-grind-state` 文本为小写 `on`/`off`，由 CSS 转为大写显示；`off` 原有词典译为 **关**，补上 `on` → **开**，修复覆盖层实机发现的残留 **ON**。按钮标题既有译文保留；系统日志全部中文化：`Auto-grind is on: you fight whatever is in the room with you.` → **自动刷怪已开启：你会与房间里的任何生物战斗。**、`You have no rotation, so you only swing your weapon. Set one with the Rotation button (or type /rotation).` → **你还没有技能循环，因此只会普通挥击。请用“技能循环”按钮设置一套（或输入 /rotation）。**、`Auto-grind is off. You finish the fight you're in.` → **自动刷怪已关闭。你会打完当前这场战斗。**（运行时同时容忍直/弯撇号）。最终覆盖层实测按钮依次为 **自动刷怪 关 → 自动刷怪 开 → 自动刷怪 关**，徽标同步且探针结束时已关闭自动刷怪。
- **本次登录收获、任务奖励与 NPC 栏目**：收获面板 `Gains this session` 沿用 **本次登录收获**，`Clear` → **清除** 与空状态说明 **战利品、金币和经验会汇总在这里。** 一致。奖励句允许可选结尾句号，并将 ` · ` 分隔纳入已有数量组合，`You receive 24 experience · 15 gold · 2 Bread` → **你获得了 24 点经验、15 金币与 2 面包。**，旧式 `and` 奖励仍保持原译文。`Old Ysolde:` 等独立称谓通过 `nameColonMsg` 译为 **老伊索尔德：**，保留加粗说话人而不碰中文引语；任务下一步提示新增模板：`Go back to Marta (the 7 on the map) to hand in a quest.` → **回到玛塔那里（地图上的 7 号标记）交付任务。**、`Old Ysolde is here and has work for you.` → **老伊索尔德在这里，有活儿交给你。**、`Marta has nothing for you right now.` → **玛塔现在没有活儿交给你。**，NPC 有任务时仍沿用地图标点提示。
- **地点、NPC 与对话**：补齐 `Chapel of the Clear Well` 内礼拜堂房间描述、`Keeper of the Clear Well` → **清泉井守护者**、`Brother Halvard, Keeper of the Clear Well` → **哈尔瓦德修士（清泉井守护者）**、`Brannoc, Brannoc's Forge` → **布拉诺克（布拉诺克铁匠铺）**；`hereTitledMsg` 识别 `Name, Title, is here.` 且姓名与称号均可译时组合为 **姓名（称号）在这里。**。补齐玛塔交付后的 `That'll do for a week. There's only the few of us to feed, after all.` → **够撑上一周了。毕竟要喂饱的也就我们这几口人。**，以及老伊索尔德、哈尔瓦德修士、布拉诺克对话与房间描述；`says, "…"` 仍先译说话人与已收录台词，保留 `Old Ysolde:` 等栏目与中文引语。原始巡检时角色在云杉林存活，这些任务卡与礼拜堂对白未随机重放，已由精确词条、纯文本断言、真实 DOM 注入与还原测试覆盖。
- **战士主动技能说明与消耗**：从原始角色面板逐项点击抓取全部五项尚未翻译的主动技能：`Heroic Strike` → **英勇打击**、`War Cry` → **战吼**、`Adrenaline Rush` → **肾上腺素激增**、`Cleave` → **顺劈斩**、`Enraged Regeneration` → **狂怒再生**。补齐 `15 rage · instant` → **15 怒气 · 瞬发**、`no rage · instant` → **无怒气 · 瞬发**、带 60/180/4 秒冷却的消耗行，以及完整说明与每阶效果：英勇打击 **将怒火倾注于一次挥击：造成 300% 武器伤害。 / 每阶：+10% 威力**；战吼 **对一名敌人怒吼 20 秒：每阶使你房间内的队伍成员造成的物理伤害提高 2%，并使该敌人的命中降低 1 点。怒吼会为你恢复 20 点怒气。 / 每阶：+2% 物理伤害，-1 命中**；肾上腺素激增说明挥舞加速与战斗狂热双倍转化，并注明每阶缩短冷却，效果 **每阶：冷却时间 -10 秒**；顺劈斩 **挥动利刃横扫房间内的所有敌人，对每名敌人造成 70% 武器伤害。 / 每阶：+10% 威力**；狂怒再生说明 10 秒内保留 25% 休息回复、每 5 秒生命回复提高 10% 及高阶数值，效果 **每阶：战斗中生命回复 +25%，每 5 秒生命回复 +10%**。最终实机逐项 `clickedOk: true`，五张详情卡均为中文。
- **死亡界面、错误伤害日志与返回提示**：`You are dead` → **你已死亡**、`Returning in N` → **N 秒后返回**（无句号与有 `seconds` 变体均可）、`Return to` → **返回地点**、`The town square` → **城镇广场**、`Where you fell` → **你倒下的地方**、`The Pit of Waiting` → **等候之坑**、`Hell` → **地狱**、`You have been slain by …!` → **你被……杀死了！**、`Darkness takes you. You are dragged down to Hell...` → **黑暗将你吞没。你被拖入了地狱……**、`You will return to the land of the living in N seconds.` → **你将在 N 秒后重返生者的世界。**、`You will return to the living in PLACE.` → **你将在……重返生者之间。**，并补上等候之坑和死亡按钮所用地点。错误伤害日志模板扩展为 `The/A/An + 生物 + 可选 viciously + 小写动词 + you for N damage`，保留原句号/叹号与 `.damage-number` 伤害跨度；已知轻咬/啄/踢/咬保持原映射，新增 `rakes` → **抓挠** 等动词词表与通用 **攻击** 回退，`The Lynx rakes you for 3 damage.` → **猞猁抓挠你，造成 3 点伤害。**。死亡与伤害日志本次未实机触发，已通过纯文本、带伤害 span 的 DOM 注入和开关还原验证。
- **回归验证**：`scripts/test-validation.mjs` 新增 `logT15` 与真实 DOM 注入 `#wh-v112-wrap`，覆盖上述全部类别及徽标 `on`/`off`、奖励中点句号、Old Ysolde 称谓栏、死亡界面、伤害数字 span 与主动技能字段，并加固登录按钮瞬时重渲染竞态。验证套件由 61 增至 **68/68 通过，0 页面错误**；最终串行 userscript **16/16**、content **20/20**、gamePanels **17/17**（一次 LiveView 瞬时未打开面板后重跑通过）、validation **68/68**；`scripts/verify.mjs` **31 项全部通过，failed: []**。
- **构建统计**：`locales/zh-CN.json` 精确词条 4180 → **4218**（新增 38 条，含实机发现的 `on` → **开**），正则保持 72 条；`scripts/build-dynamic-inventory.mjs` 派生样例追加 58 条，`extract/data/game-log-messages.json` 汇总为 **193 条实机捕获 + 278 条派生模板变体 = 471 条**；语义覆盖 **11734/11734 = 100%**，叶子字符串 6375/6375，其中引擎/动态/组合 **5078 条**、结构化更新日志 **1257 条**、有意保留 **40 条**；展示属性 435/435 全部覆盖。构建 `userscript/weirholt-zh.user.js` 为 **v1.0.12，523,228 字节，SHA-256 `c95a78856000c2e46aa7acacb201ac94b8c66f1a128f1ef2acf4bde3705c3da7`**（生成时间 `2026-12-19T10:36:25.039Z`）。

### v1.0.13 增量修复（区域地名全量审计、怪物入侵提示、任务标记片段）

围绕反馈中醒目的未译地名 **Tamarack Muskeg** 与红色 **The Timber Wolf attacks you!**，先核对原始界面与官方文本，再同步运行时模板、词库、语料和回归测试。

- **区域与地名全量审计**：`scripts/probe-v1013-zones.mjs` 打开原始卡牌图鉴区域下拉，核对 24 个主区域（`All zones`、Rimefall Hollow、Tamarack Reach … The Withy Fen）全部已有译文（`work/dynamic-capture/v1013-zones.json`）。随后用 `scripts/probe-v1013-roam.mjs` 做原始走图，逐格读取 `#minimap` 的全部 `title` 与房间粗体区域名，并交叉审计任务地点、物品描述和更新日志中的自然地名。补齐 49 个区域/子地名及别名，包括 `Tamarack Muskeg` → **落叶松苔沼**、`Frosted Clearing` → **霜覆空地**、`Beaver Pond` → **河狸池**、`Still Water` → **静水**、`The Burnt Stand` / `Burnt Stand` → **焦木林**、`Trapper's Cabin` → **捕兽者小屋**、`Drovers' Lane` → **赶牲口巷**、`Field` → **旷野**、`Burning Shore` → **燃烧海岸**、`Ashen Waste` → **灰烬荒原**、`The King's Ride` → **国王猎道**、`Poachers' Camp` → **偷猎者营地**、`Charcoal Hearths` → **炭窑场**、`Rime Gallery` → **霜纹矿廊**、`Blue Ice Passage` → **蓝冰甬道**、`Drowned Archway` → **沉没拱门**、`The Whispering Woods` → **低语森林**、`The Sunken Crypt` → **沉没墓窟**、`Throne Hall` → **王座大厅**、`Royal Lodgings` → **王室居所**、`Horse Commons` → **公共马场**、`The Tors` → **岩峰**、`The Gap Fort` → **隘口堡垒**、`Saltreve Road` → **盐岸城大道**、`Ebbing` → **埃宾**、`Hospice of the Coll` → **高岭口安养院**、`Hospice Lane` → **安养院巷**、`Ashwater Ford` → **灰水浅滩**、`The Coppice` → **矮林**、`Brede Crossings` → **布雷德渡口**、`The Underwell` → **地底井**、`The Weir` → **拦河堰** 等。`Snowfield`、`Jack Pine Ridge` 等已有译文也在走图中再次确认；`Pale Cave` 实际属于生物名 `Pale Cave Cricket`，有意未登记为地名。原始走图实际观察到了落叶松苔沼、霜覆空地、河狸池、焦木林、捕兽者小屋等新名称；`Still Water` 等少数名称来自官方更新日志，未在有限步数内撞见，仍纳入词库并由纯文本断言验证。
- **怪物入侵提示**：`translateCore` 在怪物命中模板前新增 `mobAttackMsg`，匹配 `/^(?:(?:The|A|An) )?(.+?) attacks you([.!])$/`，先经 `mobZh` 取生物译名，再输出 **……攻击你！** 或 **……攻击你。**：`The Timber Wolf attacks you!` → **森林狼攻击你！**、`A Timber Wolf attacks you.` → **森林狼攻击你。**、`A Red Fox attacks you!` → **赤狐攻击你！**、`The Lynx attacks you!` → **猞猁攻击你！**；`scripts/semantic-coverage.mjs` 的紧凑运行时逐字节同步该模板，不影响原有 `attacks you for N damage` 的伤害日志。
- **任务标记与商家任务提示**：覆盖层走图 `work/dynamic-capture/v1013-release-walk.json` 的 `title` 清单发现 **Marta's General Goods · A quest to hand in** 仍未完整翻译（疑似起始旧 DOM 瞬时残留，后续同地点回放未再出现，但确为词典缺口）。新增两个可复用精确片段：`A quest to hand in` → **有任务可交**、`A quest on offer` → **有可接任务**；前者使完整商家标题译为 **玛塔杂货铺 · 有任务可交**，后者使 `Brannoc's Forge · A quest on offer` → **布拉诺克铁匠铺 · 有可接任务**，并能与任意可译商家名自动组合。以真实 DOM 注入验证提示文本、`title` 属性以及开关后的英文原文恢复和再次中文化。
- **实机验收**：`scripts/probe-v1013-release.mjs` 反向走回原路线并实际截获 NPC 称谓日志 **老伊索尔德（古玩摊）在这里。**；`scripts/probe-v1013-replay.mjs` 的两段回放（`v1013-release-replay-a.json`、`v1013-release-replay-b.json`）捕获了带植物/矿脉子项的地图 `title`，五个目标地名全部中文、`englishTitles: []`。最终构建后的 `scripts/probe-v1013-final.mjs` 写入 `work/dynamic-capture/v1013-release-final.json`（`capturedAt: 2026-12-19T11:37:28.612Z`、`errors: []`、运行时 `1.0.13`、启用成功，实际位置 `14,10`、场景云杉林、区域落叶松原；截图 `v1013-overlay-final.png`）：实机地图观察到 **落叶松苔沼、霜覆空地、河狸池、捕兽者小屋、焦木林**，可见 `title` 均无英文残留；运行时核心与构建后产物内 `questHand`、`tipHand`、`tipOffer` 分别为 **有任务可交、玛塔杂货铺 · 有任务可交、布拉诺克铁匠铺 · 有可接任务**，真实 DOM 注入的标题与文本渲染为 **玛塔杂货铺 · 有任务可交 / 有任务可交**，`ok: true`。最终随机走图未触发怪物入侵日志，`Still Water` 也未在有限走图中显示；这两类由用户原始截图/官方文本、精确词条、`translateCore` 断言及真实 DOM 注入覆盖，不声称在最终随机走图中实机触发。
- **回归验证**：`scripts/test-validation.mjs` 新增 `logT16` 对全部 49 个新地名、任务标记片段及 9 种入侵句变体逐项断言，并在 `#wh-v113-wrap` 注入区域标题、`title.value` 地图 `title`、红的 `text-red-300` 外层/内层 span 攻击日志与任务商家提示；验证翻译时保留节点与样式，关闭开关恢复原英文和结构，再开启恢复中文。最终验证套件 **73/73 通过，0 页面错误**；串行 `test-content.mjs` **20/20**、`test-userscript.mjs` **16/16**、`test-game-panels.mjs` **17/17**、`scripts/verify.mjs` **31 项通过，failed: []**，四份报告均为绿。
- **构建统计**：`locales/zh-CN.json` 精确词条 4218 → **4269**（新增 51 条 = 49 个地名/别名 + 2 个任务标记片段），正则保持 72 条。`scripts/build-dynamic-inventory.mjs` 派生样例新增 60 条（49 个地名 + 9 条攻击句变体 + 2 条任务片段），`extract/data/game-log-messages.json` 从 471 增至 **531 条 = 193 条实机捕获 + 338 条派生模板变体**。语义覆盖 **11794/11794 = 100%**；叶子字符串 6375/6375，其中引擎/动态/组合 **5081 条**、结构化更新日志 **1254 条**、有意保留 **40 条**、未覆盖 **0**；展示属性 435/435 全部覆盖，各内容域与日志缺失均 0。最终产物 `userscript/weirholt-zh.user.js` 为 **v1.0.13，524,974 字节，SHA-256 `3e19e82f532334c818c95703802280c172ca0caeaba36b08046badb7984f17ea`**（`generatedAt: 2026-12-19T11:32:28.611Z`，4269 词条、72 规则、138 条结构化更新日志），已通过最终实机探针与全套校验。

### v1.0.14 增量修复（「下一步」提示全量提取、复活绿字、灰烬荒原房间描写）

针对三张新反馈截图，先加载本地化工作流并重放原始站点，再汇总全部历史捕获文本、运行时模板、词库和语料，确保不只修截图中的单句。

- **「下一步」提示全量提取与翻译**：原始 `site/authenticated/states/play-*.html` 的面板结构为 `<div id="next-step" role="status">`，内含紫色旗帜、`Next` 标签、`<span id="next-step-text">` 提示正文，以及 `#next-step-talk` / `#next-step-quests` 按钮。对 `work/dynamic-capture` 全部 JSON 与 HTML 递归扫描，历史实机原始捕获 3 种正文：`Marta is here, waiting to hear how it went.`、`Marta is here and has work for you.`、`Brannoc has work for you: look for the ! on the map.`，此前均已能翻译；新截图 `A quest is under way.` 是此前词库缺失的任务进行中状态。词库新增 `A quest is under way.` → **有任务正在进行中。**、无句号 `A quest is under way` → **有任务正在进行中**、连写 `A quest is underway.` → **有任务正在进行中。**、无句号 `A quest is underway` → **有任务正在进行中**，以及带句号的 `A quest is ready to hand in.` → **有任务可以交付。**（原无句号版本保留）。与既有运行时模板及词库合并后，当前全部 16 种已提取／参数化形态均由最终产物正确翻译，并在真实 DOM 中验证（详见 `work/dynamic-capture/v1014-release-overlay.json` 的 `actual.catalog`）：
  - 状态提示：`A quest is under way.`（及上述拼写／标点变体）→ **有任务正在进行中。**；`A quest is ready to hand in.` 与无句号形式 → **有任务可以交付。**；`Marta has nothing for you right now.` → **玛塔现在没有活儿交给你。**。
  - NPC 就地提示：`Marta is here, waiting to hear how it went.` → **玛塔在这里，等着听事情的经过。**；`Marta is here and has work for you.` → **玛塔在这里，有活儿交给你。**；`Brannoc has work for you: look for the ! on the map.` → **布拉诺克有活儿给你：在地图上寻找 ! 标记。**。
  - 返回交付提示：`Go back to Marta (the 7 on the map) to hand in a quest.` → **回到玛塔那里（地图上的 7 号标记）交付任务。**；`Go back to Brannoc to hand in a quest.` → **回到布拉诺克那里交付任务。**。
  - 参数化人名验证：`Old Ysolde is here, waiting to hear how it went.` → **老伊索尔德在这里，等着听事情的经过。**；`Old Ysolde is here and has work for you.` → **老伊索尔德在这里，有活儿交给你。**；`Old Ysolde has work for you: look for the ! on the map.` → **老伊索尔德有活儿给你：在地图上寻找 ! 标记。**；`Old Ysolde has nothing for you right now.` → **老伊索尔德现在没有活儿交给你。**。
- **复活绿色日志**：新增精确整句 `Light floods back. You return to the land of the living.` → **光明重新涌现。你重返生者的世界。**，与既有蓝色返回倒计时/地点提示保持一致。
- **灰烬荒原标题与房间描写**：`Ashen Waste` → **灰烬荒原** 实际已在 v1.0.13 词库中，本版在最终产物真实页面注入中再次确认标题、外层 `.mt-2.font-bold.text-white` 与内层无样式 span 均保留且完整中文化；新增截图中的房间描写 `Grey ash drifts down from a sky the colour of embers. Nothing grows. Nothing moves but you.` → **灰色的灰烬从余烬色的天空飘落。这里寸草不生，除了你，再无任何东西移动。**。
- **回归验证**：`scripts/test-validation.mjs` 新增 `logT17` 对上述新词条与标点／连写变体直接断言，并在 `#wh-v114-next-step` 以真实结构注入 `Next`、旗帜、提示正文、`Quests` 按钮，另注入 12 种同族提示、Ashen Waste 标题／描写与绿色复活日志（`#wh-v114-wrap`）。验证图标类、`role="status"`、面板边框类、`text-stone-300`、`font-semibold text-emerald-400` 与内层 span 保留，关闭开关后全部恢复英文原文，再开启恢复中文。最终覆盖层校验 **76/76 通过，0 页面错误**；串行 `test-content.mjs` **20/20**、`test-userscript.mjs` **16/16**、`test-game-panels.mjs` **17/17**、`scripts/verify.mjs` **31 项通过，failed: []**，四份报告全绿。
- **最终产物的真实页面探针**：`scripts/probe-v1014-release.mjs`（`work/dynamic-capture/v1014-release-overlay.json`，`capturedAt: 2026-12-19T11:58:02.910Z`，`errors: []`，截图 `v1014-overlay.png`）核对产物 525,550 字节及 SHA-256 一致、运行时 `1.0.14` 已启用；当前研究角色位于 14,10 云杉林，原始页面此刻没有渲染 `#next-step`（`nativeNextPresent: false`），因此新面板采用与原站一致的 DOM 注入验证而非声称原生触发。16 项 `actual.catalog` 全部实得等于预期；真实页面注入后「下一步／有任务正在进行中。／任务」、`Ashen Waste` 标题→灰烬荒原、描写→中文长句、复活日志→光明重新涌现。你重返生者的世界。均正确，关闭恢复原始英文，再开启重新中文化，内层标题 span 保留，`ok: true`。
- **构建统计**：`locales/zh-CN.json` 精确词条 4269 → **4276**（新增 7 条：4 个进行中拼写／标点变体、1 个可交付带句号变体、1 条复活日志、1 条房间描写），正则保持 72 条。`scripts/build-dynamic-inventory.mjs` 追加 7 条派生样例，`extract/data/game-log-messages.json` 由 531 增至 **538 条 = 193 条实机捕获 + 345 条派生模板变体**。语义覆盖 **11801/11801 = 100%**；叶子字符串仍为 6375/6375（引擎/动态/组合 **5081**、结构化更新日志 **1254**、有意保留 **40**、未覆盖 **0**），展示属性 435/435，全内容域与日志缺失 0。最终产物 `userscript/weirholt-zh.user.js` 为 **v1.0.14，525,550 字节，SHA-256 `1d681e8d5dc1bf187b520f5abfcdc8646988e07d253a580e69a997d937fcc417`**（`generatedAt: 2026-12-19T11:53:33.818Z`，4276 词条、72 规则、138 条结构化更新日志）。

### v1.0.15 增量修复（任务进度日志全量审计与动作词族参数翻译）

针对反馈截图中绿色经验提示下方橙黄色粗体的 `环剥松林：击杀Porcupine 2/5`，从运行时组合链、任务语料和真实页面三层排查，修复截图句并覆盖同结构的动作进度日志。

- **根因与任务目标审计**：`translateCore` 将整行交给 `labeledTipMsg`，地点标签 `The Girdled Pines` 已命中译名 **环剥松林**；正文进入 `actMatch` 后，旧实现把整个 `Porcupine 2/5` 当成目标名查词典而失败，动词 `Slay` 正常译出，于是输出半中半英。审计 `extract/data/quests.json` 全部 **233 条任务目标（210 种唯一形态）**，动作只有 Bring 39、Slay 132、Talk to 62；全部 233 条完整目标均已有整句译文。126 个唯一 Slay 目标均可独立翻译；Bring / Talk to 目标中有 11 个只能整句翻译、不能独立复用，已在本版补齐。历史 `work/dynamic-capture` JSON/HTML 与 `extract/data/game-log-messages.json` 无该原生进度行，原始英文由截图逐项对应的 `labeledTipMsg + actMatch` 组合链确定，未将其声称为历史实机捕获。
- **动作进度模板**：`actMatch` 先从目标尾部提取可选的 `当前/总数` 进度（允许计数与斜杠附近空白、可选 `!` 或 `.` 并转为全角标点），只翻译基础名词，再把 ` 当前/总数` 拼在完整动作短语之后。`Talk to` 的语序特别处理为「与＋目标＋交谈＋计数」，避免出现「与玛塔 1/1交谈」。保留原有 `Bring`→**带来**、`Slay`→**击杀**、`Collect`→**收集**、`Gather`→**采集**、`Find`→**寻找**、`Use`→**使用** 与 `Talk to`→**与……交谈**；`scripts/semantic-coverage.mjs` 的紧凑运行时逐字节同步。
  - 截图同句：`The Girdled Pines: Slay Porcupine 2/5` → **环剥松林：击杀豪猪 2/5**。
  - 同名动作与标点：`The Pale Mother: Slay The Pale Mother 1/1!` → **苍白之母：击杀苍白之母 1/1！**；`The Girdled Pines: Slay Porcupine 1/5` → **环剥松林：击杀豪猪 1/5**；带句号或叹号的标签句分别输出 **环剥松林：击杀豪猪 2/5。**、**环剥松林：击杀豪猪 2/5！**；带多余空白仍归一化为单个空格计数。
  - 交付与交谈：`The Trapper's Count: Bring Notched Stick 1/1` → **捕手的计数：带来刻痕木棍 1/1**；`Quills and Pelts: Bring Porcupine Quill 3/5.` → **尖刺与毛皮：带来豪猪刺 3/5。**；`Small Beer: Talk to Marta 1/1!` → **淡啤酒：与玛塔交谈 1/1！**；`Ask It Nothing: Talk to The Oldest Press 1/1` → **别问它任何事：与最古老的柜子交谈 1/1**。
  - 扩展动词：`Collect Porcupine Quill 3/5` → **收集豪猪刺 3/5**；`Gather Grouse Feather 2/3` → **采集松鸡羽毛 2/3**；`Find Notched Stick 1/1` → **寻找刻痕木棍 1/1**；`Use A Cup of Clear Water 1/1` → **使用一杯清水 1/1**。
- **新增 11 个可复用名词**：`Notched Stick` → **刻痕木棍**、`Ysane's Cup` → **伊珊之杯**、`Registry Seal` → **登记处印章**、`Osric's Lantern` → **奥斯里克的提灯**、`Osric's Ledger` → **奥斯里克的账簿**、`Ninetines' Antlers` → **老九叉的鹿角**、`Verderer's Badge` → **护林官徽章**、`The King's Iron` → **国王的烙铁**、`The Oldest Press` → **最古老的柜子**、`A Lantern` → **一盏灯笼**、`A Stone Seat` → **一张石椅**。它们与既有动词和整句词典配合，使带进度的 Bring / Talk to 目标不再退回英文。
- **回归验证**：`scripts/test-validation.mjs` 新增 `logT18`，对截图原句、三类任务动作、四类扩展动作、独立 Slay、句末标点与空白差异及全部 11 个新名词作逐项直接断言；在真实 DOM 注入 `#wh-v115-wrap`，含带内层 span 的 `text-amber-300 font-semibold` 主句与 amber / emerald / sky 同族行、无 span 的 `Talk to Marta 1/1!` 纯文本行及四个无样式扩展动词行，核对译文、计数位置、全角标点、`className`、子节点数与内层 span 保留。首次运行 80 项中 3 项失败，均为 `Talk to` 一度输出「与玛塔 1/1交谈」；将计数后缀移到完整动作短语之后修正并重建，最终 **80/80 通过，0 页面错误**；关闭验证英文原文与结构完整恢复，再开启重新中文化。串行 `test-content.mjs` **20/20**、`test-userscript.mjs` **16/16**、`test-game-panels.mjs` **17/17**、`scripts/verify.mjs` **31 项通过，failed: []**，四份报告全绿。
- **最终产物实机叠加探针**：`scripts/probe-v1015-release.mjs` 在已登录 `/play/634` 注入最终产物，写入 `work/dynamic-capture/v1015-release-overlay.json`（`capturedAt: 2026-12-19T12:19:50.348Z`、`errors: []`、截图 `v1015-overlay.png`）。核对产物 526,389 字节及 SHA-256 一致，运行时 `1.0.15` 已启用；角色位于 14,10 云杉林、落叶松原。11 项 `actual.catalog` 逐项实得等于预期。本轮未实际击杀豪猪触发原生进度行，证据的 `mode` 明示为在真实已登录页面注入进度日志；注入后主句与各动作词族全部即时中文化，橙色粗体、琥珀/翠绿/天蓝样式与原内层 span 保持，关闭恢复英文原文、再开启重新中文化，`ok: true`。该结果证明最终产物在真实页面的运行时与 DOM 行为，不将注入验证表述为游戏原生触发。
- **构建统计**：`locales/zh-CN.json` 精确词条 4276 → **4287**（新增 11 个可复用目标名词），正则保持 72 条。`scripts/build-dynamic-inventory.mjs` 追加 18 条派生日志，`extract/data/game-log-messages.json` 从 538 增至 **556 条 = 193 条实机捕获 + 363 条派生模板变体**。语义覆盖 **11819/11819 = 100%**；叶子字符串仍为 6375/6375（引擎/动态/组合 **5081**、结构化更新日志 **1254**、有意保留 **40**、未覆盖 **0**），展示属性 435/435，全内容域与日志缺失 0。最终产物 `userscript/weirholt-zh.user.js` 为 **v1.0.15，526,389 字节，SHA-256 `f3d490ab96d5e30a62ca79abec6dc0b2b1a49c62b9757bf8be5980ba0b8dc302`**（`generatedAt: 2026-12-19T12:10:32.442Z`，4287 词条、72 规则、138 条结构化更新日志）。

### v1.0.16 增量修复（区域信息描写全量盘点、战斗/技能/进食日志同族补齐）

本版同时处理两类反馈：地区信息卡的中文标题下仍显示英文描写，以及怒气不足、技能循环保存、受伤鉴定、技能选项与学习页脚、暴击、眩晕、任务交付、进食/饱腹等新一批日志漏译。先核对原始页面结构，再系统采集、补词库与模板并回归构建。

- **区域信息描写盘点口径**：原始未注入页面中，区域信息卡为 `section#scene[aria-label="Where you are"]`，包含 `h2#scene-name`、`p#scene-description`（`title` 同文）。`scripts/probe-v1016-dom.mjs` 保存了原始结构，`scripts/probe-v1016-{step,explore,walk,wild,frontier}.mjs` 在不注入覆盖层的情况下走了 Hollowbrook、Tamarack Reach、The Low Road、The King's Chase 等可达部分；证据包括 `work/dynamic-capture/v1016-raw-dom.png`、`v1016-dead-raw.png`、`v1016-reach-map.json`、`v1016-hollowbrook-map.json`、`v1016-hollowbrook-walk.json`、`v1016-reach-wild-a.json`、`v1016-reach-frontier-{a,b}.json`。将上述状态、其余动态捕获 JSON 和原始 HTML 汇总，得到 **40 个唯一地点、40 条唯一原始描写**；其中 22 条此前已可译，**18 条描写缺失、3 个标题缺失**。本版全部补齐，汇总核对结果为 `scenes 40 / uniqueDescs 40 / translatedDescs 40 / missingDescs 0 / missingTitles []`。
- **范围与限制（不作虚假的全游戏穷尽声明）**：40 是所有已实际读取到原始 `#scene-description`/捕获 JSON 的地点，覆盖幽溪镇及集市广场、沿途落叶松原/国王猎场等部分房间；不等于已取得整个游戏每一区域的文本。研究角色等级低，野外会死亡，部分高级区域与少数已知地名（如 Trapper's Cabin、Beaver Pond、Still Water）的原始描写在本次巡检中未取得；其标题已在词库，但本版不编造未观察到的描写。后续若实机进入新房间，继续按同一采集与词库流程追加。
- **新增 3 个地点标题**：`The Hart's Ford` → **雄鹿渡**、`The Mother's Pit` → **母亲之坑**、`The Pit's Rim` → **坑缘**。其他原始标题原本已有译文，含 `Jack Pine Ridge` → **杰克松岭**、`Frosted Clearing` → **霜覆空地**、`Brannoc's Forge` → **布拉诺克铁匠铺**、`Drovers' Lane` → **赶牲口巷**、`The Fair Field` → **集市广场** 等。
- **新增并核对 18 个场景的完整描写**：截图 `Jack Pine Ridge` → **瘦土上长着细瘦的松树。风从这里钻进来。**；`Frosted Clearing` → **枯草与柳兰的茎秆上，覆着一层白霜。**；`Snowfield` → **雪深及膝，表面结了一层硬壳。往上去的脚印只有你这一串。**；`Tamarack Muskeg` → **金针落叶松下铺着苔藓，踩上去软得像床垫。**；`The Burnt Stand` → **焦黑的树干成排立着。四周已经挖了一圈沟。**；`The Fair Field` → **经年累月的秋日集市，把这片平地上的草踩出了一大片光秃秃的圆圈。有人在中央周围钉下木桩、拉起绳子，又往门柱上钉了一块记名的木板。板上的粉笔字还很新。**；`Drovers' Lane` → **编条篱笆之间是被踩实的泥路，宽得足以赶羊通过。它从镇子的南街一直通到集市广场。**。
  - 城镇：`Brannoc's Forge` → **灼热的锻炉散发着滚滚热浪。刀剑与头盔挂在墙边的钩子上。**；`East Gate` → **城门关着。一根横梁落下，被人用钉子固定住了。横梁在这一侧。**；`The Alderman's House` → **一本账簿摊开在住户名单那一页。页面最后三分之一空着。**；`The Baker's House` → **发面盆上还蒙着布。面团涨起、塌陷，已经风干了。**；`The Merchant's House` → **镇上最好的椅子围着冷掉的壁炉摆成一圈。灰泥墙上有几块颜色较浅的方印，那里曾挂过什么大东西，钉子还留在上面。**；`The Old Registry` → **空荡荡的架子一直顶到房梁。灰尘里留着账簿被搬走后的一圈圈印痕。**；`The Sexton's House` → **门边摆着一排靴子，从大到小。**。
  - 国王猎场：`The King's Ride` → **国王猎场的大道，自北向南笔直如尺。旧日的蹄印、旧日的车辙之上，又压着一道长长的平滑犁沟——那是某个没有脚的东西留下的。**；`The Hart's Ford` → **猎道从铺过石的浅滩涉水而过。水边的滩岸上刻着长长的沟痕，像是有什么沉重的东西被来回拖过许多次。**；`The Mother's Pit` → **坑口宽得像一个集市广场，坑壁被某个极其庞大的东西磨得光滑如镜。坑里盘满了一圈又一圈的东西，正在蠕动。**；`The Pit's Rim` → **坑口周围的地面支离破碎。四周钉着四十根铁桩，桩眼上穿过一根编皮粗索。粗索已被绷紧，扯向坑中央，有几根铁桩甚至被拔了出来。**。
- **动作错误、状态提示与技能界面**：`translateCore` 新增资源不足模板，支持 rage / mana / energy / focus 与可译技能名，`You don't have enough rage for Bash (it costs 10).` → **你的怒气不足，无法使用重击（需要 10 点）。**；`Rotation saved: 1 rule.` / `Rotation saved.` → **技能循环已保存：1 条规则。 / 技能循环已保存。**。鉴定在完美状态之外支持 `The Red Fox is wounded. It should be easy.` → **赤狐受了伤。这应该很轻松。** 与 `The Spruce Grouse is barely standing. It should be easy.` → **云杉松鸡已经快站不稳了。这应该很轻松。**，并保留势均力敌/很轻松两类评估；新增 `A Snowshoe Hare appears.` → **雪鞋兔出现了。**。带技能的选项/悬浮文字使用通用类型模板，`Heroic Strike (skill)` → **英勇打击（技能）**、`Bash (skill)` → **重击（技能）**、`War Cry (skill)` → **战吼（技能）**、`Adrenaline Rush (skill)` → **肾上腺素激增（技能）**、`Cleave (skill)` → **顺劈斩（技能）**、`Enraged Regeneration (skill)` → **狂怒再生（技能）**，其他类型支持 `(spell|ability|food|potion)`。新增 `You have learned Heroic Strike!` → **你已学会英勇打击！**；学习页脚模板 `Learned. 15 rage, instant. Rank 1/8.` → **已学会。15 怒气，瞬发。第 1 阶 / 共 8 阶。**，支持冷却秒/分钟及多阶位。
- **暴击、目标状态、任务完成与食物**：`Your Bash critically hits the Porcupine for 14 damage!` → **你的重击暴击了豪猪，造成 14 点伤害！**，怪物暴击玩家亦支持；两者保留 `.damage-number` 数字、粗体/颜色样式、`data-school` 与 `title`，富文本日志还原/再次本地化正常。目标 HUD 补 `Stunned` / `stunned` / `STUNNED` → **眩晕**，保留徽标大写 CSS。任务提示 `The Girdled Pines is done: hand it in to Old Ysolde.` → **《环剥松林》已经完成：去找老伊索尔德交付。**。食物 `You consume the Bread and recover 30 health.` → **你吃下了面包，恢复了 30 点生命值。**，`You're still full (8.0s).` / `(5.1s).` → **你还很饱（还需 8.0 秒）。 / 你还很饱（还需 5.1 秒）。**，容忍直/弯撇号与小数秒。运行时与紧凑语义镜像逐字节同步。
- **回归验证**：`scripts/test-validation.mjs` 新增 `logT19`，逐项断言新资源错误、保存提示、鉴定、出现、技能类型/学习/页脚、暴击/怪物暴击、任务完成、食物/饱腹、眩晕以及 21 条原始标题/描写映射（18 段场景文本含标题与描写，加 3 个新标题作为独立字符串）；真实 DOM 注入 `#wh-v116-wrap`，核对彩色日志、六项技能 option、`title` 属性、嵌套暴击伤害 span、`uppercase` 眩晕徽标及 18 个场景的 `font-bold text-stone-100` / `italic text-stone-400`，关闭后英文原文与原始结构恢复，再开启重新中文化。最终 validation **86/86 通过，0 页面错误**；串行 content **20/20**、userscript **16/16**、gamePanels **17/17**；`scripts/verify.mjs` **31 项通过，failed: []**，四份报告均为绿。
- **最终构建的实机叠加证据**：`scripts/probe-v1016-release.mjs` 写 `work/dynamic-capture/v1016-release-overlay.json`（`capturedAt: 2026-12-19T13:38:41.854Z`，`ok: true`，`errors: []`）。先读无插件原始登录页，再在相同位置用最终产物读取：坐标 `13, 9`，`Spruce Wood / Black spruce, close and dark, hung with old man's beard.` → **云杉林 / 黑云杉密密匝匝，幽暗阴森，枝上垂着松萝。**，显示区域卡标题、描写与 `title` 属性均中文化且样式保留；截图 `v1016-overlay-raw.png`、`v1016-overlay-actual.png`。新区域卡、10 条普通日志、富文本暴击、眩晕徽标、六个选项与 `title` 在真实登录页面注入后全部为预期中文，截图 `v1016-overlay-verification.png`；关闭后完整恢复英文、原生 span 与属性，再开启重新中文化。探针 `mode` 明确记录注入部分，未把新地点卡或稀有战斗/食物日志声称为本次原生随机触发。
- **构建统计**：`locales/zh-CN.json` 精确词条 4287 → **4311**（+24 = 18 条地点描写 + 3 个标题 + 3 个 Stunned 大小写/首字母形态），正则保持 72。`scripts/build-dynamic-inventory.mjs` 派生样例追加 37 条，`extract/data/game-log-messages.json` 从 556 增至 **593 = 193 条实机捕获 + 400 条派生模板变体**。语义覆盖 **11856/11856 = 100%**；叶子字符串 6375/6375，其中引擎/动态/组合 **5081 条**、结构化更新日志 **1254 条**、有意保留 **40 条**、未覆盖 0；展示属性 435/435，内容域与日志缺失均 0。最终产物 `userscript/weirholt-zh.user.js` 为 **v1.0.16，534,522 字节，SHA-256 `2858b70ed49df72b4136f396438a1566bc88eb25e170db8e2feed95799e90e8f`**（`generatedAt: 2026-12-19T13:28:48.277Z`，4311 词条、72 规则、138 条结构化更新日志）。


### v1.0.17 增量修复（原生确认框、蓝色兽皮名、捕兽者小屋描写）

用户三张新截图分别显示：角色面板点击洗点按钮时弹出的**原生浏览器英文确认框**、蓝色等宽名称 `Lynx Pelt` 未翻译，以及地点卡片标题已是 **捕兽者小屋** 而灰色斜体描写仍是英文。逐项定位并做同族盘点如下。

- **原生确认框**：原始页面中 `window.confirm` 由 LiveView/站点脚本直接调用，仅做 DOM 文本替换的覆盖层看不到浏览器自带的对话框。核心脚本在 `document-start` 对页面可见的 `confirm` 做透明包装（优先 `unsafeWindow`，否则 `window`，防重复包装）：启用时把字符串消息交给 `translateCore`，未知消息原样透传，随后用原始参数调用浏览器原生 `confirm` 并返回其结果；关闭中文后恢复英文消息，菜单重新开启后再次中文化。只接管 `confirm`，不接管 `alert`/`prompt`，不修改按钮上的 `data-confirm` 源属性，不自动确认、取消或改变洗点等操作。
- **原生确认词条（词典精确 3 条 + 模板 2 类）**：`Refund every stat and ability point you've spent? Abilities you bought lock again and ranks reset until you spend the points anew.` → **要返还已花费的所有属性点和技能点吗？你已购买的技能会重新锁定，阶位也会重置，直到你重新花费这些点数。**；`Put every hotkey back to its default?` → **要把所有快捷键恢复为默认设置吗？**；`Put everything in your backpack and materials bag into account storage? Worn gear stays on.` → **要把背包和材料袋中的所有物品都存入账号仓库吗？已穿戴的装备会留在身上。**。动态模板 `/^Abandon (.+?)\? Its progress is lost\.$/` → **要放弃任务“…”吗？已取得的进度将会丢失。**（任务名仍走词典/嵌套翻译），`/^Delete (.+?)\? This cannot be undone\.$/` → **要删除角色“…”吗？此操作无法撤销。**（角色名保留原文）。两条动态模板必须置于旧通用 `Delete …` 规则之前，否则删除角色确认会被提前吞成夹着整句英文的“删除 …”，已由回归测试发现并修复。已归档并盘点的确认来源包括洗点退款、恢复默认快捷键、整包存入仓库、放弃 Empty Larder / Quills and Pelts 等任务，以及删除 Wayfareradte / Aria 等角色。
- **蓝色兽皮名与房间描写**：词典新增 `Lynx Pelt` → **猞猁皮**，沿用已有 `Lynx` → 猞猁、`Wolf Pelt` → 狼皮、`Fox Pelt` → 狐皮、`Hare Pelt` → 野兔皮、`Rimed Pelt` → 凝霜毛皮 的术语；“Lynx Pelt”作为完整物品名精确命中，套用既有蓝色等宽标签/堆叠/掉落模板时同样覆盖。地点标题 `Trapper's Cabin` → **捕兽者小屋** 原本已翻译；本版补其原始描写 `One room, a cold stove, stretching frames on the wall. A notched stick hangs by the door.` → **屋里只有一间房，炉子已经冷了，墙上挂着撑皮木架。门边挂着一根刻痕木棍。**（与既有 `Notched Stick` → 刻痕木棍 一致）。**范围说明**：此前原始页面巡检累计 40 个唯一地点的 40 条描写；本条来自用户截图给出的原文，是新增的第 41 条已归档地点描写，并非本版在原始页面中重新走到该房间；其他未走到的房间（如 Beaver Pond、Still Water）原始描写仍未观察，不宣称全游戏穷尽。
- **回归验证**：`scripts/test-validation.mjs` 新增 `logT20`，断言上述词典与动态模板译文；注册真实浏览器 `dialog` 自动取消处理器，调用页面 `window.confirm` 检查启用时退款/快捷键/仓库/放弃任务/删除角色的中文消息与未知消息英文透传，关闭后显示原始英文、再开启恢复中文；注入 `#wh-v117-wrap` 验证两个蓝色 `Lynx Pelt` → **猞猁皮**（`font-mono text-sky-300`）、捕兽者小屋标题（`font-bold text-white`）与灰色斜体描写（`italic text-stone-400`）及关闭恢复/重开中文化。最终 **93/93 通过，0 页面错误**；content **20/20**、userscript **16/16**、gamePanels **17/17** 全部通过。
- **实机探针与证据边界**：`scripts/probe-v1017-release.mjs` 分别在未加载覆盖层的原始页、仅加载最终产物的页面中登录并打开真实角色面板，点击真实 `#respec-button` 触发原生对话框，记录原文/中文并一律**取消**；证据 `work/dynamic-capture/v1017-release-overlay.json`（`ok: true`、`errors: []`、10 项检查全真）与 `v1017-release-raw-character.png`、`v1017-release-overlay-character.png`、`v1017-release-overlay-zh.png`、`v1017-release-overlay-en.png`。洗点确认由真实按钮自然触发；其余确认族通过真实已加载页面调用 `window.confirm` 验证，蓝名掉落与捕兽者小屋卡片通过在该页面**注入对应 DOM** 验证，并核对计算样式、关闭英文/样式恢复和重新开启，不把注入案例说成自然掉落或旅行触发。
- **构建统计**：`locales/zh-CN.json` 精确词条 4311 → **4316**（+5：三条原生确认、`Lynx Pelt`、捕兽者小屋描写），正则保持 72。`scripts/build-dynamic-inventory.mjs` 派生样例追加 9 条，`extract/data/game-log-messages.json` 从 593 增至 **602 = 193 条实机捕获/房间文案 + 409 条派生模板变体**。语义覆盖 **11865/11865 = 100%**；界面叶子仍 6375（5081 规则直接覆盖 + 1254 更新日志结构覆盖 + 40 有意保留，未覆盖 0），展示属性仍 435/435。最终构建 `userscript/weirholt-zh.user.js` v1.0.17，**536,902 字节**，SHA-256 `75f2914a7c230e6ed15fb9ad112f5295a1d99d719aad281a463ec5da003b92c5`；`scripts/verify.mjs` 31 项全部通过，四份测试报告均为绿。
### v1.0.18 增量修复（小数秒眩晕日志与冠词命名生物）

- **问题根因**：用户截图中的橙色战斗日志 `The Porcupine is stunned for 2.5s!` 未被既有整数秒模板 `/^The (.+) is stunned for (\d+)s!$/` 命中，因而原样显示英文；同屏其他已汉化日志保持不变。
- **数值模板修复**：核心脚本与 `scripts/semantic-coverage.mjs` 镜像同步改为 `/^The (.+) is stunned for (\d+(?:\.\d+)?)s!$/`，捕获整数、小数及多位小数秒并保留原始数字文本，沿用既有中文句式。截图原文 → **豪猪被眩晕了 2.5 秒！**；同族 `The Snowshoe Hare is stunned for 1.5s!` → **雪鞋兔被眩晕了 1.5 秒！**、`The Red Fox is stunned for 0.5s!` → **赤狐被眩晕了 0.5 秒！**、`The Spruce Grouse is stunned for 1.0s!` → **云杉松鸡被眩晕了 1.0 秒！**、`The Porcupine is stunned for 1.25s!` → **豪猪被眩晕了 1.25 秒！**；整数回归 `The Snowshoe Hare is stunned for 1s!` → **雪鞋兔被眩晕了 1 秒！**。
- **同族命名生物修复**：新增命名目标断言时发现，日志正则已去掉定冠词 `The`，而 `mobZh` 仅直接查 `Pale Mother`，词库却以 `The Pale Mother` 收录，导致产生半英半中的 `Pale Mother被眩晕了…`。核心与语义镜像的 `mobZh` 改为先直接翻译，未命中时再以 `The ` + 名称回退；`The Pale Mother is stunned for 2.5s!` → **苍白之母被眩晕了 2.5 秒！**。该共享解析器同时服务其他生物命中、暴击、攻击等日志，因此其他以 `The` 开头且已收录的命名生物同样受益；普通动物仍直接命中既有词条，无译文时保留原名。
- **词库与派生样例**：本版不增删词库条目，`locales/zh-CN.json` 仍 4316 条、规则 72 条（仅版本号更新为 1.0.18）；新增 4 条小数秒派生样例到 `scripts/build-dynamic-inventory.mjs`（2.5s 豪猪、1.5s 雪鞋兔、0.5s 赤狐、1.0s 云杉松鸡），动态清单由 409 增至 **413 = 193 条实机捕获/房间文案 + 413 条派生模板变体 = 606**。
- **回归验证**：`scripts/test-validation.mjs` 新增 `logT21` 纯文本断言（含小数、多位小数、命名生物与整数回归），并注入 `#wh-v118-wrap` 四条 `text-amber-300` 日志，覆盖外层 `<span>` 与纯文本直接子节点两种结构；检查父级 class、子节点数量、中文文本、关闭后英文原文与节点结构恢复、重新开启后再次中文化。最终 **96/96 通过，0 页面错误**。串行 content **20/20**、userscript **16/16**、gamePanels **17/17**（首次旋转面板瞬时未打开，单独重跑通过，最终报告为绿）；`scripts/verify.mjs` **31 项通过，failed: []**。
- **实机探针与证据边界**：`scripts/probe-v1018-release.mjs` 使用本地研究会话分别在未加载覆盖层的原始页和加载最终产物的真实页面登录（同一角色位置 `13, 9`，`Spruce Wood / 云杉林`）。原始页无 `__WEIRHOLT_ZH__` 且注入日志保持英文；真实覆盖层报告 API 版本 `1.0.18`，7 条含小数/命名生物/整数回归的样式化日志全部中文，`text-amber-300`、计算颜色、字号、字重与原始页一致，关闭后 7 条恢复英文、重开恢复中文。证据 `work/dynamic-capture/v1018-release-overlay.json`：`capturedAt: 2026-12-19T14:27:02.333Z`、`ok: true`、`errors: []`，10 项检查全真；截图 `v1018-release-{raw,overlay-zh,overlay-en,overlay-rezh}.png`。**重要边界**：本次没有在实机战斗中自然触发小数秒眩晕；原始页与覆盖层上的日志行均为真实页面上的 DOM 注入，仅用于验证实际运行脚本的翻译与开关行为，不将注入案例说成原生随机触发。
- **构建统计与产物**：最终 `userscript/weirholt-zh.user.js` v1.0.18，536,941 字节，SHA-256 `ff7d55fe86b1a66f8ec5d4d3d21983669faf797379a5fac95f34fb7920d8b272`，`generatedAt: 2026-12-19T14:18:48.711Z`；词条 4316、规则 72、结构化更新日志 138。词库 `locales/zh-CN.json` revision `e412c234e9d9e4c8e3636c1c3e6c5543c9cbfed65bf9f42d367bb06b5a0874b0`，核心 `userscript/weirholt-zh.core.js` revision `716e824d9de665666e092b61f36fd29e695e0ed164e31213cfad455ef8635210`，验证脚本 revision `1e2211c725b041873e006fbfb2dff009080cd57c13ec8de3fc7175f1a36f79fa`。语义覆盖 **11869 / 11869 = 100%**；有效叶子仍 6375（规则直接覆盖 5081 + 更新日志结构覆盖 1254 + 有意保留 40，未覆盖 0），展示属性 435/435。
### v1.0.19 增量修复（自动刷怪双姿态提示、still-on 警告与攻击状态）

- **截图漏译**：`Auto-grind is still on (aggressive). Type /auto off to stop.` 原样显示英文；新增精确词条译为 **自动刷怪仍在开启（进攻姿态）。输入 /auto off 即可停止。**，并补齐 `(defensive)` → **自动刷怪仍在开启（防御姿态）。输入 /auto off 即可停止。** 与无括号变体 → **自动刷怪仍在开启。输入 /auto off 即可停止。**。`/auto off` 命令与数字/标点原样保留。
- **同族盘点（实机原始页探针）**：游戏更新双姿态后，`/auto`、`/auto on`、`/auto off`、`/auto aggressive`、`/auto defensive`、`/stop` 与 Auto-grind / 姿态按钮产生的提示中有 7 条自动刷怪提示及 1 条攻击状态仍未入词库，本版一并补齐：
  - `Auto-grind is aggressive: you fight whatever is in the room with you.` → **自动刷怪处于进攻姿态：你会与房间里的任何生物战斗。**
  - `Auto-grind is defensive: you only fight what attacks you.` → **自动刷怪处于防御姿态：你只会与攻击你的生物战斗。**
  - `Auto-grind is on: you only fight what attacks you.` → **自动刷怪已开启：你只会与攻击你的生物战斗。**
  - `Auto-grind is already on.` → **自动刷怪已经开启。**；`Auto-grind is already off.` → **自动刷怪已经关闭。**；`Auto-grind is already aggressive.` → **自动刷怪已经处于进攻姿态。**；`Auto-grind is already defensive.` → **自动刷怪已经处于防御姿态。**
  - `You aren't attacking anything.` → **你没有在攻击任何目标。**
  - 既有 `Auto-grind is on: you fight whatever is in the room with you.`、`Auto-grind is off. You finish the fight you're in.`、`Auto-grind is off.` 维持原译。
- **词库与动态清单**：`locales/zh-CN.json` 精确词条 4316 → **4327**（+11），正则保持 72；新证据 `work/dynamic-capture/v1019-auto-grind-raw.json` 被 `scripts/build-dynamic-inventory.mjs` 收集为 8 条实机捕获，派生样例 +11，动态清单 **625 = 201 条实机捕获/房间文案 + 424 条派生模板变体**；总语义单元 **11888/11888 = 100%**，界面叶子仍 6375（5081 + 1254 + 40 有意保留，未覆盖 0），展示属性 435/435。
- **回归验证**：`scripts/test-validation.mjs` 新增 `logT22` 纯文本断言，并在 `#wh-v119-wrap` 注入四条带日志 class 的文本，验证 `text-sky-300` / `text-stone-200` / `whitespace-pre-wrap` 与内层 `<span>` 保留、关闭还原英文、再次开启恢复中文；**99/99 通过，0 页面错误**。串行 content **20/20**、userscript **16/16**、gamePanels **17/17**，`scripts/verify.mjs` **31 项通过，failed: []**。
- **实机探针与证据边界**：`scripts/probe-v1019-release.mjs` 在未加载覆盖层的原始页与加载最终产物的页面分别执行同一套命令/按钮流程，原始页捕获全部 10 类英文提示，覆盖层全部中文且无英文残留，关闭后还原英文、重开后重新中文化，结束时自动刷怪恢复关闭；证据 `work/dynamic-capture/v1019-release-overlay.json`（`ok: true`、`errors: []`、9 项检查全真）与 `v1019-release-{raw,overlay-zh,overlay-en,overlay-rezh}.png`。**边界**：截图中的 still-on 行本次未在实机战斗中自然触发（相关提示由用户截图给出），在两侧真实页面以 DOM 注入验证文本、日志样式与开关往返，不把它说成原生随机触发；其余命令/姿态提示为本版实机命令和按钮真实产生。
- **构建产物**：最终 `userscript/weirholt-zh.user.js` v1.0.19，**538,083 字节**，SHA-256 `32b1300ea51a82f750c8990336a15edf1992848df39c1458f78a209fc70a06c1`，`generatedAt: 2026-12-20T07:09:55.832Z`；词条 4327、规则 72、更新日志 138。
### v1.0.20 增量修复（「下一步」交付提示的问号占位与不可见字符地图标记）

- **截图漏译**：用户截图中「下一步」栏显示 `回到Brannoc (the 7 on the map)那里交付任务。`，英文 NPC 名与地图标记括号残留在中文句中。`translateCore` 的 `questBackHint` 模板原先只接受 `(\d+)` 地图标记，一旦标记为实机新出现的 `?` 占位（未解析出房间编号时），或括号内夹带零宽字符，就会把整段 `Brannoc (the ? on the map)` 误当作 NPC 名字原样保留。
- **运行时修复**：`userscript/weirholt-zh.core.js` 与覆盖率镜像 `scripts/semantic-coverage.mjs` 同步把 `questBackHint` 改为 `(?: \(the ([^()]+?) on the map\))?`，按标记类型输出：纯数字 → **回到布拉诺克那里（地图上的 7 号标记）交付任务。**；`?` 等未解析标记 → **回到布拉诺克那里（地图上的标记）交付任务。**；无括号仍为 **回到布拉诺克那里交付任务。**。同时 `normalizeSpace` 在匹配前剔除零宽空格/零宽连接符/词连接符/软连字符/BOM（`\u200b-\u200d\u2060\ufeff\u00ad`），保证真实 DOM 中的不可见字符不会阻断模板命中。
- **实机原始页发现**：游戏当前实际「下一步」提示在本机角色位于 Hollowbrook 时原始文本为 `Go back to Marta (the ? on the map) to hand in a quest.`（`Next` 标签 + `#next-step-text`，标记为 `?`）；旧产物会输出 `回到Marta (the ? on the map)那里交付任务。`。本版修复后覆盖层真实页面显示 **下一步　回到玛塔那里（地图上的标记）交付任务。**
- **词库与动态清单**：本版不新增精确词条（`locales/zh-CN.json` 仍 4327 条、规则 72 条，版本号更新为 1.0.20）；`scripts/build-dynamic-inventory.mjs` 新增 `?` 标记与带 `Brannoc` 人名的 4 条派生样例，动态清单由 625 增至 **628 = 201 条实机捕获/房间文案 + 427 条派生模板变体**（`extract/data/game-log-messages.json`），总语义单元 **11891/11891 = 100%**，界面叶子仍 6375（5081 + 1254 + 40 有意保留，未覆盖 0），展示属性 435/435。
- **回归验证**：`scripts/test-validation.mjs` 新增 `logT23` 纯文本断言（`?`、数字 7、无括号、`Brannoc`/`Marta` 参数化）与 `#wh-v120-wrap` 真实 DOM 注入（`Next` 标签、`?` 标记、数字 7、夹带零宽空格的地图标记）；验证 `.line-clamp-2` 等 class 与无子节点结构保留、关闭后英文原文恢复、重新开启后再次中文化，最终 **102/102 通过，0 页面错误**。串行 content **20/20**、userscript **16/16**、gamePanels **17/17**（首跑旋转面板瞬时未打开，单独重跑通过），`scripts/verify.mjs` **31 项通过，failed: []**。
- **实机探针与证据边界**：`scripts/probe-v1020-release.mjs` 在未加载覆盖层的原始页与加载最终产物的真实页面各自打开角色页面，读取 `#next-step-text` 与 `Next` 标签：原始页 `Go back to Marta (the ? on the map) to hand in a quest.` / `Next`，覆盖层 **回到玛塔那里（地图上的标记）交付任务。** / **下一步**；并在真实覆盖层页面注入 `Brannoc (the 7 on the map)`、`Brannoc (the ? on the map)` 与夹带 `\u200b` 的 7 标记三条提示，确认分别输出 **回到布拉诺克那里（地图上的 7 号标记）交付任务。**、**回到布拉诺克那里（地图上的标记）交付任务。** 与同样正确结果；关闭后全部还原英文原文，重开后再次中文化。证据 `work/dynamic-capture/v1020-release-overlay.json`（`ok: true`、`errors: []`、7 项检查全真）与 `v1020-{raw,overlay-zh,overlay-en,overlay-rezh}.png`、`v1020-next-step-{zh,rezh}.png`。**边界**：截图中带数字 7 的 `Brannoc` 提示未在本机角色上自然出现，以真实页面 DOM 注入验证；实机自然观测到的是问号占位的 `Marta` 版本。
- **构建产物**：最终 `userscript/weirholt-zh.user.js` v1.0.20，**538,294 字节**，SHA-256 `9dd7d521ba93c509b3cf46416d66d3c07681c2beabcd9d9aafa3418b23acc60b`，`generatedAt: 2026-12-20T07:26:51.334Z`；词条 4327、规则 72、更新日志 138。
### v1.0.21 增量修复（任务对白、场景名、生物描述、空槽位、饱食留食与采集提示/进度条）

- **截图漏译（9 张）**：用户一次性给出 9 张截图，涉及：任务完成对白 `Old Ysolde: "The trees will scar over, dear. The woodcutter will be glad of it. Take this, it's what the stand would have cost them."` 与 `Brannoc: "Good and sharp. Here, I made these up while you were gone. Nobody else to make them for."`；场景名 `Aspen Stand`；生物查看 `A Timber Wolf (level 3). A big grey wolf, lean with the coming winter. It is not alone.`；装备栏 `Nothing worn in your hands slot`（旧规则只替换 `装备栏为空`，槽位 `hands` 未翻）；满血进食 `You're already in fine shape. Save the Bread for later.`；采集经验 `Digging XP` / `+1`；采集被战斗打断与返回 `The fight interrupts your dirt patch work.` / `You go back to the Dirt Patch.`；采集进度条 tooltip `Gather bar: each action yields when it is full. A fight pauses it; leaving the room stops it.`（`Gather bar` 标签同时漏翻，且 `Gather` 动词模板会把该句误拼成「采集bar: …」）。
- **运行时修复**：`userscript/weirholt-zh.core.js` 与覆盖率镜像 `scripts/semantic-coverage.mjs` 同步新增：`nothingSlotMsg`（`Nothing worn in your <slot> slot` 槽位名映射：主手/副手/头部/胸部/手部/腿部/脚部/戒指/武器 → **手部装备栏为空** 等）；`colonQuoteMsg`（`<speaker>: "<quote>"` 冒号引号整句，speaker 与引号内容分别递归翻译）；`alreadyFineSaveMsg` / `alreadyFineMsg`（→ **你的状态已经很好。把面包留到以后吧。** / **你的状态已经很好。**）；`profXpGainMsg` / `profXpLabelMsg` 与 `titleWords`、`nodeNameZh` 辅助（`Digging XP +1` → **挖掘 经验 +1**、`Digging XP` → **挖掘 经验**）；`fightInterruptMsg`（`The fight interrupts your <node> work.` → **战斗打断了你的泥土坑采集工作。**，节点名自动首字母大写后查词，铜矿脉/松树等变体同样生效）；`goBackNodeMsg`（`You go back to the <node>.` → **你回到了泥土坑。**）。`actMatch` 增加未命中目标名时的短路 `return null`，防止 `Gather bar: …` 被当成进度动作误配。
- **词库与动态清单**：`locales/zh-CN.json` 精确词条 4327 → **4333**（+6：两段任务对白、`Aspen Stand` → **白杨林**、`A Timber Wolf` 描述、`Gather bar` 完整提示与短标签），规则保持 72；`scripts/build-dynamic-inventory.mjs` 追加 20 条派生样例，动态清单 628 → **648 = 201 条实机捕获/房间文案 + 447 条派生模板变体**；语义覆盖 **11911/11911 = 100%**，叶子字符串仍 6375（规则直接覆盖 5078 + 更新日志 1257 + 有意保留 40，未覆盖 0），展示属性 435/435，各内容域缺失 0。
- **回归验证**：`scripts/test-validation.mjs` 新增 `logT24` 纯文本断言（含拆句/引号/首字母变体）与 `#wh-v121-wrap` 真实 DOM 注入（带 speaker span 的两段对白、场景标题、森林狼描述、手部空槽、饱食留食、挖掘经验、采集打断/返回、`Gather bar` 的 `title` 属性与文本），验证 class 与内层 span 保留、`title` 属性翻译、关闭后还原英文、再开启重新中文化；**105/105 通过，0 页面错误**。其余 content **20/20**（首次运行更新日志切换用例偶发超时，重跑通过）、userscript **16/16**、gamePanels **17/17**（研究角色此前交任务后无进行中任务，先接取「环剥松林」恢复进行中状态后通过），`scripts/verify.mjs` **31 项通过，failed: []**。
- **实机探针与证据边界**：`scripts/probe-v1021-release.mjs` 在未加载覆盖层的原始页与加载最终产物的真实页面分别打开 Hollowbrook 任务面板：原始 `Old Ysolde: "Staves, trinkets, things that hum at night…"` → 覆盖层 **老伊索尔德：“法杖、小玩意儿，还有夜里会嗡嗡响的东西……”**，speaker 的 `font-semibold not-italic text-base-content` 与 `rounded-lg` 样式保留；其余 9 类截图文本在真实覆盖层页面以 DOM 注入验证译文、class、`title` 属性以及关闭英文还原/重开中文化全部通过。证据 `work/dynamic-capture/v1021-release-overlay.json`（`ok: true`、`errors: []`，截图 `v1021-{raw,overlay-zh,overlay-en,overlay-rezh}.png`）。**边界**：`Aspen Stand`、`Timber Wolf` 描述、`Gather bar` 等在本次实机位置未自然出现，属真实页面 DOM 注入验证；原生自然观测到的是任务面板中的 Old Ysolde 实时对白。
- **构建产物**：最终 `userscript/weirholt-zh.user.js` v1.0.21，**541,523 字节**，SHA-256 `af8c3d7338291024b5962340fa7df4465ba8bb4e82be9425b06cf7671d41aabe`，`generatedAt: 2026-12-20T07:47:07.827Z`；词条 4333、规则 72、更新日志 138。
### v1.0.22 发布（GitHub 仓库与 ScriptCat 上架/自动同步）

- **发布元数据**：`scripts/build-userscript.mjs` 元数据头新增 `@homepageURL`、`@supportURL`、`@updateURL`、`@downloadURL`（指向 `https://raw.githubusercontent.com/LinLei0102/weirholt-zh/main/userscript/weirholt-zh.user.js`）、`@icon`（`https://weirholt.com/images/apple-touch-icon-4463b03dfe2fe19ea71e7d36574d726c.png?vsn=d`，已验证 `Content-Type: image/png`）与 `@license MIT`；`scripts/verify.mjs` 同步校验版本 `1.0.22` 与这些元数据。
- **GitHub**：初始化 git 仓库并推送到公开仓库 <https://github.com/LinLei0102/weirholt-zh>（`main` 分支；`private/`、`node_modules/`、`.workbuddy/`、`*.log` 不入库）。
- **ScriptCat**：通过 API 创建脚本条目 ID **9764**（<https://scriptcat.org/zh-CN/script-show-page/9764>），初始版本 1.0.22；`PUT /api/v2/scripts/9764/sync` 绑定 `sync_url` 为上述 raw 直链、`content_url` 为 `tools/scriptcat-content.md` raw 直链、`sync_mode: 1`（自动）。
- **同步工具链**：新增 `tools/scriptcat-sync.mjs`（环境变量 `SCRIPT_CAT_KEY` 优先，否则从本机 Skill 发布手册读取；比对远程版本，落后才 `PUT /api/v2/scripts/9764/code`，错误日志打码）、`tools/pre-commit.mjs`、`tools/pre-push.mjs`、`.githooks/`、`.github/workflows/release-sync.yml`（push `main` 且脚本相关文件变动时用仓库 Secret `SCRIPT_CAT_KEY` 同步）、`tools/scriptcat-content.md` 与 `LICENSE`。Key/Secret 均不入库。
- **构建产物**：最终 `userscript/weirholt-zh.user.js` v1.0.22，**541,994 字节**，SHA-256 `a2becc52236019bec090a4c0d634f6070730d9baa0fe95f18d7cd7185b220647`，`generatedAt: 2026-12-20T08:04:59.552Z`；词条 4333、规则 72、更新日志 138 不变，语义覆盖 11911/11911 = 100%，`verify.mjs` 31 项通过。
### v1.0.23 补漏翻（重新登录欢迎提示）与 ScriptCat 审核复盘

- **截图漏译**：蓝色提示条 `Welcome back!` 未翻译。
- **词库与规则**：`locales/zh-CN.json` 精确词条 4333 → **4335**（`Welcome back!` → **欢迎回来！**、`Welcome back` → **欢迎回来**），动态规则 72 → **74**（`welcome-back-player-bang` / `welcome-back-player-dot`：`Welcome back, <name>!` → **欢迎回来，<name>！**、`Welcome back, <name>.` → **欢迎回来，<name>。**）；`scripts/build-dynamic-inventory.mjs` 追加 4 条派生样例，动态清单 648 → **652 = 201 实机捕获 + 451 派生**；语义覆盖 **11915/11915 = 100%**（叶子字符串 6375 = 5078 规则直接覆盖 + 1257 结构化更新日志 + 40 有意保留，展示属性 435/435）。
- **回归验证**：`scripts/test-validation.mjs` 新增 `logT25` 纯文本断言与 `#wh-v123-wrap` 蓝色 alert DOM 注入（保留 `svg` 图标与 class）的译文、关闭还原英文、重开再次中文化断言，**108/108 通过，0 页面错误**；其余 content **20/20**、userscript **16/16**、gamePanels **17/17**，`scripts/verify.mjs` **31 项通过**。`scripts/probe-v1023-release.mjs` 在真实覆盖层页面验证同类提示条（`work/dynamic-capture/v1023-release-overlay.json`，`ok: true`，截图 `v1023-overlay-zh.png`）。**证据边界**：真实重连 flash 提示为瞬时消息，本次未自然捕获，采用真实页面 DOM 注入验证。
- **ScriptCat 审核复盘**：12-20 16:06 创建条目 9764 后，16:11 收到站内通知 `script.audit.rejected`（`audit_id: 3984`），`params.reason` 为空、条目状态卡在 `status=3`（审核中、对外 404），管理日志仅有本人 `script_create`，属 AI 预审空原因误杀（与油猴中文网帖 10461/10464 同类现象）；随后条目自行恢复为 `status=1`（已发布），无需改元数据重提。检查时仍可读 `/api/v2/notifications` 与 `/api/v2/scripts/:id/audit-logs`（Bearer Key 即可）。
- **构建产物**：最终 `userscript/weirholt-zh.user.js` v1.0.23，**542,265 字节**，SHA-256 `cc86af42ed5acd20f03111d24995377c2de0a34dd49c4ad658cd5a373245f757`，`generatedAt: 2026-12-23T06:58:13.039Z`；词条 4335、规则 74、更新日志 138。
### v1.0.24 补漏翻（角色表「技能与法术」技能名、消耗与描述）

- **截图漏译**：角色表技能详情中 `Staff Strike`、`Meditate`、`no mana · Instant · 6s cooldown`、`A quick blow with your staff for 120% weapon damage.` 未翻译；根因是这些文案未入词库，且 ` · ` 组合规则对大写的 `Instant` 与 `no mana` 片段无词条可用，导致整行漏翻。
- **词库与规则**：精确词条 4335 → **4339**（`Staff Strike` → **法杖打击**、`Meditate` → **冥想**、`A quick blow with your staff for 120% weapon damage.` → **用法杖快速一击，造成 120% 武器伤害。**、`no mana · Instant · 6s cooldown` → **无法力 · 瞬发 · 6 秒冷却**）；结构化规则 74 → **75**（`staff-quick-blow`：按百分比泛化描述）；核心脚本与覆盖率镜像同步新增 `abilityMetaPartZh`，通用处理 `消耗 · 瞬发/施法 · 冷却` 元信息，统一「N 秒冷却」口径且大小写不敏感。派生动态样例 +7 至 **659 = 201 实机捕获 + 458 派生**；语义覆盖 **11922/11922 = 100%**。
- **回归验证**：`scripts/test-validation.mjs` 新增 `logT26` 与 `#wh-v124-wrap` 角色表技能详情 DOM 注入（保留 class）的译文、英文还原与重开中文化断言，**111/111 通过，0 页面错误**；其余 content **20/20**、userscript **16/16**、gamePanels **17/17**，`scripts/verify.mjs` **31 项通过**。`scripts/probe-v1024-release.mjs` 在真实角色表确认「重击」详情汉化，并以截图同结构 DOM 验证译文与开关往返（`work/dynamic-capture/v1024-release-overlay.json`，5 项全真，截图 `v1024-overlay-zh.png`）。**证据边界**：当前研究角色为 Warrior，无法自然看到 `Staff Strike` / `Meditate` 所属职业，故采用真实页面同结构 DOM 注入验证。
- **构建产物**：最终 `userscript/weirholt-zh.user.js` v1.0.24，**543,690 字节**，SHA-256 `ebf6dd3be21296f5159e752afccb78111ccb88eb83c989c19b90611b3131546f`，`generatedAt: 2026-12-24T04:39:52.755Z`；词条 4339、规则 75、更新日志 138。

## 6. 后续维护建议

1. 游戏更新后运行提取脚本，用 `scripts/semantic-coverage.mjs` 查看是否有新未覆盖项；`verify.mjs` 会在覆盖率非 100% 时直接失败。
2. 新专名先登记到 [glossary.md](glossary.md)，并同步 `scripts/normalize-terminology.mjs` 中对应规则或词库。
3. 新增技能/属性描述按现有文风翻译，保留数字、等级、命令与百分比；每批仍建议让独立审校子智能体过一遍术语与语义。
4. 更新日志类长文可继续保留结构化块格式，以兼顾结构保真、整体语序与开关还原。
