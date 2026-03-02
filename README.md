# Code Matrix - 代码矩阵

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Code Matrix 是一款专为 **VS Code** 和 **Trae** 打造的高性能代码统计插件。它能够深入分析你的代码库，提供代码行数（代码、注释、空行）、语言分布等详细数据，并通过精美的可视化图表展示。

## ✨ 核心特性

- **多维度统计**：支持工作区、当前文件、选区维度的代码行数统计。
- **精准识别**：准确区分代码行、注释行（单行/多行）和空行。
- **可视化仪表盘**：内置 Webview 仪表盘，提供直观的饼图和文件列表。
- **导出报表**：支持将统计结果导出为 Markdown 或 CSV 文件。
- **Trae 适配**：完美适配 Trae IDE 的深色/浅色主题与 UI 风格。
- **高性能**：针对大型项目优化，采用异步批处理扫描，不阻塞界面。

## 🚀 快速开始

### 安装

1. 在 VS Code 或 Trae 的扩展商店中搜索 "Code Matrix"。
2. 点击安装。

### 使用方法

- **统计当前文件**：
  - 打开任意代码文件。
  - 查看状态栏底部的统计信息（例如：`Code Matrix: 120 行`）。
  - 或者在命令面板 (`Ctrl+Shift+P` / `Cmd+Shift+P`) 输入 `Code Matrix: Count Active File`。

- **统计整个工作区**：
  - 在命令面板输入 `Code Matrix: Count Workspace`。
  - 等待扫描完成，将自动打开仪表盘并显示统计结果。
  - 点击仪表盘上的 **Export MD** 或 **Export CSV** 按钮导出数据。

## 📊 仪表盘预览

> (此处可添加仪表盘截图)

- **概览卡片**：显示总文件数、总行数、代码行、注释行、空行。
- **语言分布图**：直观展示各语言代码量占比。
- **详细列表**：按语言分类的详细统计数据。

## ⚙️ 配置说明

你可以在设置中自定义统计规则：

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `codeMatrix.includes` | `**/*` | 需要包含的文件模式 |
| `codeMatrix.excludes` | `**/node_modules/**`, ... | 需要排除的文件模式 |
| `codeMatrix.useGitignore` | `true` | 是否遵循 .gitignore 规则 |

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库。
2. 创建你的特性分支 (`git checkout -b feature/AmazingFeature`)。
3. 提交你的修改 (`git commit -m 'Add some AmazingFeature'`)。
4. 推送到分支 (`git push origin feature/AmazingFeature`)。
5. 开启一个 Pull Request。

## 📄 许可证

本项目基于 MIT 许可证开源 - 详见 [LICENSE](LICENSE) 文件。
