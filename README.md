# Paseo TPS Plugin

**简体中文** · **[Paseo 插件文档](https://paseo.sh/docs/plugins)**

[![Paseo 0.19.1+](https://img.shields.io/badge/Paseo-0.19.1%2B-blue)](https://github.com/getpaseo/paseo)
[![版本 0.0.2](https://img.shields.io/badge/Version-0.0.2-blue)](https://github.com/jecyxyf/Paseo-TPS-Plugin/tree/0.0.2)
[![MIT 许可](https://img.shields.io/badge/License-MIT-green)](./LICENSE)
[![GitHub Star 数](https://img.shields.io/github/stars/jecyxyf/Paseo-TPS-Plugin?style=social)](https://github.com/jecyxyf/Paseo-TPS-Plugin)

> [!NOTE]
> **写在前面**
>
> 这是一个挂在右侧栏的小工具，用来看看 AI 跑得多快、用了多少 Token。
>
> - **后台采集**　Paseo 插件后台会读取本机会话日志，自动更新请求速度和 Token 用量。
> - **本地保存**　统计保存在本机 SQLite，原始会话日志留在设备上。
> - **当前范围**　`0.0.2` 面向本地工作区，支持当前数据、个人统计和主题设置。
>
> 希望这个插件可以给您的编程旅途带来快乐。

## 1. 项目描述

Paseo TPS Plugin 在 Paseo 右侧栏显示 AI 请求的 Token 用量和生成速度。你可以查看当前工作区、通过交互图表与 365 天活跃星图回顾个人用量，也可以自由定制面板主题。

插件支持本地工作区，提供 17 种界面语言，并记住上次选择的语言和页签。

## 2. 界面预览

在 Paseo 工作区右侧栏的 **文件**、**更改** 旁打开 **TPS**，即可切换 **当前数据**、**个人统计**和 **天梯榜**。

*下方动图和截图来自 Orca TPS Plugin v1.6.8，使用示例数据，用于展示本项目移植的动效与设置。 [上游预览素材](https://github.com/jecyxyf/Orca-TPS-Plugin/tree/v1.6.8/assets/readme/zh-CN)*

<table>
  <tr>
    <td width="33%" align="center">
      <img src="https://raw.githubusercontent.com/jecyxyf/Orca-TPS-Plugin/v1.6.8/assets/readme/zh-CN/current-data.gif" width="100%" alt="当前数据动态示例，展示新请求卡片特效与速度指标"><br>
      <sub><b>当前数据</b></sub>
    </td>
    <td width="33%" align="center">
      <img src="https://raw.githubusercontent.com/jecyxyf/Orca-TPS-Plugin/v1.6.8/assets/readme/zh-CN/personal-stats.gif" width="100%" alt="个人统计动态示例，展示数字滚动、增量高亮和星图闪烁"><br>
      <sub><b>个人统计</b></sub>
    </td>
    <td width="33%" align="center">
      <b>天梯榜</b><br>
      <sub>0.0.2 预留页签</sub>
    </td>
  </tr>
</table>

## 3. 功能描述

### 3.1 当前数据

- 跟随当前 Paseo 工作区，最多显示最近 100 次请求，并展示对应的 Harness 图标、子代理和代理标识及更新时间。
- 查看模型、输出量（Tokens）、生成速度（tokens/s）、请求耗时、首字延迟和缓存命中率。速度提示会注明是否为估算，缺少的数据用 `—` 表示。
- 桌面与 Web 面板收到新请求时触发极光边框流光与彩虹星尘粒子动画，可见卡片的 Harness 图标还会随机做出小动作。
- 标题栏的 Paseo TPS 图标和星标按钮都可以跳转到 [本项目的 GitHub 仓库](https://github.com/jecyxyf/Paseo-TPS-Plugin)。

<p align="center">
  <img src="https://raw.githubusercontent.com/jecyxyf/Orca-TPS-Plugin/v1.6.8/assets/readme/zh-CN/current-data.jpg" width="270" alt="当前数据示例，展示不同工具的请求卡片">
</p>

### 3.2 个人统计

- 顶部按钮可切换**按天数**或**按完整小时**统计，支持查看 **1 天、7 天、30 天和 365 天**的本机用量。
- 汇总显示总用量（含缓存读写）、请求数和今日最大单次速度。桌面与 Web 面板有新数据时触发数字滚动增长、行闪光和增量提示。
- **模型数据**顶部配备彩色分段占比条，支持按**用量**或**均速**排序，展示各模型图标、用量、请求数与平均速度。
- 365 天**活跃星图**支持下落入场动画与星点闪烁。指向星点即可查看当天用量和请求数。
- 在 Paseo 的 **TPS Plugin** 设置页可调整统计时区，留空时使用本机时区。

<p align="center">
  <img src="https://raw.githubusercontent.com/jecyxyf/Orca-TPS-Plugin/v1.6.8/assets/readme/zh-CN/personal-stats.jpg" width="270" alt="个人统计示例，展示汇总、模型占比条和活跃星图">
</p>

### 3.3 天梯榜

**天梯榜**在 `0.0.2` 中是空白页签。

### 3.4 主题设置

在桌面或 Web 的 TPS 面板点击右上角调色盘按钮，即可打开**主题**设置弹窗。调整时可以预览面板背景、配色和卡片效果。

- **背景图片**　支持 SVG、JPG、PNG、WebP、GIF 图片（最大 2 MB），内置编辑器支持拖动平移、滚轮或按钮缩放与位置复位。
- **字体与图标颜色**　独立自定义未选中文字、选中高亮色和图标颜色，支持一键恢复默认。
- **卡片样式**　自定义卡片背景颜色与透明度（`0%–100%`），搭配自定义背景图呈现磨砂玻璃效果。
- **星图闪烁**　调节活跃星图的闪烁比例（`0%–100%`）与速度（`0×–2.0×`）。
- **图标动作**　调节当前数据页 Harness 图标随机触发小动作的时间间隔（`0–10 秒`），设为 `0` 可关闭。

<table>
  <tr>
    <td width="50%" align="center">
      <img src="https://raw.githubusercontent.com/jecyxyf/Orca-TPS-Plugin/v1.6.8/assets/readme/zh-CN/theme-settings.jpg" width="270" alt="主题设置示例，展示背景、颜色、卡片样式、星图和图标动作设置"><br>
      <sub><b>主题设置弹窗</b></sub>
    </td>
    <td width="50%" align="center">
      <img src="https://raw.githubusercontent.com/jecyxyf/Orca-TPS-Plugin/v1.6.8/assets/readme/zh-CN/theme-preview.jpg" width="270" alt="自定义背景、半透明卡片和配色示例"><br>
      <sub><b>自定义背景与半透明卡片</b></sub>
    </td>
  </tr>
</table>

## 4. 支持的 Harness

<p align="center">
  <img src="https://raw.githubusercontent.com/jecyxyf/Orca-TPS-Plugin/v1.6.8/assets/readme/harnesses/supported-harnesses.svg" width="100%" alt="支持的 Harness · Claude Code、Claude Desktop、Codex CLI、Gemini CLI、Grok Build、OpenCode、OpenClaw、Hermes Agent、Pi Agent、MiniMax Code、Kimi Code、Oh My Pi、Antigravity CLI、GitHub Copilot CLI、WorkBuddy、DeepSeek Harness">
</p>

可显示的指标取决于各工具的本机日志记录了哪些字段。

## 5. 原理描述

```mermaid
flowchart LR
    Logs["本地会话日志"] --> Collector["Paseo 插件后台"]
    Collector --> Database[("本机 SQLite")]
    Database --> Panel["右侧 TPS 面板"]
```

- 后台增量扫描支持的日志。存在可匹配的本机 CC Switch 记录时，可用它补充当前请求的速度和耗时。
- 当前数据按工作区目录和会话匹配请求。个人统计按模型和时间汇总本机用量。
- 面板通过 Paseo 插件接口读取统计字段，原始会话日志留在设备上。

## 6. 安装指南

> [!IMPORTANT]
> **升级到 0.0.2**
>
> 已通过 GitHub 安装 TPS 时，可以在 Paseo 插件设置中执行更新，也可以运行 `paseo plugin update tps-plugin`。

- **环境要求**　[Paseo 0.19.1](https://github.com/getpaseo/paseo/releases/tag/v0.19.1) 或更新版本。
- **从 GitHub 安装**　打开 **Paseo → 设置 → 插件**，首次使用时打开 **启用插件**。选择 **从来源安装**，粘贴 `https://github.com/jecyxyf/Paseo-TPS-Plugin`，点击 **安装**。出现信任提示时，确认后安装。
- **从本地目录安装**　在同一个 **插件来源** 输入框填入包含 `paseo-plugin.json` 的项目绝对路径。
- **打开插件**　安装并启用后，**TPS** 会自动加入工作区右侧栏。
- **查看安装说明**　更多安装来源与管理方式见 [Paseo 插件快速入门](https://paseo.sh/docs/plugins)。

也可以用 CLI 安装或更新。

```sh
paseo plugin install https://github.com/jecyxyf/Paseo-TPS-Plugin.git
paseo plugin update tps-plugin
```

## 7. 开发验证

```sh
npm ci
npm run typecheck
npm test
```

面板、动效、日志解析和统计使用 [Orca TPS Plugin](https://github.com/jecyxyf/Orca-TPS-Plugin) 的 MIT 代码。

[MIT 许可](./LICENSE) · [Orca TPS Plugin 许可](./server/orca/LICENSE) · [第三方声明](./client/THIRD_PARTY_NOTICES.md)
