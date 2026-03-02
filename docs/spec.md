# Code Matrix - VS Code & Trae 代码统计插件

## 1. 概述
**Code Matrix** 是一款专为 **VS Code** 和 **Trae** 设计的高性能代码统计插件。它能够提供详尽的代码库洞察，包括代码行数（代码、注释、空行）、语言分布以及文件分类统计，并通过精美的图表进行可视化展示。

## 2. 目标
- **准确性**：提供与行业标准（如 `cloc`）一致的精确行数统计。
- **高性能**：高效处理大型工作区，避免阻塞 UI 线程。
- **集成性**：无缝集成到 VS Code 和 Trae 的界面中（状态栏、活动栏、Webview）。
- **美观性**：现代化的可视化设计，自适应 IDE 主题。

## 3. 功能特性

### 3.1 核心统计 (MVP)
- **统计粒度**：
  - **工作区**：统计整个打开文件夹的总数。
  - **选区**：统计当前选中对应文本的行数。
  - **文件**：实时统计当前活动文件的行数。
- **指标**：
  - **文件数**：文件总数。
  - **代码行数**：实际的源代码行数。
  - **注释行数**：单行和多行注释。
  - **空行数**：空白行或仅包含空白字符的行。
  - **总行数**：上述所有行数之和。
- **语言支持**：
  - 基于文件扩展名自动检测。
  - 支持配置扩展名到语言的映射。
  - 支持常见语言（TS, JS, Py, Java, C++, Go, Rust, HTML, CSS 等）。

### 3.2 用户界面
- **状态栏**：
  - 显示当前活动文件的统计信息，例如 "Code Matrix: $(file-code) 120 行"。
  - 点击可打开详细报告。
- **命令面板**：
  - `Code Matrix: Count Workspace` (统计工作区)
  - `Code Matrix: Count Active File` (统计当前文件)
  - `Code Matrix: Clean Cache` (清除缓存)
- **Webview 仪表盘**：
  - **概览卡片**：大字号显示总文件数和总行数。
  - **语言分布**：使用饼图展示各语言代码占比。
  - **文件浏览器视图**：下钻列表，显示每个文件夹/文件的统计详情。
  - **导出**：提供导出报告为 CSV 或 Markdown 的按钮。

### 3.3 配置项
- `codeMatrix.includes`: 包含的文件 Glob 模式（默认：`**/*`）。
- `codeMatrix.excludes`: 排除的文件 Glob 模式（默认：`node_modules`, `.git`, `dist`, `out`, `build`）。
- `codeMatrix.useGitignore`: 布尔值，是否遵循 `.gitignore` 文件（默认：`true`）。

### 3.4 Trae 适配
- **主题匹配**：确保图表（Chart.js/ECharts）颜色与 Trae 当前的主题变量一致。
- **图标一致性**：使用 VS Code Codicons 以确保在两个 IDE 中的视觉一致性。

## 4. 技术架构
- **语言**：TypeScript
- **运行时**：Node.js (VS Code Extension Host)
- **核心库**：自定义行数统计逻辑，使用 Node.js Streams 以提高内存效率。
- **UI 框架**：React + Webview UI Toolkit for VS Code (在 Webview 中使用)。
- **可视化**：Chart.js 或 Recharts。

## 5. 未来路线图 (Post-MVP)
- **Git 集成**：显示当前分支相对于主分支的新增/删除行数。
- **历史追踪**：存储随时间变化的统计数据，展示项目增长趋势。
- **徽章生成**：生成用于 README 的 SVG 徽章。
