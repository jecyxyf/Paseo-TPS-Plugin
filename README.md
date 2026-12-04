# Paseo TPS Plugin

在 Paseo 工作区右侧的 **TPS** 页签查看本机 AI 请求速度和 Token 用量。需要 Paseo 0.19.1 或更新版本。

| 页签 | 0.0.1 功能 |
|---|---|
| 当前数据 | 跟随当前本地工作区，显示最近 100 次请求、模型、输出量、速度、耗时、首字延迟和缓存命中率。估算速度以 `≈` 标记。 |
| 个人统计 | 按天或完整小时查看 1、7、30、365 天用量，查看模型分布、速度排行和 365 天活跃星图。 |
| 天梯榜 | 保留空白页签。 |

插件由安装它的 Paseo 后台进程读取本机工具的会话日志，将统计存进本机 SQLite。桌面版可以在 TPS 面板切换语言和自定义背景，统计时区可以在 Paseo 的 TPS Plugin 设置中调整。

## 本地安装

1. 打开 Paseo 的 **设置 → 插件**。首次使用插件时打开 **启用插件**。
2. 在 **插件来源** 填入本仓库的绝对路径，也就是包含 `paseo-plugin.json` 的目录，然后点击 **安装插件**。如有信任提示，按界面确认。
3. 打开工作区的右侧 Explorer，在 **文件**、**更改** 旁选择 **TPS**。插件加载后会自动加入页签。

## 开发验证

```sh
npm ci
npm run typecheck
npm test
```

日志解析和统计使用 [Orca TPS Plugin](https://github.com/jecyxyf/Orca-TPS-Plugin/tree/11c4db5e66aae9e0d5ec1b98f862fcb29ca18aed) 的 MIT 代码，见 [许可](server/orca/LICENSE) 和 [第三方声明](client/THIRD_PARTY_NOTICES.md)。
