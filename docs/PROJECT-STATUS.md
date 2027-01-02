# Rocky Blog — 项目需求、状态与 Agent 交接

> **最后核对日期：** 2027-01-02（Pacific）<br>
 > **原始代码 / 图库基线（2026-12-08）：** `main`，`7dafc677402bd1bacee50b95ae2f5ee040c6cfaf`<br>
 > **设计参考与 Agent 规范基线：** `main`，本轮同步更新<br>
 > **第二轮优化**　[执行总表](./ROUND-02.md) · [任务顺序](./ROUND-02.md#queue) · [交接步骤](./ROUND-02.md#run)<br>
> 本文记录可从当前仓库、CI 和部署状态核实的事实，以及维护者已经明确的产品要求。它不是虚构的进度百分比，也不代替代码验证。后续提交可能改变状态；每次交付都应重新核对。

## 1. 项目是什么

Rocky Blog 是一个由外部 MuseAI 提供文章内容、以阅读和发现为中心的**高视觉表现力静态个人博客**。它应当同时具备：

- **内容质量：** 文章、主题、分类、标签、周刊与系列内容组织清晰，适合长期积累。
- **阅读体验：** 排版、导航、搜索、目录、阅读进度、收藏和响应式阅读体验完整。
- **视觉识别度：** 有成熟的编辑式设计、鲜明的版面节奏、精致的视觉细节和适度动效，不是空白的功能原型，也不是通用后台仪表盘。
- **可维护性：** 通过 Markdown 和配置文件管理内容，以静态构建和静态托管为主，不依赖 CMS、账号系统、数据库或常驻应用服务器。

技术基线是 Astro 7、React 19、TypeScript、Tailwind CSS 4、Pagefind、Nanostores 和 Motion。准确依赖版本以 `package.json` 和 `pnpm-lock.yaml` 为准。

## 2. 维护者已经明确的核心要求

以下要求是后续设计、开发、代码审查和 Agent 执行任务时必须遵守的产品约束。

### 2.1 保留既有页面与模块

- **不得为了“简化”“清理”或追求极简而删除既有首页模块、页面入口或已经建立的阅读能力。**
- 可以重排、重构、拆分、合并视觉容器、增加信息层次和补充交互，但必须保证原有内容与功能仍然可访问。
- 不得通过隐藏模块、减少展示内容、移除入口或削弱信息量来制造留白。
- 删除现有功能、改变用户可见行为或缩小产品范围，必须先取得维护者明确决策，并同步更新产品范围文档。

### 2.2 视觉表现力是当前持续优先事项

维护者已明确反馈：界面不能显得空荡、单薄、功能稀少或缺乏表现力。后续 UI 工作应主动改善视觉层次和细节丰富度，而不是只做代码层面的简化。

当前视觉方向更新为：

**Cinematic Editorial × Landscape Photography × Contemporary Interface Craft × Tactile Materials**

具体要求：

- 以真实且有授权依据的风景、建筑、自然和纪实摄影为重要图像语言，结合强有力的编辑式排版、非对称构图和明确的信息层级。
- 各模块和主要页面应有自己的版面性格；可使用不对称网格、分栏、时间线、横向轨道、索引式列表、图像叙事、摄影档案和层叠表面。
- 细节可以来自眉题、编号、微型标签、细分隔线、图像裁切标记、地理坐标、摄影图注、地形等高线、建筑线稿和材质纹理。
- 色彩从石灰岩、纸张、沙色、石墨、墨黑、苔藓绿、森林绿、海洋蓝灰、矿物色与克制的铜金属色展开；仍需复用 design tokens。
- 丰富度应来自**有设计意图的层次、结构和细节**，不是无目的堆叠阴影、渐变、卡片、粒子或装饰。
- 视觉上要避免“过多空白导致页面缺乏内容感”，也要避免“装饰过多造成阅读噪声”；应逐模块调整比例、密度和节奏。
- 视觉优化不得损害正文可读性、操作可发现性、响应式布局、键盘使用、性能或 reduced-motion 支持。
- 明确禁止动漫、漫画、二次元角色插画、Q 版、kawaii、卡通吉祥物、动漫粉彩风景和游戏角色图；避免廉价霓虹与无目的玻璃拟态。
- 复用现有 Design Tokens、主题变量、排版和间距体系，不在每个组件里另造局部设计系统。

**视觉验收至少包括：** 首页各模块仍完整；桌面与移动端布局都成立；浅色与深色主题可读；重点与次要信息层级清楚；装饰不遮挡内容或交互；减少动态效果时依然完整可用。

### 2.3 封面图库与图片授权

- 默认封面、首页 Hero、首页精选、分类和系列图像统一从本地图库提供；组件使用稳定内容 key，不在运行时热链第三方 CDN。
- 图库位置：`public/img/gallery/`；来源和授权记录：`src/lib/media/cover-gallery.json`；规范见 [`docs/media/COVER-GALLERY.md`](./media/COVER-GALLERY.md)。
- 每张图片都要保留具体作品页、摄影师、来源平台、下载地址、许可链接和核验日期。搜索结果或 CDN 地址不能代替作品页授权核对。
- 只使用核验后的 Unsplash License、Pexels License 或 Wikimedia CC0 1.0 图片；排除 NC / ND / 未知授权、动漫、漫画、人物肖像、商标、品牌与版权作品。
- 无可用本地 WebP 时使用明确标记的原创地形 SVG 占位图；不得称其为摄影，也不得回退旧二次元图。
- 历史文章 `cover` 和 YAML 自定义图片字段不再绕过图库选择；所有默认封面按稳定 key 分配。

### 2.4 功能必须真实、完整且有边界

- 新增的按钮、菜单、弹层、筛选和切换必须执行明确动作，不能只提供视觉占位。
- 交互状态应有加载、空状态、错误和不可用时的合理反馈。
- 新功能应尽量沿用已有组件、状态 store、工具函数和数据模型；先搜索相同能力，避免平行实现。
- 不为了增加“功能数量”引入重复入口、无必要的后台服务或复杂依赖。
- 优先保证静态生成、首屏性能、可访问性和长期维护成本。

### 2.5 MuseAI 是唯一文章生产者，Markdown 是唯一内容交付源

- Rocky Blog 的文章撰写、翻译和修订统一由站点仓库之外的 MuseAI 工作流完成。
- Muse 输出完整 Markdown / MDX 文件和确实存在的媒体资源；网站只负责内容 schema 校验、文章渲染、静态构建与部署。
- 文章主要路径为 `src/content/blog/`，必须遵守 `src/content.config.ts` frontmatter schema、当前分类映射、稳定 slug 和语言镜像规则。
- 内容工作流、字段说明、目录、Markdown 语法、质量标准、上传检查和可复制 Prompt 统一维护于 [`docs/muse/README.md`](./muse/README.md)。
- Muse 是外部内容生产者，不是 Rocky Blog 的 CMS、后台、在线编辑器或网站运行时依赖。
- 仓库不保留浏览器写作室、文章管理、本地编辑器快捷打开、公开 Markdown 源码复制 / 下载 UI 或原始文件 API 路由。
- 标准流程：Muse 生成 Markdown 与资源 → 校验 frontmatter / 路径 / 分类 / slug / 翻译 / 链接 → 上传仓库 → 运行内容检查与静态构建 → 部署静态产物。
- 代码 Agent 仅在维护者明确要求时校验或修复内容格式；不得替代 Muse、另建写作工具或擅自扩展 schema。
- 不要编造代码执行结果、项目经验、数据、引用、媒体资源或翻译完成状态。

### 2.6 多语言范围固定为四种

| Locale | 语言 | 路由 |
| --- | --- | --- |
| `zh` | 中文，默认语言 | 无语言前缀 |
| `en` | English | `/en/` |
| `ja` | 日本語 | `/ja/` |
| `fr` | Français | `/fr/` |

- UI 字典、导航、按钮、搜索、设置、空状态、提示和日期格式应尽可能完整覆盖四种语言。
- 新增或修改 UI 文案时，要同步检查四种 locale。
- 不要添加韩语。
- UI 支持四种语言，不代表每篇文章都有四种译文；译文必须以真实内容文件为准，缺失时按当前回退逻辑处理，不得伪装成已翻译。

### 2.7 静态优先与隐私边界

- Astro 负责文件路由、内容生成和静态 HTML；React 仅用于确有交互需要的 islands。
- 默认通过 YAML、Markdown 和构建流程完成内容管理与发布。
- 不引入账号、云数据库、服务端阅读历史、云书架或跨设备同步，除非维护者重新决策。
- 阅读历史、阅读设置、系列进度、段落折角和 Reading Shelf 收藏均为浏览器本地数据。
- AES-256-GCM 是构建期静态加密，不是服务端鉴权、DRM 或私有内容托管。
- 完整保留范围和非目标以 [产品范围](./PRODUCT-SCOPE.md) 为准。

## 3. 当前代码中的实现基线

以下为核对基线中可从代码确认的能力，不代表每个视觉细节已经达到最终设计目标。

| 区域 | 当前实现 |
| --- | --- |
| 首页 | Featured Showcase、Latest Writing、Series & Weekly、Explore Topics、Editorial Timeline、卷首语与 About 入口、顶部搜索、按需打开的作者目录与跨页阅读抽屉 |
| 内容页面 | 文章、分类、标签、归档、分页、周刊 / 系列、About |
| 阅读 | 封面影集、目录、阅读进度、专注模式、代码选行复制、阅读设置、阅读历史、继续阅读、系列阅读进度 |
| 个人书架 | Reading Shelf：收藏、待读 / 阅读中 / 已完成筛选、搜索、排序、网格 / 列表视图；数据保存在本地浏览器 |
| 列表发现 | Pagefind 全文搜索与小节预览、Command Palette、归档日历、分类和归档列表筛选 / 短读 / 排序 |
| Markdown | GFM、Shiki、KaTeX、Mermaid、Infographic、Shoka 风格扩展、代码块增强、图片灯箱 / 缩放和 LQIP |
| 内容保护 | 整篇和局部 AES-256-GCM 静态加密 |
| 国际化 | 中文、英语、日语、法语 UI 字典和路由支持 |
| SEO | canonical、Open Graph、Twitter metadata、hreflang、sitemap、robots |
| 交互与动效 | 页面转场、滚动显现、动效等级与 reduced-motion 支持；无樱花循环动画 |

实现细节必须以当前源代码为准，入口索引见 [架构总览](./overview/00-overview.md)。

## 4. 已确认的验证状态

### 02.4-B 作者目录与阅读抽屉 · 2027-01-02

[实现 `6ae6f22`](https://github.com/RockyBabcock/rocky-blog/commit/6ae6f229c9d11d7b88e49aa52b8515b8edcf3886) 的 [CI 53124485986](https://github.com/RockyBabcock/rocky-blog/actions/runs/53124485986) 通过，含标准 `pnpm test`、构建及链接审计。[生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/TjrZZ5MhVepEog2BssazfFFJCXWt) 为 READY，提交一致，绑定 `imrocky.cv` 和 `www.imrocky.cv`。

- 左栏的山峰横幅保留作者页与 GitHub 两个入口，栏目图记与首页一致。右栏日轮按本地阅读进度定位，优先续读，初访跳转至精选。书架、历史、折角保留原有存储边界。
- 265 页共 44,165 条站内引用，缺失 0。正式站四语首页、归档、文章及 About 共 16 页均有新版标记。Chromium、Firefox 各测六档宽度，另测 992 / 993 断点。实体 iOS Safari 尚未验证。[双栏改前改后对照与验收](./ROUND-02.md#r02-margins)。

### 02.4-A 写作时间线与三篇中文补稿 · 2026-12-31

[实现 `a0ef25e`](https://github.com/RockyBabcock/rocky-blog/commit/a0ef25e156b8f40026d4211ba1b371c0dc556647) 的 [CI 53073937473](https://github.com/RockyBabcock/rocky-blog/actions/runs/53073937473) 通过，含标准 `pnpm test`、构建和链接审计。[生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/7Vg1fBrJEdBPiu26D6ycwU1vfEsC) 为 READY，提交一致，已绑定 `imrocky.cv` 和 `www.imrocky.cv`。

- 首页时间线将年度摄影、按月归档字数和选文放在一起。点击文章后返回保留当时的年月与文章，支持键盘、触控、低动效和无脚本阅读。
- 三篇中文稿于 12 月 31 日发布，两篇回顾稿按事件日进入 2024 与 2025 年。归档共 32 篇。构建与 Pagefind 各 265 页，43,635 处内部引用无缺失。复查四语正式页面共 20 个。
- Chromium 和 Firefox 各测六档尺寸，未覆盖实体 iOS Safari。[对照图、交互验收与文章链接](./ROUND-02.md#r02-ridge)。

### 02.3-B、02.3-C、02.4-A 与 WorldSignal · 2026-12-31

[实现 `7c0371d`](https://github.com/RockyBabcock/rocky-blog/commit/7c0371d835de0754594edccd3f622069824b9fc6) 的 [CI 52917804787](https://github.com/RockyBabcock/rocky-blog/actions/runs/52917804787) 通过，含标准 `pnpm test`、生产构建与链接检查。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/93KXgZsuPb3RL6ji6Cex8CKkm1Gy) 状态为 `READY`，提交与 `imrocky.cv` 生产别名核对一致。

- [WorldSignal](https://worldsignal.report/) 已接入四语导航、手机菜单与命令面板。Homepage 仍未配置。卷首语保留两篇选文，时间线后可直接回到五栏或封面。
- 目录、专注栏、页边和回望对齐阅读位置。复查快速往返、系统动效偏好变化、慢图、坏图、关闭脚本及降速后退。Chromium 和 Firefox 各覆盖六档宽度，四语共检查 16 个正式页面。
- 单元测试 256 项通过，构建和索引各 249 页，39,678 个站内引用无缺失。实体 iOS Safari 尚未验证。[截图、复现条件、命令与结果](./ROUND-02.md#r02-contents)。

### 02.3-A · 选文与文章往返 · 2026-12-30

[实现 `1ae0991`](https://github.com/RockyBabcock/rocky-blog/commit/1ae0991c2a6bb0d2447e95734dadecdaec9c5b44) 的 [CI 52878774249](https://github.com/RockyBabcock/rocky-blog/actions/runs/52878774249) 通过，含标准 `pnpm test`。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/Dy43VfYBtvz6yYbMJbXz2vrFDThH) 与提交一致，状态为 `READY`。[六组同帧对照、复测与交接](./ROUND-02.md#r02-flight)

- 同篇文章从精选或卷首语进入，返回时找回实际点击的链接与照片，保留精选篇序。正文随照片下缘展开，标题按最终行宽出现。返回签至少 44 px 高，精选带出篇序。封面未就绪时直接返回。
- 256 项单元测试通过。构建与 Pagefind 各 249 页，39,678 个站内引用无缺失。Chromium 本地 11 组往返通过，Firefox 四组首页往返滚动误差均为 0 px。另核对四语正式站共 20 页，在 Chromium 重放正式站资源验证五组往返。分类慢图与图片失败在本地单独验证。未测实体手机和 Safari。

### 02.2-C · 专注目录与阅读工具 · 2026-12-29

[实现 `0b16a8b`](https://github.com/RockyBabcock/rocky-blog/commit/0b16a8b269de9db051cb272692185940b0194052) 的 [CI 52646155581](https://github.com/RockyBabcock/rocky-blog/actions/runs/52646155581) 通过，含标准 `pnpm test`。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/8mZQFaayRPEK76JcNcN98zjy69c7) 与提交一致，状态为 `READY`。[三组对照、复测数据与后续观察](./ROUND-02.md#r02-tools)

- 专注目录增加公开段落预览。窄屏分行，宽屏分栏。统一焦点返回、字号调整和进出专注的阅读位置。修复从阅读架进入文章立即后退时的 React 424，四倍 CPU 降速复测通过。
- 256 项单元测试通过。构建与 Pagefind 各 249 页，39,678 个站内引用无缺失。四语共 16 个正式页面核对通过。Chromium 与 Firefox 本地各验七档尺寸，并在 390、1440 两档重放正式站资源。Firefox 手机模拟有一次折角弹窗超时，原脚本复测和本地连续 50 次未复现，原因未确定。未测实体手机和 Safari。

### 内容补编 02 · 四篇笔记与两篇随笔 · 2026-12-28

[实现 `fc84d17`](https://github.com/RockyBabcock/rocky-blog/commit/fc84d17c79ae83429d6cc98ed24810216d01ce42) 的 [CI 52468837180](https://github.com/RockyBabcock/rocky-blog/actions/runs/52468837180) 通过，含标准 `pnpm test`。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/716776hwYYEJgDHCEGLbhb1DMKwu) 与提交一致，状态为 `READY`。[清单、对照截图与复查记录](./ROUND-02.md#archive-notes-02)

- 按维护者要求接续补写六篇中文稿，覆盖 Web3、AI Agent、学习、投稿重试、深度学习与本站设计。归档共 29 篇，含三篇周刊。四篇历史补记采用事件日归档，正文与搜索保留真实发布日期。未增加译文。两张正文插图复用仓库截图。
- 从正文提取代码重跑。重现五组神经网络实验分数，核对查稿停止条件和 SQLite 重试路径。六篇 Markdown 检查通过，整库仍有原日文稿第 74 行的数字间距提示。浏览器检查覆盖六档宽度、归档、搜索、分页与阅读。未在实体手机或 Safari 上测试。
- 构建与 Pagefind 各 249 页，39,678 个站内引用无缺失。四语各 26 篇独立精选与分页文章。正式站复查 48 个页面和两张正文插图。

### 2024 至今 · 六篇工程与 AI 补稿 · 2026-12-28

[实现 `fe3994b`](https://github.com/RockyBabcock/rocky-blog/commit/fe3994b7ce7e4b889fd7d9f9eceec290cfcd3e25) 的 [CI 52428508026](https://github.com/RockyBabcock/rocky-blog/actions/runs/52428508026) 通过，含标准 `pnpm test`。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/8GvtVcy3CLTXvYsaV44JemXRHHxf) 与提交一致，状态为 `READY`。[完整清单、截图与复测记录](./ROUND-02.md#archive-notes)。

- 本次按维护者委托新增六篇中文稿，前端设计、后端设计和 AI 随笔各两篇。归档共 23 篇。五篇回顾按事件日期展示，发布和检索使用真实日期。未新增译文、分类或媒体。
- 构建与 Pagefind 各处理 209 页，站内引用无缺失，正式站四语 32 页核验通过。新稿 Markdown 检查通过，整库仍有一处原日文入门稿数字间距提示。实体手机及 Safari 未验。

### 第二轮 02.1-A · 首页视觉精修 · 2026-12-28

[实现 `38d528f`](https://github.com/RockyBabcock/rocky-blog/commit/38d528f67c9252fee3d590226e426b4aba5ed12b) 的 [CI 52291696420](https://github.com/RockyBabcock/rocky-blog/actions/runs/52291696420) 通过，含标准 `pnpm test`。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/9MAeQPtzcGjB8g4q3rkcPgdcMK9T) 对应同一提交，状态 `READY`。[首屏前后对照与实测](./ROUND-02.md#cover-refinement)。

- 桌面导航、封面和五个栏目使用同一版心。调整署名、摄影题签与小屏取景，日月和地貌合并为可跳到正文的题花。修复外链图标加载后导航标记偏移。
- 中文 1440 × 900 和 1280 × 720 的第一篇精选标题完整可见。双浏览器各七档封面测试通过。复查四语正式页面，以正式资源验证换图、指示线与链接同步。手机为模拟视口，未验证 Safari 和实体手机。

### 第二轮 02.1-A / B · 首页封面返工与换图修复 · 2026-12-28

[实现 `d5f54ac`](https://github.com/RockyBabcock/rocky-blog/commit/d5f54acf569fcd14f820655266f290eac70199ed) 的 [CI 52244105789](https://github.com/RockyBabcock/rocky-blog/actions/runs/52244105789) 通过，含标准 `pnpm test`。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/4R4QuhVXVqrjkTuiJo2q2n73A9HM) 为同一提交，状态 `READY`。 [改前改后与复测记录](./ROUND-02.md#cover-review)。

- 在 Firefox 153 复现选源前解码失败，改为加载后解码并保留 WebP 回退。手机与桌面都能直接选图，题签、手绘地貌、日月、全幅与历史恢复同步。修复了返回首页移位和收起工具栏后拦截阅读架点击的问题。
- Chromium、Firefox 各七档宽度通过。四语线上首页已核对，用两个浏览器回放正式站资源，验证三张图实际显示及链接同步。未覆盖 Safari 与实体机。

### 第二轮 02.2-B · 长文与短文排版 · 2026-12-27

[实现 `a6f3909`](https://github.com/RockyBabcock/rocky-blog/commit/a6f39095efa38b88f5222361778d61e3f8c0ca28) 已进入 `main`，[CI](https://github.com/RockyBabcock/rocky-blog/actions/runs/52204106878) 通过，[生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/D9G8dKGNF463GEfKzY4WyxJCG7uu) 与提交一致。复查 [imrocky.cv](https://imrocky.cv/post/markdown-features/) 四语共 24 页及实际样式文件。详见[测量、改前改后截图和复现条件](./ROUND-02.md#r02-type)。

- 统一章题、正文、引文、表格、图注及代码间距。章号可直接跳转，宽表由外层滚动，图片在关闭脚本时仍可见。静态导读保持展开，客户端能响应后再启用折叠。保留原文、全部路由和阅读器设置。
- 254 项单测通过。构建与 Pagefind 各 161 页，23,848 处引用无缺失。Chromium 通过 240 组排版、60 组真实文楷、408 组静态页面检查及六个阅读专项。桌面和手机模拟的全屏代码与灯箱动效 8 项通过。极窄短屏仍需滚动，实体手机和 Safari 未核验。

### 第二轮 02.2-A · 文章扉页与正文起点 · 2026-12-27

[实现提交 `029176c`](https://github.com/RockyBabcock/rocky-blog/commit/029176cefd6975c0d06fb0e6288f5ead2bf40f68) 已进入 `main`。[CI](https://github.com/RockyBabcock/rocky-blog/actions/runs/52115329709) 通过标准单元测试、类型检查、构建与站内引用审计。[Vercel](https://vercel.com/rockybabcocks-projects/rocky-blog/7AknymB3F43KCGZyWsNxXDHbwjXr) 生产版本的提交与该实现一致。三篇样本四语共 12 个正式页面均返回 HTTP 200，已核对新版 HTML。公式页另核对线上样式。

[原始数字和同尺寸截图](./ROUND-02.md#r02-2)来自 Chromium 本地生产构建。390 × 844 两篇技术文的首段分别提前 226、236 像素。1280 × 720 分别提前 145、123 像素。三篇文章在这两档均能读到至少一整行。320 × 568 保留正文大小和完整导读，需滚动。静态全量复测 68 个文章地址 × 6 种宽度，正文与整页均无横向溢出。

- 基础检查通过。253 项单测，构建及 Pagefind 各 161 页，站内引用 23,848 处无缺失。`pnpm test:opening:browser` 覆盖行框、控件边界、章节态、点击、四语、深浅主题、已保存偏好、无脚本及公式横滚。续读出现时的高度由 `immersion` 单独验证。`reader`、`folds`、`horizon`、`flight`、`frontispiece` 均通过。
- 动效专项以 `pnpm test:motion:browser --grep "cover geometry stays stable|cover responds to a real window|desktop directory tracking does not change|banner animation respects|reduced-motion lightbox navigation|system reduce applies on first load" --workers=1` 运行。首次 11 项通过、2 项因平台条件跳过。手机灯箱用例等待箭头时开发服务重载，超时 1 项。独立重跑 `--project=mobile --grep "reduced-motion lightbox navigation"` 通过，合计 12 项适用用例通过。实体手机和 Safari 未验证。

### 第二轮 01 · 首页封面与选文 · 2026-12-26

[实现提交 `d0f93a4`](https://github.com/RockyBabcock/rocky-blog/commit/d0f93a42a10057f5893c5275dc41a69fb49769b8) 已合入 `main`。[CI](https://github.com/RockyBabcock/rocky-blog/actions/runs/52070727585) 含标准 `pnpm test`，全部通过。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/5ar3qnC5TLH6PHndAjGXUdrtXKCF) 已就绪。四语首页与容器查询文章复查均返回 HTTP 200。

以 `main` 的 `619e50c` 为基线。对照[桌面浅色](./assets/showcase/round-02-home.jpg)与[手机深色](./assets/showcase/round-02-mobile.jpg)时，可核对署名、峰顶、日月指针与摄影署名的相对位置。两张图均来自本地生产构建，使用 Chromium 模拟视口。桌面短屏采用横排，保留 1280 × 720 首屏内的完整精选标题。五个栏目、双侧抽屉、图库授权和文章内容保持原样。

- `pnpm test:frontispiece:browser` 覆盖 1440、1280、820、390、320 像素的四语界面，核对全幅文件与查看器的延迟请求、解码失败时的链接、署名、键盘与触屏、关闭归焦、回退选文、减弱动效和无脚本入口。最新文章标题按实际的 `h2` 排版，短连字符名称与文章扉页共用换行规则。
- `node tests/site/reader.browser.mjs` 在 390 像素下发现从精选图页码开始横滑会失效。将手势排除区域缩到两个翻页按钮，页码仍可作为起点。修正后 320、390、768、993、1440 像素均通过。
- `pnpm test:prints:browser`、`pnpm test:immersion:browser`、`pnpm test:flight:browser` 与 `pnpm test:discovery:browser` 均通过。使用 `SEARCH_TEST_DIST=1 SEARCH_TEST_ENGINE=chromium pnpm test:search:browser` 验证桌面及 Android 模拟环境下的搜索导航和加载失败路径。
- `pnpm build` 生成 161 页并完成 Pagefind 索引。`pnpm audit:links` 检查 23,848 处站内引用，缺失目标为零。`pnpm audit:content` 核对四种语言的首页和分页，各有 14 篇不重复的文章。
- `pnpm lint` 和 `pnpm check` 通过，保留两条既有 lint 警告和两条弃用提示。`pnpm knip:strict` 通过。本地环境阻止 tsx 创建 IPC 管道，改用 `node --import tsx --test` 执行同一组测试，253 项通过。另运行 `pnpm test:motion:browser`，按 `banner animation respects|reduced-motion lightbox navigation|system reduce applies on first load` 筛选，桌面及手机模拟共 8 项通过。
- axe 在明暗两种布局的封面、精选及最新头条中未报告明确违规。图片上的对比度与控件名称仍需人工判断，本次另做了截图和键盘检查。未覆盖 Safari 或实体手机。

### Phase 07.5 本地核验 · 2026-12-26

从 `main` 的 `926fc5f` 开始。[沿照片返回](./PHASE-07-RETURN.md#cinema)沿用本地摄影、四种语言与原有路由。对照改动前的浏览器截图时机，分类与标签原本在后退完成后才恢复选图，月历缺少照片配对，焦点落在页面根部。

- `pnpm test:flight:browser` 在 Chromium 的转场就绪时核对照片与动画，结束后核对焦点和滚动位置。包含分类的后退再前进、手机双标签、月历、日文首页、法语减弱动效以及直接访问和关闭脚本。检查中间帧后将题签与摄影署名的显现移至照片展开后段。
- 分类、归档、标签和文末回望通过 `test:indexes:browser` 与 `test:horizon:browser`。运行 `node tests/site/reader.browser.mjs`，320、390、768、993、1440 px 均通过。`test:prints:browser` 覆盖封面与周刊翻页、回弹、取消、触屏和键盘。
- `pnpm build` 与 Pagefind 生成 161 页，`pnpm audit:links` 核对 23,844 个内部引用，未发现缺失目标。`pnpm audit:content` 通过，四种语言各有 14 篇不重复的首页与分页文章。`pnpm check` 无错误或警告，另有两处弃用提示。`pnpm lint` 通过，保留日期工具和全屏测试的两条既有警告。`pnpm knip:strict` 与 `pnpm test:motion` 通过。
- 快速后退时曾复现 React 424。带照片转场的文章改为并行下载、等转场结束再挂载阅读工具。对手机搜索进入小节后立即返回的路径，追踪到搜索与查看器的空宿主中断水合。改用客户端挂载空宿主后，在 390 px 连续三次进入小节再后退，搜索词与命中项保留，未再触发该错误。最终构建的 `pnpm test:discovery:browser` 在 1440 与 390 px 均通过。
- 本地 `pnpm test` 受 tsx 创建 IPC 管道的 EPERM 限制，用 `node --import tsx --test` 直接执行源目录和链接审计测试，253 项通过，包含等待封面转场和中途后退两项。标准命令以对应提交的 CI 为准。

### Phase 07.4 本地核验 · 2026-12-26

从 `main` 的 `527b959` 开始。[目录与发现](./PHASE-07-RETURN.md#discovery)保留原有路由、系列顺序和正文。对照中、英、日、法四版的分类、标签和归档产物，每版 17 篇文章、13 个有文章的月份、32 个标签，其中 24 个单次标签直达正文。逐篇核对了封面缩略图、来源、月份与语言路径。

- `pnpm build` 和 Pagefind 生成 161 页。`pnpm audit:links` 检查 23,844 个内部引用，缺失目标为零。`pnpm audit:content` 核对四版首页与分页，每版各有 14 篇不同选文。
- `pnpm check` 无错误和警告，保留两处弃用提示。`pnpm lint` 通过，保留日期函数和全屏测试的两条警告。`pnpm knip:strict` 通过。沙箱不允许 tsx 创建 IPC 管道，改用 `node --import tsx --test` 运行源码及链接测试，251 项通过。
- Chromium 运行 `test:indexes:browser`、`test:search:browser`、`test:discovery:browser` 和 `tests/site/reader.browser.mjs`。覆盖图片延迟与重试、键盘和拖动、交集、搜索失败出口、排序、月份锚点、单篇标签与无脚本访问。阅读回归覆盖 320、390、768、993、1440 像素。定向动效测试通过 14 项，按设备跳过 8 项。
- 在构建与多组浏览器测试并行时，一次移动搜索回归记录到 React #424。随后按同一套断言完整重跑，桌面和移动端均通过。尚未确认触发条件。
- axe-core 检查三个页面的 `.browse-edition` 区域。扩大文章标签的点击区域后，1440 像素浅色和 390 像素深色均无自动规则违规。检查范围不含全站，也未覆盖真实触屏、Safari 或全量动效套件。

### Phase 07.3 本地核验 · 2026-12-26

从 `main` 的 `e6d40a7` 开始。新增[文末回望](./PHASE-07-RETURN.md#reading)和无标题随笔的段落导航，保留正文、系列顺序与阅读进度算法。生产文件复查覆盖四种语言的 68 个文章页面，共 468 个章节或段落位置、92 个相邻篇目链接。四种语言共用同一批原文，这些数字按页面计数。

- `pnpm build` 生成 161 页。`pnpm audit:links` 核对 23,332 处内部引用，缺失目标为零。`pnpm audit:content` 确认每个语言版本的首页和分页合计有 14 篇不同文章。
- `pnpm check` 无错误和警告，保留两处弃用提示。`pnpm lint` 通过，日期函数和全屏测试各有一条既有警告。`pnpm knip:strict` 通过。Node 测试运行器通过 251 项源码与链接测试。
- Chromium 在生产文件上通过 `test:horizon:browser`、`test:immersion:browser`、`test:folds:browser`、`test:continuity:browser` 与 `tests/site/reader.browser.mjs`。覆盖文末键盘、模拟触屏轻点与横拖、竖向滚动保留选章、跳转后退、照片配对、专注阅读、关闭脚本、折角与书架续读。五档宽度为 320、390、768、993、1440 像素。定向运行封面、目录和短页动效测试，10 项通过，8 项按设备跳过。未跑全量动效套件，未验证真实手机或 Safari。

### Phase 07.2 本地核验 · 2026-12-25

以 `main` 的 `e78bb04` 为起点。[封面与周刊](./PHASE-07-RETURN.md#prints)复用同一套指针判断和动画控制。Chromium 在生产构建上验证照片延迟及失败、短拖取消、翻到一半的纸页位置、方向键、模拟触屏、浏览器后退和运行时减弱动效。阅读流程覆盖 320、390、768、993 和 1440 像素。未在实体手机或 Safari 上核验。开发环境的全站动效测试发现旧搜索框、首图、404 和回顶按钮定位已过时，本轮同步更新对应检查。单项复测结果与整套运行分别记录。

构建生成 161 页。链接审计核对 23,018 处站内引用，缺失目标为零。内容审计确认每种界面的精选和分页各覆盖 14 篇非系列文章。当前环境限制 tsx 创建 IPC 管道，改用 Node 加载 tsx 执行测试，251 项通过。标准命令以对应提交的 CI 记录为准。

### Phase 07 本地核验 · 2026-12-25

以 `main` 的 `6ee45bd` 为起点。构建生成 161 页。链接审计核对 22,982 处站内引用，缺失目标为零。内容审计确认四种界面的精选和分页各覆盖 14 篇非系列文章。折角对照测试遍历 68 条文章路由，每种界面语言的 269 个目标与浏览器解析的可标记段落一致。Chromium 检查包括键盘、模拟触屏、减少动态效果与受限存储。未覆盖实体手机或 Safari。

本地 `pnpm test` 中的 tsx 进程无法创建 IPC 管道。通过 Node 加载 tsx 运行测试，251 项通过。标准命令及发布结果以对应提交的 CI 和部署记录为准。

### Phase 06 本地核验 · 2026-12-21

以 `main` 的 `19c3fec3` 为起点。静态构建生成 161 页，包含 17 篇文章的 68 条语言路由。每种语言的 17 篇文章共生成 296 个静态段落锚点，同一页面内标识无重复。Chromium 解析后，269 段是可折角的正文，另 27 段位于提示框或折叠区。文章语言回退规则未变。链接审计核对 22,731 处站内引用，缺失目标为零。249 项单元测试通过。提交后的验证以对应 GitHub Actions 和 Vercel 记录为准。

### 历史基线 · 2026-12-08

**代码验证基线：** `main`，commit `7dafc677402bd1bacee50b95ae2f5ee040c6cfaf`（2026-12-08 Pacific）。

- **依赖锁文件：** 清理了 `pnpm-lock.yaml` 中未在 `package.json` 声明的 `@radix-ui/react-dropdown-menu` 根 importer，避免 frozen-lockfile 安装因为 manifest / lockfile 不一致而失败。
- **摄影图库：** `public/img/gallery/` 有 **26 张本地 WebP**，由 7 张 Unsplash License 照片与 19 张 Wikimedia Commons CC0 1.0 照片构成。每条来源记录保存在 `src/lib/media/cover-gallery.json`；旧的 `public/img/cover/` 目录与旧二次元封面文件不存在。图片在运行时从本地图库选择，不热链第三方图片 CDN。
- **封面来源标注：** `Cover.astro` 与 `SeriesCover.astro` 的独立 Hero 来源署名链接到原始作品页；`CategoryCards.astro` 在不嵌套于其他链接的场景中使用可点击署名。Featured / Series / PostItemCard 内的摄影署名是静态标记，因为图片区域本身已经位于文章链接中；`PhotoCredit.astro` 默认不生成链接，以避免无效的嵌套 anchor。
- **文章封面旁路：** 文章 frontmatter 的旧 `cover` 字段保留在 schema 中仅用于导入兼容，不参与默认封面渲染。所有默认封面经由 `src/lib/media/cover-gallery.ts` 和稳定内容 key 选择。
- **反二次元边界：** 动漫、漫画、角色插画、樱花花瓣代码和旧封面资源不再作为视觉素材。保留 `src/content/blog/life/anime/` 等真实文章分类与文章，不把编辑内容误删为封面资产。
- **跨行业设计研究：** 更新了 AI Studio 前端 Prompt、图库架构说明与设计参考资料；研究范围覆盖最新 Website Design Awards / Awwwards / FWA、编辑出版、创意工作室、真实网站截图目录、产品界面及 React 动效组件库，并记录具体可借鉴方向与许可证风险。
- **GitHub Actions 验证：** 当时的代码提交 `7dafc677` 的完整 CI 运行见 [GitHub Actions](https://github.com/RockyBabcock/rocky-blog/actions)。应分别核对 Biome、Knip、Astro Check、Unit tests 和 Production build 的步骤状态；不要将未完成步骤提前描述为通过。
- **部署状态：** 2026-12-08 未核验或修改 Vercel 部署。

**图库权利边界：** Unsplash 或 Wikimedia 的图片许可解决的是作品本身在相应许可证下的使用问题，不自动清除照片画面中的人物肖像、商标、建筑作品、艺术品或其他第三方权利。对新增或替换图片，仍须逐张检查原始作品页、准确许可及画面中可能受保护的对象。来源署名用于追溯，并不替代权利审查。

**状态更新规则：** 每次后续代码提交必须重新查看该提交的 GitHub Actions 状态。文档-only 提交可引用最近一次已验证的代码基线，但应明确标记其自身检查状态。

## 5. 当前需要持续关注的事项

- 2026-12-26 · [沿照片返回](./PHASE-07-RETURN.md#cinema)已用 Chromium 模拟触控。实机复查 iOS Safari 边缘后退手势、移动地址栏伸缩与快速切换前后台时的照片裁切和焦点。

- 2026-12-26 · [目录与发现](./PHASE-07-RETURN.md#discovery) 复用本地摄影。扩充图库或新增栏目后，复核慢网翻页、翻回重试和四种语言的单篇标签链接。月历按当前排序下的首篇可见文章取图，调整列表 DOM 时同步复查。

- 2026-12-26 · [回望与段落导航](./PHASE-07-RETURN.md#reading) 依赖稳定的章节和折角锚点。修改图表延迟加载或页内路由时，复查《迁移实录》从文末回到第二节后按浏览器后退的选中位置、滚动偏移与焦点。

- 2026-12-25 · [Phase 07.2 摄影与翻阅](./PHASE-07-RETURN.md#prints) 增加跟手预览、短拖回弹和历史选片恢复。下一次实机试读重点看 iOS Safari 手势边界、低速网络选片与快速折返。替换首页主片时同步核对地平线题签、图库署名和延迟加载测试。

- 2026-12-25 · [Phase 07 初读与重读](./PHASE-07-RETURN.md) 新增卷首双选文、头条章节直达和跨篇折角集。「查看全部文章」进入第 1 页。文章改写后失效的折角会从书架隐藏。继续关注语言回退、移动端长标题与书架索引大小。
- 2026-12-21 · [Phase 06 文章阅读](./PHASE-06-READING.md) 调整摄影扉页和正文行宽，支持段落折角与带原文链接的引用。原文改写后旧链接可能失效。用 `pnpm test:folds:browser` 检查本地存储受限、键盘退出、触控和静态锚点。
- 2026-12-21 · [Phase 05.3 篇内阅读](./PHASE-05-DISCOVERY.md#phase-053) 在公开文章加入封面影集、专注目录和代码选行复制。构建生成 161 页，链接审计未发现缺失目标。Chromium 通过 `pnpm test:immersion:browser` 与跨宽度续读检查。本地 `tsx` 创建 IPC 管道受限，改用 Node 加载 tsx 执行 247 项测试，全部通过。
- 2026-12-20 · [Phase 05.2 延伸阅读与续读](./PHASE-05-DISCOVERY.md#phase-052) 增加三篇带推荐依据的摄影选页，老收藏从本地图库补图。阅读架支持未收藏续读、近期阅读排序与短读筛选。公开小节定位沿用本地 v1 数据，缺少有效锚点时使用像素位置。构建、链接审计与 Chromium 的 `pnpm test:continuity:browser` 通过。本地 `tsx` 管道受限，用 Node 加载 tsx 执行 244 项测试，全部通过。

- 2026-12-20 · [Phase 05.1 搜索到正文](./PHASE-05-DISCOVERY.md#phase-051) 增加文内匹配、预览收藏、可点标签、归档短读条件转入搜索和双栏位置恢复。高亮只在支持相应浏览器 API 时启用。沿用原有书架和阅读历史。

- 2026-12-20 · [Phase 05 搜索与内容发现](./PHASE-05-DISCOVERY.md) 记录了结果截断、语言回退和无效月份链接的修复，以及从匹配小节返回结果列表的验证。

- 2026-12-20 · [Phase 04 首页摄影与翻阅](./PHASE-04-MOTION.md) 串联封面、精选、最新文章、周刊、探索、时间线和页边工具。鼠标移入即翻面，周刊目录取自实际章节。浏览器回归覆盖触屏、键盘、减少动态效果和快速返回。
- 2026-12-19 · [Phase 04 摄影目录](./PHASE-04-TOPICS.md) 恢复「内容探索」翻面选文。四种语言的首页各展示 11 个不同的文章入口，支持触屏、键盘、批量翻阅和返回时恢复。

- 2026-12-19 · [Phase 04 页边目录、摄影转场与周刊翻阅](./PHASE-04-READING.md) 记录了替代顶部抽屉入口的页边交互、导读与续读、周刊阅读顺序及浏览器验证。
- 2026-12-19 · [Phase 04 双侧栏与阅读交互](./PHASE-04-DRAWERS.md) 记录宽版首页、左右抽屉、续读位置与封面手势的验收。
- 2026-12-19 · [Phase 04 首页内页重排](./PHASE-04-JOURNAL.md) 记录了宽幅版面、阅读抽屉、纯排版目录和跨语言检查。
- 2026-12-19 · [Phase 04 个人视觉标识](./PHASE-04-IDENTITY.md) 记录了 RB 字标、首页摄影、图标与分享卡片导出、截图和交互检查。
- 2026-12-19 · [Phase 03 内容整理](./PHASE-03-CONTENT.md) 记录了下线清单、恢复方式、四语言 About、分页一致性与构建验收。
- 2026-12-19 · [Phase 02.5 设计复核](./PHASE-02.5-CREATIVE-DIRECTION.md) 第 8 节记录了 Neon 版本的归档入口、响应式封面与工具栏回归验证。
- 2026-12-19 · [Phase 02 阅读与交互审计](./PHASE-02-UX-AUDIT.md) 记录了导航、移动触控、搜索焦点、代码阅读和本地图标的改动，以及截图、回归命令和未覆盖项。

- Phase 01 当时的本地生产复核通过。197 页、22,040 处内部引用均有目标。404 页面使用独立文件，语言菜单返回各语言首页，详见 [审计记录](./PHASE-01-AUDIT.md)。

- 2026-12-19 · [Phase 01-B 主分支复核](./PHASE-01-AUDIT.md) 新增构建产物链接检查和标签路径冲突检测，修正示例图片与图标类型。

- 2026-12-19 · [Phase 01 审计](./PHASE-01-AUDIT.md) 记录了基线 297d6fa 的字体锁文件缺项、四语言内容盘点和标签链接修复。此前的 CI 记录仅对应各自提交。

| 事项 | 状态 | Agent 应如何处理 |
| --- | --- | --- |
| 文档与 Agent 规则一致性 | **本次审查已完成**；后续随实现变更持续维护 | 产品范围、状态记录、Agent 入口、贡献指南、架构文档和专项 Skill 必须保持一致 |
| 首页和主要页面的视觉丰富度 | 持续优化目标 | 以真实页面为对象逐模块改进；不得宣称已完成最终视觉验收 |
| 跨行业视觉参考与本地图册 | 已扩展至 2026 设计奖项获奖案例、创意工作室、数字出版、Sqrap 真实网站图库、React Bits / Motion Primitives / Magic UI / Animate UI 等参考；26 张本地 WebP 已入库（7 Unsplash + 19 Wikimedia CC0） | AI Studio 先研究真实页面并形成参考矩阵，再实施 Rocky 自有视觉系统；新增图片逐张核验来源、许可证和画面中的第三方权利 |
| 四种语言的 UI 完整性 | 已有四套字典，持续回归 | 新增文案时同步四种语言；文章译文逐篇核实 |
| 真实浏览器 / 移动端回归 | 需要按变更范围执行 | CI 绿色不等于浏览器专项测试通过 |
| 规范 URL / 域名 | 已核对 02.1 发布版本 | `config/site.yaml` 的 `site.url` 与首页 canonical 均为 `https://imrocky.cv/` 对应的主域名。`www.imrocky.cv` 跳转至主域名。后续发布按正式站实测复核。 |
| 过往文档与上游记录 | 部分为历史资料 | 旧截图和带日期的性能报告必须标注历史；上游 CHANGELOG 不作为当前产品清单 |

### 第二轮优化的执行依据

维护者要求先写文档再优化。[第二轮执行总表](./ROUND-02.md)统一记录已完成、进行中、计划中、阻塞和下一项。这里保留经过核验的里程碑。执行时先对照最新代码和总表，禁止把列入计划、采集改前数据或完成设计稿写成已上线。

## 6. 产品决策状态：已确认、当前保留与待决策

Agent 必须区分“维护者明确删除”“当前代码已有”“当前未实现”和“仍待维护者决策”。不能把这些状态混为一个不分层的功能删除清单。

### 6.1 已确认移除

维护者已明确决定不再建设：友链 / 朋友链接系统、写作室 / 浏览器内编辑器、CMS 管理后台与文章管理、文章页原始 Markdown 复制 / 下载、本地编辑器快捷打开及公开 `.md` 源码 API、Blog Writer coding-agent Skill（文章由 MuseAI 统一生产）、全站音乐播放器 / 播放列表、Bangumi 追番、Moments、评论系统、Umami 等访问分析、AI 文章摘要，以及基于 embedding / 向量索引的语义相似推荐。RSS 也已从当前产品和代码中移除，见 [PRODUCT-SCOPE.md](./PRODUCT-SCOPE.md) 第 6 节。

不要用改名、轻量版或替代实现方式重新引入这些功能。

### 6.2 当前代码已有，必须维持可用

- 周刊 / 系列路由、首页模块和本地系列阅读进度。
- KaTeX、Mermaid、Infographic 与整篇 / 局部 AES-256-GCM 静态加密。
- 其余首页模块、阅读能力、Reading Shelf、四种语言以及 SEO / 静态构建能力。

其中**周刊 / 系列页面的长期产品优先级和未来扩展方向曾被列为待评估**。这不授权 Agent 擅自删除现有实现；在得到维护者新决策前，应保持当前行为和入口，不主动扩大范围。

### 6.3 需要维护者决策，不得自行实施

| 事项 | 当前状态 | Agent 规则 |
| --- | --- | --- |
| 周刊 / 系列的后续定位 | 已有实现；长期扩展方向待决策 | 保持现状；不得删除，不得擅自规划新系列产品 |
| KaTeX、Mermaid、Infographic、静态加密 | 已有实现；维护优先级 / 扩展范围待评估 | 保留当前功能；删除、替换或重构前评估文章兼容性并取得决策 |
| Quiz / 问答练习 | 当前非核心承诺 | 不新增通用练习系统，等待明确决策 |
| 公告模块 | 当前未列入正式产品基线 | 不自行增加公告页、公告中心或推送功能 |
| 文章音视频 / 外部媒体嵌入 | 原生嵌入与自定义播放器策略待明确 | 不添加自定义播放器、LRC 或媒体播放列表；任何嵌入方案先提交安全、隐私和移动端影响 |
| Koharu CLI | 当前运行与发布流程不依赖该上游工具 | 不恢复为项目依赖；若确有需求，先独立评估 |
| Docker / Docker Compose | 当前静态部署不需要 | 不增加容器基础设施，除非部署目标改变并获批准 |
| 圣诞节 / 季节性装饰 | 当前设计基线不是季节主题系统 | 不加入常驻季节特效；可选模式须先确认 |
| 随机推荐、Tweet / X、CodePen、外链 OG 预览、Colophon、本地字体文件选择器 | 当前不属于已确认的产品基线 | 不自行建设；如有新需求先确认 |

这些事项不得标记为 Planned、In progress 或 Done，除非维护者已明确批准具体工作范围。需要评估时，Agent 应先列出当前实现 / 缺失、方案、成本、风险和维护影响，等待决策。

### 6.4 全局架构约束

产品没有账号、云数据库、服务端阅读历史或跨设备云书架 / 收藏同步。不要用 API、云服务或新后端替换现有静态和本地能力，除非维护者明确批准架构变更。

## 7. Agent / 开发者工作流程

### 开始任务前

1. 根据所使用的工具选择入口上下文：通用 Agent 使用 `AGENTS.md`；Gemini / Google AI Studio 使用 `GEMINI.md`；Claude Code 使用 `CLAUDE.md`；GitHub Copilot 使用 `.github/copilot-instructions.md`。这些入口都指向同一套仓库规范。若平台不会自动读取对应文件，应在任务开始时主动提供或打开该文件及 `docs/PRODUCT-SCOPE.md`、`docs/PROJECT-STATUS.md`，不得假设平台已经加载。
2. 读取本文和 [PRODUCT-SCOPE.md](./PRODUCT-SCOPE.md)。第二轮任务还须读取[执行总表](./ROUND-02.md)，先按编号写明本次范围与验收条件，再改代码。
3. 根据任务继续阅读相应架构文档；例如内容系统任务阅读 `02-content-system.md`，Muse 内容交付 / 校验任务先读 [`docs/muse/README.md`](./muse/README.md)，路由 / 语言任务阅读 `03-routing.md` 与 `11-i18n-and-seo.md`。所有前端 / 首页 / 样式 / 视觉任务还必须先读 [FRONTEND-DESIGN-PROMPT.md](./FRONTEND-DESIGN-PROMPT.md)，并结合 `05-ui-components.md`、`07-theme-system.md`、`08-animation-system.md` 和 `09-styling.md` 执行。 Claude Code 的前端任务同时加载 `.claude/skills/frontend-designer/SKILL.md`。
4. 检查当前分支、HEAD、相关实现和测试；不要只依赖历史聊天、旧截图或旧提交。

### 实施任务时

- 先明确目标、涉及范围、验收条件和风险。复杂任务先给出简短计划。
- 先搜索已有组件、store、hooks、配置项和工具函数，再决定是否新增抽象。
- 先确认产品范围，再改代码；不得以技术便利为理由越过维护者明确决定。
- 每次只处理目标范围，避免无关重构和大面积格式化。
- UI 修改同时考虑桌面、平板、移动端、浅色 / 深色、键盘和 reduced-motion。
- 新 UI 文案维护四种语言；新内容校验 frontmatter、分类映射、稳定 slug 和翻译关联。
- 不要删除模块、功能入口、测试或历史资料来让检查通过；先查清引用和产品决策。
- 对动态导入、Astro islands、内容发现、路由生成和运行时注册进行检索；不能仅凭单条 Knip 未使用报告删除文件。

### 变更后

- 产品决策变化：先更新 `docs/PRODUCT-SCOPE.md`，再同步 README、Agent 规则、用户指南和相关架构说明。
- 架构变化：更新对应 `docs/overview/` 章节。
- Muse 内容交付流程变化：更新 `docs/muse/` 及其入口文档；不要恢复已删除的 Blog Writer Skill。
- 第二轮任务同步更新[执行总表](./ROUND-02.md#run)中的状态、证据和下一项。
- 状态只有在实现、检查或部署结果实际发生变化时才更新本文；记录日期、commit、验证命令和证据。
- 不要把“计划做”“代码已写”“本地验证通过”“CI 通过”“已部署”混成同一个状态。

## 8. 状态用语与完成定义

统一使用以下状态：

- **Planned / 计划中：** 维护者已批准，但尚未开始实施。
- **In progress / 进行中：** 已开始修改，有明确任务范围。
- **Blocked / 阻塞：** 由于权限、外部依赖、产品决策或失败检查无法继续，并说明阻塞原因。
- **Needs decision / 需要决策：** 仍需维护者选择，Agent 不得擅自决定。
- **Deferred / 暂缓：** 已决定暂不实施。
- **Done / 已完成：** 代码或文档已合入目标分支，适用检查已运行并通过；若需要部署，还必须有部署成功证据。

所有交付汇报至少说明：**做了什么、改了哪些文件、验证了什么、验证结果、尚未验证 / 未解决事项、对应 commit**。没有证据的项目不得标记为 Done。
