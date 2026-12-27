# Rocky Blog

**语言：** **中文** · [English](./docs/README.en.md) · [日本語](./docs/README.ja.md)

Rocky Blog 是一个以内容阅读与发现为中心的静态个人博客，文章由外部 MuseAI 工作流统一撰写和翻译。项目基于 **Astro 7、React 19、TypeScript 与 Tailwind CSS 4**，采用静态构建和按需交互的架构；视觉方向为 **Cinematic Editorial × Landscape Photography × Contemporary Interface Craft × Tactile Materials**，以高质量摄影、鲜明的编辑式排版、非对称构图、材质质感和精细交互建立识别度。

> 本仓库是 Rocky Blog 的独立项目。它参考并继承了部分上游实现与设计思路，但产品范围、内容、配置和后续维护以本仓库为准。

[第二轮优化 · 任务与进度](./docs/ROUND-02.md) · [快速开始](./GETTING-STARTED.md) · [产品范围](./docs/PRODUCT-SCOPE.md) · [项目状态与 Agent 交接](./docs/PROJECT-STATUS.md) · [架构文档](./docs/overview/00-overview.md) · [完整使用指南](./src/content/blog/tools/astro-koharu-guide.md)

## 设计与工程展示

一份面向技术、生活与长期学习的数字出版物。摄影营造阅读情境，编辑式排版组织信息，而静态架构与本地交互让体验保持轻盈。

