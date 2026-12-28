# 10 — Markdown 内容系统

## 内容处理

文章以 Markdown / MDX 形式保存在 `src/content/blog/`，由 Astro Content Collection 读取并通过 schema 验证。Markdown 管线将源文本转换为静态 HTML，并为特定语法输出客户端增强所需的标记。

Frontmatter 字段见 [02 — 内容系统](./02-content-system.md)。

## 基础能力

- **GFM：** 表格、任务列表、删除线等 GitHub 风格 Markdown。
- **Shiki：** 代码语法高亮。
- **KaTeX：** 数学公式。
- **Mermaid：** 流程图、时序图和其他图表。
- **Infographic：** 信息图语法与渲染。
- **标题与目录：** 标题锚点、目录生成和编号控制。

## Shoka 风格扩展

当前项目保留的扩展包括：
- 容器 / 提示块。
- 标签页。
- 折叠内容块。
- 文本装饰效果。
- 隐藏文字 / spoiler。
- Ruby 注音。

具体启用项位于 `config/site.yaml` 的 `content` 区域。写作语法以当前处理插件和 [使用指南](../../src/content/blog/tools/astro-koharu-guide.md) 为准。

## 表格

`rehypeTableScroll` 在构建阶段为表格添加可聚焦的 `.table-scroll` 容器。原始 `table` 继续负责列宽、表头和 GFM 对齐，滚动只发生在外层。`editorial-system.css` 负责表头与单元格，`post.css` 负责表格和前后正文的距离。行内代码换行时只在整段代码两端保留内边距。

## 段落链接

`rehypeParagraphFolds` 在处理数学公式之后、加密插件之前为语法树中的顶层候选段落生成 ID。只允许纯文字与基础行内排版，已有 ID 的节点保持原样。部分提示框和折叠区的原始 HTML 在生成锚点之后才由浏览器解析。客户端再按实际层级检查，只给正文容器直接包含的候选段落添加折角。嵌套容器、图片、公式、剧透、加密块和整篇受保护的文章均不进入折角索引。作者无需增补 frontmatter。

## 代码块

代码块将键盘焦点放在横向滚动的 code 元素。亮色使用 GitHub Light，暗色使用 Catppuccin Mocha。任务列表复选框的可访问名称由 rehypeTaskLabels 从当前项文本生成。

代码块增强支持当前实现中的复制、全屏、折叠等交互。显示哪些操作取决于站点配置与组件行为。不要把旧教程中的 CMS、嵌入预览或播放器能力写进代码块说明。

`shiki-themes.ts` 的 `paperContrast` 在构建时加深浅色主题的部分语法色，深色主题沿用原配色。`useCodeLines` 在行数一致时添加无文本的行号按钮，正文和全屏共享同一套操作。复制从原始代码按行切片，保留缩进与选段中的空行。折行只改变显示。折叠、卸载时移除按钮和事件监听。键盘与触屏操作见[篇内阅读](../PHASE-05-DISCOVERY.md#phase-053)。

## 图片

文章图片应提供可访问的 alt 文本和合适尺寸。现有图片体验包含响应式资源、懒加载、LQIP 占位与灯箱 / 缩放。新增图片增强时应避免重复绑定事件，兼容 Astro 客户端路由。图注直接随静态页面显示，图片失败时仍保留。`BootScripts.astro` 的 `noscript` 样式让原图在没有 `.loaded` 标记时也可见。

## Mermaid 源码与错误状态

Mermaid 渲染后的 SVG 可能包含 style 节点。SVG 的 textContent 不是 Mermaid 原始源码。源码视图、复制和刷新功能必须使用原始 diagram source 标记，不能将 SVG / CSS 文本当作图表定义。加载、成功和失败状态应清晰区分。

排查案例见 [Mermaid Firefox diagnosis](../mermaid-firefox-diagnosis.md)。

## 加密内容

整篇加密通过 frontmatter `password` 配置，局部内容可使用 `:::encrypted` 语法。项目使用 AES-256-GCM 构建期加密。

**安全限制：** 密文和公开派生参数会交付给浏览器，读者可下载后离线猜测密码。这不等同于服务器鉴权、DRM 或真正的私密内容托管。不要用来保护高敏感数据。

## 内容能力的产品状态

### 已确认移除

不要重新添加 AI 摘要、基于 embedding 的语义相似推荐、评论、追番或社交统计组件。这些是维护者已明确移除的产品能力。

### 需要维护者决策 / 当前未获批准

Quiz / 练习、文章音视频嵌入、自定义播放器、LRC、文章媒体播放列表、外链 OG 预览卡片等不属于当前已批准的 Markdown 能力。不要擅自开发，也不要把“目前没有实现”描述成维护者已经明确永久否决。具体状态见 [产品范围与待决策事项](../PRODUCT-SCOPE.md)。

### 必须保留的现有能力

KaTeX、Mermaid、Infographic、Shoka 扩展、代码块增强和 AES-256-GCM 静态加密均有现有实现。删除、替换或改变其内容语法前，必须检查现有文章兼容性并取得维护者决策。
