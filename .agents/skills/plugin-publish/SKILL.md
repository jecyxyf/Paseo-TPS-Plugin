---
name: plugin-publish
description: 准备和验证 Paseo TPS Plugin 的版本、README 截图、GitHub 发布以及 Paseo 安装更新。用于本仓库的发布相关任务。
---

# Paseo TPS Plugin 发布

本项目的插件 ID 是 `tps-plugin`，入口在仓库根目录。用户可以通过本地目录或 GitHub 安装。按用户要求选择版本检查、文档维护、推送合并、创建 Release 或更新已安装插件。

## 核对版本

- 以用户指定的版本为准。准备版本时核对 [package.json](../../../package.json)、[package-lock.json](../../../package-lock.json)、[面板显示的版本](../../../client/orca/panel.tsx) 和 [README 版本说明](../../../README.md)。
- 用 `npm version X.Y.Z --no-git-tag-version --ignore-scripts` 同步包和锁文件的版本，再更新面板与 README。通过 [paseo-plugin.json](../../../paseo-plugin.json) 核对插件 ID、简介和最低兼容版本。
- 代码或打包信息有变化时，运行 `npm run typecheck` 和 `npm test`。如果测试实例已从当前工作区安装，运行 `paseo plugin reload tps-plugin --home <测试目录>`，检查状态与实际显示的版本。

## 更新 README 和截图

- 沿用现有章节顺序。按实际改动更新当前数据、个人统计、天梯榜或主题设置。天梯榜在仍为空的版本中写作预留页签。
- 界面有变化时，用待发布的 Paseo TPS 面板和示例数据重拍受影响的截图。核对图片里的插件名称、版本、新图标和页签，画面只使用可公开的示例内容。
- 中文截图放在 `assets/readme/zh-CN/`，使用 JPEG 编码和 `.jpg` 扩展名。README 里用 `<img src="./assets/readme/zh-CN/current-data.jpg" width="270" alt="当前数据">` 的写法，截图显示宽度最多 **270 px**，保持原比例。总览用并排图，功能小节放对应截图。
- 核对桌面和窄屏排版、图片路径、替代文字与链接。引用上游示例时标清来源。

## GitHub 和 Paseo 安装验证

1. 按请求提交、推送或合并。提交前用 `git diff --check` 核对改动范围，Orca 参考子模块留在本地。合并后确认 GitHub `main` 指向目标提交。
2. 需要验证 GitHub 安装时，运行 `paseo plugin install https://github.com/jecyxyf/Paseo-TPS-Plugin.git --ref <分支或提交> --home <测试目录>`。在同一测试实例用 `paseo plugin ls tps-plugin --home <测试目录> --json` 确认状态为 `running`，并比对实际安装提交与目标提交。按改动范围检查右侧 **TPS** 页签。
3. 用户要求更新已安装的插件时，使用 `paseo plugin update tps-plugin`。普通 Git 更新读取远程默认分支，需更新到指定分支或提交时使用 `--ref`。更新后核对安装提交、运行状态和面板版本。

## GitHub Release

仅在用户明确要求创建 GitHub Release 时，确认目标提交已合入 `main`、版本一致且可从 GitHub 安装。根据实际变更准备发布说明，用 `vX.Y.Z` 标签，标题使用 `Paseo TPS Plugin X.Y.Z`。已有同名标签或 Release 时先核对其指向，保留已发布的版本记录。完成后核对 Release、标签和目标提交。

Paseo 插件目录上架是独立操作，按用户要求另行处理。参见 [Paseo 插件发布文档](https://paseo.sh/docs/plugins/publishing)。
