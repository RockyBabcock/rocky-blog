# 09 — 样式系统

## 技术基础

样式系统使用 Tailwind CSS 4、Vite 插件和项目自己的 CSS layers / design tokens。Tailwind 适合表达布局与局部状态；主题色、字体、全局排版和跨模块视觉规则应由共享 tokens 管理。

## 样式入口

主要入口为 `src/styles/index.css`。该文件导入全局、主题、动效、Markdown 和页面 / 组件相关样式。修改样式前先检查 import 顺序和现有模块，避免在多个文件重复定义相同规则。

当前样式职责大致分为：

- reset 与 global：基础元素、全局排版与通用 utilities。
- theme：主题变量、浅 / 深色和主题过渡。
- motion：动效等级与动画 primitives。
- markdown：正文排版、代码、公式、图表和加密块。
- components / pages：导航、侧栏、首页、文章页、系列页、目录等。
- editorial / focus：编辑式布局与专注阅读体验。

具体文件以 `src/styles/` 实际目录和入口 import 为准。

## 字体与跨语言排版系统（`src/styles/global/typography.css`）

全站采用“构建期 3 角色可变拉丁基座 + 4 档零分片跨语言阅读预设”架构（`public/fonts/` 不存放 CJK 分片，仅保留 `public/katex/` 数学公式字体）：

1. **三角色固定基座（`@fontsource-variable/*`）**：
   - `--font-display`（`"Rocky Display Serif"` / `Cormorant Garamond Variable`，配置 `size-adjust: 108%` 与基线对齐）。
   - `--font-body`（`"Rocky Editorial Sans"` / `Plus Jakarta Sans Variable`）。
   - `--font-mono`（`"Rocky Precision Mono"` / `JetBrains Mono Variable`，启用 `tabular-nums`）。
   - `HeadMeta.astro` 严格仅预加载 `cormorant-garamond-latin-wght-normal.woff2` 与 `plus-jakarta-sans-latin-wght-normal.woff2` 两枚首屏核心子集；法语扩展字符集（`latin-ext`）、斜体与等宽字体按 `unicode-range` 按需加载。
2. **四语高定字库栈与排版护栏**：
   - 中文（`zh`）衬线栈显式枚举苹方/华文宋体、思源宋体与 Noto Serif CJK SC，并以现代无衬线兜底，**禁止使用裸 `serif` 关键字**，防止未安装高分屏宋体的 Windows 设备回退至锯齿点阵 `SimSun`。
   - 对 `:where(html:lang(zh), html:lang(ja))` 设置 `font-synthesis-style: none`，消除汉字与假名的几何伪斜体（西文词汇仍命中真实斜体字重），正文强调通过细底线呈现；全局与 `.prose` 启用 `text-autospace: normal`。
3. **四档零特异性阅读预设（`:where(html[data-font-preset="..."])`）**：
   - `editorial`（默认，画报混排）、`serif`（典藏衬线）、`system`（现代黑体 / Sans）、`wenkai`（人文文楷）仅在零特异性选择器中重绑定 `--reader-font-heading`、`--reader-font-body`、`--reader-body-weight` 与 `--reader-prose-features`，保持 Biome `noDescendingSpecificity` 零警告；旧版 `'round'` 预设与 `font_cache_*` 本地缓存会在启动阶段平滑迁移并清理。

## 文章正文

- `src/styles/components/post.css` 按阅读器字号设置段间距。默认 16 px 时，章题后与普通段间留 20 px，图、表、引文、公式和代码块的通常间隔约 26 px。块紧接标题时由标题决定距离。正文只用相邻块折叠后的实际距离验收。
- 顶层章号与原有章节链接共用左侧位置，悬停或键盘聚焦可见链接符号。三级标题以下按字号递减。普通引文使用悬挂引号，带类名的提示块保留自身样式。短随笔直接从署名过渡到首段，折角相对第一行居中。
- `pnpm build` 后执行 `pnpm test:typography:browser`。静态测试只用本地资源，覆盖四种字体设置及文楷不可用时的回退。新增阅读预设或修改行宽时，同时复测真实字体和 `pnpm test:opening:browser` 的首行可见性。

## Design tokens

新样式优先使用已有 CSS custom properties、Tailwind utilities 和主题变量。不要在组件里硬编码独立配色、阴影、圆角或字体系统。

视觉基调：
- 编辑式标题和正文层级。
- 有节奏的留白和稳定的阅读版心。
- 细分隔线、编号、眉题和微型标签。
- 摄影图注、裁切标记、地形线、地理坐标和材质细节等克制的编辑式装饰。
- 清晰的悬停、焦点、按下和禁用状态。

避免所有内容统一套用卡片、厚重阴影、玻璃拟态和无意义渐变。

## 响应式

从窄屏开始验证内容流，再检查平板和宽屏。不同断点可以调整模块顺序、列数、侧栏和工具栏行为，但要保留功能入口。

避免：
- 固定宽度导致窄屏横向滚动。
- 图片没有宽高比例造成 CLS。
- hover-only 交互。
- 只适用于鼠标的复杂拖动。
- 小于合理触控尺寸的按钮。

## 性能与可维护性

- 尽量动画 transform / opacity。
- 控制模糊、backdrop-filter 和大面积阴影。
- 为图片提供合理尺寸、格式、懒加载与占位。
- 避免高特异性选择器和无边界全局覆盖。
- 重用现有 tokens，不创建只被单组件使用的重复主题系统。

## 验证

至少检查桌面与移动端、浅色与深色、键盘焦点和 reduced-motion。样式改动应确认没有影响 Markdown 正文、代码块、目录和弹层的层叠关系。
