# Rocky Blog — 项目需求、状态与 Agent 交接

> **最后核对日期：** 2026-11-29（Pacific）  
> **代码验证基线：** `main`，`6bea667034c5afc08b27e355a5d70ef9afd66a4c`  
> **设计与 Agent 文档基线：** `main`，`3185ecff7eb47a54ee714cd60712ebb0a28bfcc9`  
> **状态交接核验：** `main`，`6ea039030549ef59ba530898ed821f2b01f35a9f`  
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
- 阅读历史、阅读设置、系列进度和 Reading Shelf 收藏均为浏览器本地数据。
- AES-256-GCM 是构建期静态加密，不是服务端鉴权、DRM 或私有内容托管。
- 完整保留范围和非目标以 [产品范围](./PRODUCT-SCOPE.md) 为准。

## 3. 当前代码中的实现基线

以下为核对基线中可从代码确认的能力，不代表每个视觉细节已经达到最终设计目标。

| 区域 | 当前实现 |
| --- | --- |
| 首页 | Featured Showcase、Latest Writing、Series & Weekly、Explore Topics、Editorial Timeline、个人介绍 / 侧栏和工具区 |
| 内容页面 | 文章、分类、标签、归档、分页、周刊 / 系列、About |
| 阅读 | 目录、阅读进度、专注模式、阅读设置、阅读历史、继续阅读、系列阅读进度 |
| 个人书架 | Reading Shelf：收藏、待读 / 阅读中 / 已完成筛选、搜索、排序、网格 / 列表视图；数据保存在本地浏览器 |
| 列表发现 | Pagefind 静态全文搜索、Command Palette、分类和归档集合内搜索 / 排序 |
| Markdown | GFM、Shiki、KaTeX、Mermaid、Infographic、Shoka 风格扩展、代码块增强、图片灯箱 / 缩放和 LQIP |
| 内容保护 | 整篇和局部 AES-256-GCM 静态加密 |
| 国际化 | 中文、英语、日语、法语 UI 字典和路由支持 |
| SEO | canonical、Open Graph、Twitter metadata、hreflang、sitemap、robots |
| 交互与动效 | 页面转场、滚动显现、动效等级与 reduced-motion 支持；无樱花循环动画 |

实现细节必须以当前源代码为准，入口索引见 [架构总览](./overview/00-overview.md)。

## 4. 已确认的验证状态

**代码验证基线：** `main`，commit `6bea667034c5afc08b27e355a5d70ef9afd66a4c`（2026-11-29 Pacific）。

