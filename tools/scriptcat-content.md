# Weirholt 简体中文汉化

为在线文字 MUD / RPG 网页游戏 **Weirholt**（<https://weirholt.com/>）制作的简体中文用户脚本，可直接配合 Tampermonkey（篡改猴）或 ScriptCat（脚本猫）使用。

脚本完全在浏览器端做 DOM 文本替换与结构化内容渲染：**不修改游戏服务器、不拦截或改写网络请求、不读取账号密码**。游戏本体及其内容的权利归 Weirholt 原作者所有，本脚本只包含界面与文本的简体中文译文。

## 功能特性

- 覆盖游戏主界面、导航、登录/注册、角色创建、背包、仓库、任务、技能循环、按键绑定、显示设置、卡牌图鉴、采集、狩猎、传送、商店、制作、公会、战斗日志与公共百科页面。
- 完整物品（723 件）、任务（149 条）、配方（81 条）与 138 条更新日志正文的简体中文译文。
- 支持 LiveView 动态渲染后的界面；输入框内玩家输入与命令保持原文；只翻译 `placeholder`、`title`、`aria-label`、`aria-valuetext`、`alt`、`optgroup label` 等展示属性。
- 原生 `window.confirm` 对话框在显示前本地化提示文案，并保持浏览器原生确认/取消行为。
- 脚本管理器菜单提供「切换中文 / 显示英文原文」「重新扫描当前页面」「查看汉化状态」。
- 自动跟随 GitHub 仓库版更新（`@updateURL` / `@downloadURL` 指向本仓库 `main` 分支），推送到 `main` 后由 GitHub Webhook 自动同步到 ScriptCat 条目。

## 安装与使用

1. 安装 [Tampermonkey](https://www.tampermonkey.net/) 或 [ScriptCat](https://scriptcat.org/) 浏览器扩展。
2. 选择任一安装方式：
   - ScriptCat 脚本页：<https://scriptcat.org/zh-CN/script-show-page/9764>
   - 直接安装（raw）：<https://raw.githubusercontent.com/LinLei0102/weirholt-zh/main/userscript/weirholt-zh.user.js>
3. 打开或刷新 <https://weirholt.com/>，界面即显示简体中文。
4. 需要对照英文原文时，在扩展菜单中点击「切换中文 / 显示英文原文」。

## 兼容性与范围

- 适配 Weirholt 网页版；游戏更新后可能需要跟进新文案，欢迎在 GitHub Issues 反馈漏翻或误译。
- 玩家名、聊天内容、可编辑字段及未收录的未知英文保持原文。
- 本脚本仅包含浏览器端汉化层，不分发游戏源码、美术、音频或地图等专有素材。

## 项目与更新

- GitHub 仓库：<https://github.com/LinLei0102/weirholt-zh>
- 问题反馈：<https://github.com/LinLei0102/weirholt-zh/issues>
- License：MIT（仅汉化脚本代码）

## 更新日志

### v1.0.22

- 首个公开上架版本：整合 v1.0.21 的全部汉化与修复（任务对白、场景名、生物描述、装备槽位、饱食提示、采集经验与进度条等）。
- 补充 `@updateURL` / `@downloadURL` / `@icon` / `@homepageURL` / `@supportURL` / `@license` 元数据，接入 GitHub 自动更新与 ScriptCat 仓库同步。

### v1.0.21 及更早

- 详见仓库 <https://github.com/LinLei0102/weirholt-zh/blob/main/README.md> 的版本记录。