**[访问网站 ↗](https://imrocky.cv/)** · [体验文章](https://imrocky.cv/post/container-queries/) · [English documentation](./docs/README.en.md)

[![首页 · 摄影叙事与精选内容](./docs/assets/showcase/round-02-home.jpg)](https://imrocky.cv/)

<table>
  <tr>
    <td width="50%"><a href="https://imrocky.cv/post/container-queries/"><img src="./docs/assets/showcase/phase-06-article.jpg" alt="文章扉页 · 署名摄影、章节目录与导读" /></a><br /><sub>文章扉页 · 署名摄影、章节目录与导读</sub></td>
    <td width="50%"><img src="./docs/assets/showcase/phase-06-search.jpg" alt="发现 · 全文检索、内容预览与匹配小节" /><br /><sub>发现 · 全文检索、内容预览与匹配小节</sub></td>
  </tr>
  <tr><td colspan="2"><img src="./docs/assets/showcase/phase-06-folds.jpg" width="720" alt="段落折角 · 本地摘录与原文回跳" /><br /><sub>段落折角 · 本地摘录与原文回跳</sub></td></tr>
</table>

<sub>首页与[手机深色布局](./docs/assets/showcase/round-02-mobile.jpg)取自 2026-12-26 本地生产构建，其余截图取自 2026-12-24 的线上版本（`1667a77`）。均使用 Chromium，手机布局为视口模拟。摄影署名见对应页面及 [图库许可记录](./docs/media/COVER-GALLERY.md)。</sub>

## 01 · 设计与体验

| 设计决策 | 可实际体验的结果 |
| --- | --- |
| 电影感摄影 × 编辑式排版 | 首页摄影、非对称特写、铜版编号与摄影署名，在不同栏目间建立统一识别度。 |
| 发现与续读 | 全文搜索、命中小节预览、关联阅读及本地阅读架构成连续阅读路径。 |
| 纸张式阅读交互 | 段落折角、带出处的引用、可选择代码行、章节导航与可调字号，把阅读细节变成真正可用的功能。 |

**新读者体验路线：** [从首页开始](https://imrocky.cv/) → [打开精选文章](https://imrocky.cv/post/container-queries/) → 标记任意正文段落 → 打开折角列表并回到原文。亦可通过 `/` 唤起全文搜索。

## 02 · 工程证据

| Phase 06 验证基线（2026-12-22 UTC） | 结果 |
| --- | ---: |
| 单元测试 | 249 项通过 |
| 静态生成 | 161 页 |
| 站内引用审计 | 22,731 处，零缺失目标 |
| 语言界面 | 4 种（中 / 英 / 日 / 法） |
| 生产部署 | Vercel READY |

以上为 [Phase 06 项目状态](./docs/PROJECT-STATUS.md) 记录的历史验收基线，并非每次访问的实时测试结果。[对应代码](https://github.com/RockyBabcock/rocky-blog/commit/1667a77ec12e2e4c3e85adfce768d45ebaf5f276) · [CI 记录](https://github.com/RockyBabcock/rocky-blog/actions/runs/50965341891)。161 为生成页面数，并非独立文章或译文数；四种 UI 不代表每篇文章都有译文。

**系统架构：** Markdown / MDX（MuseAI） → 内容 schema 与构建验证 → Astro 静态 HTML / Pagefind 索引 → React 按需交互、浏览器本地状态 → Vercel 静态发布。无运行时数据库、账号或云端阅读历史。详见 [架构文档](./docs/overview/00-overview.md)。

## 产品概览

- **内容组织：** 首页精选内容、最新文章、系列 / 周刊、分类、标签、归档、时间线与分页。
- **阅读体验：** 深浅主题、阅读设置、阅读进度、目录、专注阅读模式、阅读历史与继续阅读入口。
- **站内发现：** 按 `/` 打开 [Pagefind 全文搜索](docs/PHASE-05-DISCOVERY.md)，可按分类、标签和 5 分钟短读筛选，从预览直接收藏或打开匹配小节，再在正文中逐处跳转。保留命令面板与站内导航。
- [延伸阅读与续读](docs/PHASE-05-DISCOVERY.md#phase-052) 在文末用摄影图版展示共同标签或分类。打开阅读架即可接回上次读到的小节，也可按最近阅读排序或挑选 5 分钟短文。
- [篇内阅读](docs/PHASE-05-DISCOVERY.md#phase-053) 支持点封面翻看同组选文的摄影。按 `Shift+F` 打开专注阅读，在山脉目录中选章。依次点代码的首尾行号即可复制选段。
- [段落折角](docs/PHASE-06-READING.md) 留下想再读的句子。轻点段落右侧的折角，从文章工具栏、文末或专注栏回看，复制引用时会附上原文链接。
- [折角集](docs/PHASE-07-RETURN.md) 把不同文章的折角汇到[阅读架](https://imrocky.cv/shelf/#passages)，点短句即可回到原段。卷首语可以选读随笔或技术文章，最新长文支持按章进入。
- 点首页封面旁的「查看全幅」可看完整照片和署名。用方向键或底片切换，关闭时保留最后看的照片。精选照片上的左右箭头可以直接换篇。
- [翻阅首页](docs/PHASE-07-RETURN.md#prints) 时，左右拖动封面可预览下一张照片，拖回原位即取消。点周刊的纸角可翻期，点封面可读本期。
- [重读一节](docs/PHASE-07-RETURN.md#reading) 时，拖动文末山脊上的落日或按左右方向键预览，选「回到原文」跳回该处。没有小标题的随笔可按段落翻阅。
- [按栏目、标签或月份选文](docs/PHASE-07-RETURN.md#discovery)。在分类页横滑照片翻篇，点数字看全栏。在标签页加上第二个标签找交集。在归档页切换「5 分钟内」，日历会更新每月的照片和篇数。
- [沿照片回到来处](docs/PHASE-07-RETURN.md#cinema)。从首页、分类、标签或月历进入文章，点封面左上角的返回签，回到刚才选中的文章和滚动位置。
- **Personal Reading Shelf（个人阅读书架）：** 收藏文章，按待读 / 阅读中 / 已完成筛选，支持搜索、排序和网格 / 列表视图；分类和归档列表也支持集合内搜索 / 排序；数据仅保存在本地浏览器。
- **Markdown：** GFM、Shiki 代码高亮、KaTeX、Mermaid、Infographic，以及 Shoka 风格容器、标签页、折叠、注音和文本效果。
- **内容保护：** 整篇或局部 AES-256-GCM 静态加密；这不是服务端访问控制，详见[安全说明](./docs/PRODUCT-SCOPE.md)。
- **多语言：** 中文（默认）、English、日本語、Français。界面字典支持四种语言；文章是否有翻译取决于实际内容。
- **SEO 与静态发布：** canonical、Open Graph、hreflang、sitemap、robots 与静态部署。
- **视觉细节：** 响应式编辑式布局、本地授权摄影图库、精细页面转场与分级动效，并尊重系统减少动态效果设置。

本项目不提供账号系统、云端阅读历史同步、评论、统计分析、CMS 后台、全站音乐播放器或 RSS 订阅等产品功能。完整保留范围与明确非目标见[产品范围](./docs/PRODUCT-SCOPE.md)。

## 本地开发

### 环境要求

- Node.js：`>=22.20.0`
- pnpm：`10.28.2`（仓库在 `package.json` 中声明）

### 启动

```bash
git clone https://github.com/RockyBabcock/rocky-blog.git
cd rocky-blog
pnpm install
pnpm dev
```

开发服务器默认使用 3000 端口，可通过 `BLOG_PORT` 环境变量覆盖。终端会显示实际访问地址。

### 常用命令

| 命令 | 用途 |
| --- | --- |
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 生成生产静态站点 |
| `pnpm audit:links` | 构建后扫描本地链接、图片、脚本与 SEO 引用 |
| `pnpm preview` | 本地预览生产构建 |
| `pnpm check` | Astro / TypeScript 检查 |
| `pnpm lint` | Biome 检查 |
| `pnpm test` | 运行核心测试套件 |
| `pnpm knip` | 检查未使用文件与依赖 |
| `pnpm generate:lqips` | 生成图片低质量占位资源 |

## MuseAI 内容接入

Rocky Blog 的文章全部由外部 MuseAI 工作流撰写和翻译。仓库不包含 CMS、浏览器写作室、文章管理后台或本地编辑器集成；文章以经过校验的 Markdown / MDX 文件进入内容集合。

Muse 应先遵循 [Muse 内容生产规范](./docs/muse/README.md)，其中包含 frontmatter schema、目录与分类映射、中文 / 英语 / 日语 / 法语路径约定、当前支持的 Markdown 语法、编辑标准、上传检查清单，以及新文章 / 翻译 / 审核修订 Prompt。

内容根目录为 `src/content/blog/`。中文文件放在分类目录下，译文镜像到 `en/`、`ja/` 或 `fr/`。Muse 上传后，由仓库的内容 schema 校验并通过静态构建发布。不要手工添加 schema 未定义的 frontmatter 字段。

## 配置与部署

- 站点名称、作者、域名、导航、语言、系列、主题与动效：`config/site.yaml`
- 分类名称到 URL slug 的映射：`categoryMap`（同一配置文件）
- 分类 / 系列等内容翻译：`config/i18n-content.yaml`
- 文章 schema：`src/content.config.ts`

执行 `pnpm build` 生成 `dist/`。该目录可部署到 GitHub Pages、Vercel、Netlify、Cloudflare Pages 或其他静态托管平台；无需 Node 服务端或数据库。

## 项目文档

| 文档 | 内容 |
| --- | --- |
| [第二轮执行总表](./docs/ROUND-02.md) | 已完成、进行中、计划中、下一项、改前测量与验收记录 |
| [产品范围](./docs/PRODUCT-SCOPE.md) | 保留功能、非目标、设计方向与安全边界 |
| [项目状态与 Agent 交接](./docs/PROJECT-STATUS.md) | 维护者需求、当前实现状态、验证基线和 Agent 工作流程 |
| [前端设计实施 Prompt](./docs/FRONTEND-DESIGN-PROMPT.md) | 面向 AI Studio / Gemini / Claude / Copilot 的视觉设计与实施规范 |
| [跨行业界面设计研究](./docs/design/INTERFACE-DESIGN-REFERENCE-EXPANSION.md) | 产品界面、创意作品集、实验性出版物与开源 UI 的设计原则及 Rocky 转译 |
| [Editorial 设计参考与 Rocky 风格转译](./docs/design/EDITORIAL-REFERENCE-AND-ADAPTATION.md) | 开源博客、顶级出版物的设计研究及其对 Rocky 首页 / 文章页的具体应用 |
| [封面图库与图片授权](./docs/media/COVER-GALLERY.md) | 本地摄影图库、来源记录、许可核验和 WebP 导入流程 |
| [Muse 内容规范](./docs/muse/README.md) | Muse 文章生成、Markdown schema、目录结构、翻译、上传与 Prompt |
| [快速开始](./GETTING-STARTED.md) | 安装、配置、Muse 内容接入与部署 |
| [完整使用指南](./src/content/blog/tools/astro-koharu-guide.md) | 面向站点维护者的操作手册 |
| [架构总览](./docs/overview/00-overview.md) | 代码结构与系统边界 |
| [摄影图库架构](./docs/overview/13-cover-gallery.md) | 图库职责边界、稳定封面选择、来源记录与本地图片导入 |
| [国际化与 SEO](./docs/overview/11-i18n-and-seo.md) | 四种语言、路由、hreflang 与索引 |
| [贡献指南](./CONTRIBUTING.md) | 分支、检查与提交约定 |
| [AI Agent 约定](./AGENTS.md) | 通用规范；Gemini、Claude Code 与 GitHub Copilot 使用各自入口文件统一指向该规范 |

## 许可与来源

本项目使用 [AGPL-3.0](./LICENSE)。项目的上游来源、许可证义务与致谢应以仓库许可文件及相关上游声明为准。