- **Vercel 生产部署：** [`dpl_Dz57WwNHzctMPdd4LNXxkgPK6MrB`](https://vercel.com/rockybabcocks-projects/rocky-blog/Dz57WwNHzctMPdd4LNXxkgPK6MrB) — **READY**；部署提交与上述代码基线一致。
- **Vercel commit status：** 代码修复与设计文档提交均为 **success**；状态文档本身的上一版刷新提交 [`dpl_E1jKERK7w9wUCfJjErP5S9oEUDya`](https://vercel.com/rockybabcocks-projects/rocky-blog/E1jKERK7w9wUCfJjErP5S9oEUDya) 也为 **READY**。
- **构建问题修复：** `638c96d` 的 `pnpm-lock.yaml` 比 `package.json` 多出 `@radix-ui/react-dropdown-menu` importer 记录，导致 `pnpm install --frozen-lockfile` 报 `ERR_PNPM_OUTDATED_LOCKFILE`。`6bea667` 移除了这段未使用的 lockfile 记录，Vercel 随后完成依赖安装和 Astro 静态构建。
- **Sakura 动画清理：** 删除未被页面引用的 `SakuraPetals.astro`、`petal-physics.ts` 及其测试；`Cover.astro` 从未挂载该 canvas。主站不再保留这套花瓣循环动画代码。
- **旧封面资源：** 当前仓库没有 `public/img/cover/` 目录或旧二次元封面图片文件。文章内容目录中的动漫主题文章属于内容，不是封面资源，不因主题词被删除。
- **设计 / Agent 文档：** `3185ecff7eb47a54ee714cd60712ebb0a28bfcc9` 扩展了跨行业设计参考、开源 UI / motion 仓库参考，并同步更新前端 Prompt 与 Agent 规则。该提交只改文档和 Agent 指引，不改变应用运行时代码；对应 Vercel 生产部署 [`dpl_59fErm4LQnQVGzTHZCfJYSiHJzp8`](https://vercel.com/rockybabcocks-projects/rocky-blog/59fErm4LQnQVGzTHZCfJYSiHJzp8) — **READY / success**，297 个静态页面已生成。
- **未运行的验证：** 本轮没有在本地执行完整 `pnpm check`、`pnpm lint`、`pnpm test` 或 Playwright 浏览器视觉回归。Vercel READY 只证明生产安装与 Astro 构建通过，不等于以上专项测试都通过。

**图库二进制状态：** `cover-gallery.json` 有 7 条逐一核对过 Unsplash 原始作品页、摄影师及许可标识的记录；但 `public/img/gallery/` 目前只有 `README.md` 和原创 `_placeholder.svg`，7 张 WebP 尚未导入。当前线上页面仍会使用占位图，不能将这 7 条 manifest 记录描述成已上线摄影资源。同步命令见 [COVER-GALLERY.md](./media/COVER-GALLERY.md)。

**图库权利边界：** 核对 Unsplash 页面和许可标识不代表已独立清查照片画面中的所有第三方权利。图片二进制入库前仍需目视检查人物、商标、标识、艺术品及其他受保护对象。

**状态更新规则：** 每次后续代码提交必须重新查看该提交的 GitHub Actions / Vercel 状态。文档-only 提交可引用最近一次已验证的代码基线，但应明确标记其自身部署检查状态。

## 5. 当前需要持续关注的事项

| 事项 | 状态 | Agent 应如何处理 |
| --- | --- | --- |
| 文档与 Agent 规则一致性 | **本次审查已完成**；后续随实现变更持续维护 | 产品范围、状态记录、Agent 入口、贡献指南、架构文档和专项 Skill 必须保持一致 |
| 首页和主要页面的视觉丰富度 | 持续优化目标 | 以真实页面为对象逐模块改进；不得宣称已完成最终视觉验收 |
| 跨行业视觉参考与本地图册 | 已扩展至 2026 Webby / CSS Design Awards / Awwwards、创意工作室作品集、摄影档案和 React Bits / Motion Primitives / Magic UI 等开源参考；7 条 Unsplash 来源记录已核对，但 7 张 WebP 尚未入库 | 先目视核查并同步真实照片；AI Studio 按 `docs/FRONTEND-DESIGN-PROMPT.md` 和 `docs/design/INTERFACE-DESIGN-REFERENCE-EXPANSION.md` 重新设计，不复制单一品牌、不加动漫和花瓣特效 |
| 四种语言的 UI 完整性 | 已有四套字典，持续回归 | 新增文案时同步四种语言；文章译文逐篇核实 |
| 真实浏览器 / 移动端回归 | 需要按变更范围执行 | CI 绿色不等于浏览器专项测试通过 |
| 规范 URL / 域名 | **需要维护者确认** | `config/site.yaml` 当前 `site.url` 为 `https://rockybabcock.github.io`，GitHub 仓库 Homepage 元数据为 `https://rocky-blog.vercel.app`。两者不同；canonical、sitemap、OG 绝对 URL 会受影响。不要推测哪一个才是最终主域名，也不要自行替换，需由维护者确认 |
| 过往文档与上游记录 | 部分为历史资料 | 旧截图和带日期的性能报告必须标注历史；上游 CHANGELOG 不作为当前产品清单 |

### 当前没有被定义为进行中的功能项目

仓库目前没有一份经过维护者批准、带负责人和验收标准的正式功能 Roadmap。除维护者在当前任务中明确提出的工作外，Agent 不得自行创造“正在开发”“即将上线”或完成百分比。待定事项应标为“需要决策”，而不是伪装成已批准计划。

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
2. 读取本文和 [PRODUCT-SCOPE.md](./PRODUCT-SCOPE.md)。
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
