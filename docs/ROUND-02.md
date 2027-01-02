# Rocky Blog · 第二轮优化执行总表

> 2027-01-02（洛杉矶）更新 · [imrocky.cv](https://imrocky.cv/) · 目标分支 `main`<br>
> **已完成**　[02.1 首页封面与选文](#r02-1)（含[视觉精修](#cover-refinement)和[换图修复](#cover-review)） · [02.2-A 文章扉页](#r02-2) · [02.2-B 长文与短文排版](#r02-type) · [02.2-C 阅读工具](#r02-tools) · [02.3 滚动与返回](#r02-3) · [02.4-A 首页导览](#r02-contents) · [02.4-B 双侧栏](#r02-margins)<br>
> **已完成插入项**　[内容补编 01](#archive-notes) · [内容补编 02](#archive-notes-02) · [时间线补编](#r02-ridge) · 共十五篇中文稿<br>
> **进行中**　[02.4-C About 与全站顶栏 · 01–04](#r02-author)<br>
> **下一项**　[02.5-A 搜索结果](#r02-5) · **阻塞**　无

[任务顺序](#queue) · [每次怎么做](#run) · [共同验收](#check) · [执行记录](#history)

第二轮沿用 Rocky 的风景摄影、纸张底色、铜色编号、双侧抽屉和高密度技术内容。用 Awwwards 级作品的艺术性与交互完成度做设计参照。每一项都要说清楚读者能更快看见什么、哪些操作更顺手，并留下可复查的证据。

<a id="queue"></a>

## 任务顺序

本表是第二轮唯一的任务队列。编号表示执行顺序，字母表示可单独交付的任务。第一轮 Phase 01–07.5 是历史基线。按 [02.1 的历史版本](https://github.com/RockyBabcock/rocky-blog/tree/d0f93a42a10057f5893c5275dc41a69fb49769b8)复核起点。后续顺序依据读者路径拟定。先解决正文起点，再打磨进出文章的过程，最后将相同的操作规则用于选文与重读。具体设计可依据实测调整。

| 阶段 | 状态 | 改动类型 | 交付给读者的变化 | 前置 |
| --- | --- | --- | --- | --- |
| [02.1](#r02-1) | 已完成 | 重做首页首屏，优化选文 | 署名与山峰分开构图，能翻看全幅照片、原位换篇 | Phase 07.5 |
| [02.2](#r02-2) | 已完成 | 重排文章首屏，优化正文 | 先看清标题，更早读到第一段，工具不盖住文字 | 02.1 |
| [02.3](#r02-3) | 已完成 | 优化滚动与跨页转场 | 在目录、正文与原选文之间往返不丢位置 | 02.2 |
| [02.4](#r02-4) | 进行中 | 重排首页下半部、About 与顶栏 | 从作者、栏目、主题与时间进入文章，切页时保留清晰的当前位置 | 02.3 |
| [02.5](#r02-5) | 计划中 | 优化搜索与索引 | 检索、筛选、预览、清除条件和返回路径一致 | 02.4 |
| [02.6](#r02-6) | 计划中 | 重排阅读架，优化重读 | 分清续读、收藏和段落折角，准确回到原文 | 02.5 |
| [02.7](#r02-7) | 计划中 | 全站复核与修正 | 统一细节，检查速度、无障碍、静态降级和发布结果 | 02.1–02.6 |

**边界**　重做指调整现有组件的构图、层级和操作方式。保留首页五栏、卷首语、双侧抽屉、全部路由和文章能力。沿用本地授权图库、四语界面和本机阅读数据。文章写作与翻译归 MuseAI。周刊保留现有形态，只调整现有入口与排版。其余功能以[产品范围](./PRODUCT-SCOPE.md)为准，待决策项不进执行队列。

<a id="run"></a>

## 每次怎么做

1. **接续。** 先看维护者最新要求、[仓库约定](../AGENTS.md)、[产品范围](./PRODUCT-SCOPE.md)、[已核验记录](./PROJECT-STATUS.md)和本表。核对远端 `main`、本地修改、相关源码和测试。收到“继续”时优先续做进行中工作，否则从顶部下一项接续。若上次代码已提交，先查对应 CI 与生产版本，避免重做。
2. **先写后改。** 在改源码之前更新顶部、阶段状态和[执行记录](#history)。写清任务编号、起点提交、观察到的问题、涉及文件、保留项、预期变化与验收方法。附改前截图或复现步骤。已有条目可直接引用。范围变更先写原因和影响，再执行。文档规划本身不代表功能开工。
3. **按项执行。** 按维护者要求，每次沿现有队列连续完成多项优化，用 01、02、03、04 标出本次顺序，保留原任务编号，不增加轮次。可合并构建、部署和全站检查，逐项保留验收结果。先看本项记录的入口，按实际引用定位代码。每次发现影响设计或验收的实际问题，就在本项更新复现条件、决定及原因。修复后补上对应测试或测量，必要时修订后续任务，保留原始基线。发现无关问题排到相应阶段。遇到阻塞时记下失败现场、恢复条件和可独立完成的事项。维护者调整方向时同步修改顺序和依赖。
4. **核验与交接。** 做[共同验收](#check)和对应专项检查。将状态、执行记录与改动一并提交。发布结果尚未返回时写“进行中 · 待核验”，查实后补记实现提交、CI、部署和正式站复查。用实现提交作为证据，后续仅更新记录的提交无须自引。
5. **收尾。** 只有证据齐全的子任务才打勾，全部子任务通过才将阶段标为已完成。同步顶部、阶段表与下一项，里程碑写入 [PROJECT-STATUS.md](./PROJECT-STATUS.md)。状态沿用该文档的六种定义。进度只在本表维护，其他文档仅链接这里或记载核验结果。新发现的回归要重新打开对应任务。

<a id="r02-1"></a>

## 02.1　首页封面与选文

- [x] **02.1-A　重做首屏。** 署名随高度切换横排与双行。照片保留峰顶，日月刻度与当前照片联动，五个栏目有不同的铜色标记。
- [x] **02.1-B　打通全幅影集。** 按需加载、键盘与触屏切换、关闭归焦、同步封面与作者来源，图片加载失败时保留上一张有效照片。
- [x] **02.1-C　优化选文。** 精选图增加翻篇箭头，页码区域可横滑。修正最新文章实际 `h2` 的排版和短连字符名称换行，后退恢复选文。

[首页视觉精修](#cover-refinement) · [封面返工、截图与验证](#cover-review) · [改动明细](https://github.com/RockyBabcock/rocky-blog/commit/d0f93a42a10057f5893c5275dc41a69fb49769b8) · [桌面浅色](./assets/showcase/round-02-home.jpg) · [手机深色模拟](./assets/showcase/round-02-mobile.jpg) · [验收证据](#history)

<a id="r02-2"></a>

## 02.2　文章扉页与正文

**观察。** 《迁移实录》在 390 像素宽时把第二个 “Astro” 和版本号拆成两行。封面下面依次排着面包屑、工具、系列、署名与导读。读者还没看到正文，两个浮动按钮已盖到导读两侧。短随笔和长技术文章也需要不同的起笔节奏。

**改前测量。** 下表为首个可见正文段落上沿到视口顶部的距离，单位为 CSS 像素。数值大于视口高度时，首段完全在首屏以下。

| 中文样本 | 320 × 568 | 390 × 844 | 1280 × 720 |
| --- | ---: | ---: | ---: |
| [从 Astro 5 到 Astro 6](https://imrocky.cv/post/astro-6-migration/) | 917 | 895 | 777 |
| [一篇 Markdown 在构建时经过了什么](https://imrocky.cv/post/markdown-pipeline/) | 917 | 922 | 753 |
| [下雨的周六下午](https://imrocky.cv/post/rainy-afternoon/) | 662 | 671 | 592 |

基线 `d0f93a4` 的本地生产构建，Chromium 全新会话、中文默认字号、浅色、减弱动效。直达文章顶部，等待网络空闲和 `document.fonts.ready`，取 `article.prose` 内首个有高度且有文字的 `p` 的 `getBoundingClientRect().top` 并四舍五入。复测用相同条件，另测深色、常规动效和已保存的阅读偏好。

《迁移实录》改前截图　[320 × 568](./assets/showcase/round-02-article-before-320.jpg) · [390 × 844](./assets/showcase/round-02-article-before-390.jpg) · [1280 × 720](./assets/showcase/round-02-article-before-1280.jpg)

**02.2-A 复测。** 同条件重测，左侧为改后段落上沿，右侧为首行文字最下沿。首行用 `Range.getClientRects()` 量取，包含行内代码。短随笔的首段自带上边距和内边距，仅看段落位置容易高估可见范围。

| 中文样本 | 320 × 568 | 390 × 844 | 1280 × 720 |
| --- | ---: | ---: | ---: |
| 从 Astro 5 到 Astro 6 | 735 / 769 | 669 / 703 | 632 / 667 |
| 一篇 Markdown 在构建时经过了什么 | 720 / 754 | 686 / 720 | 630 / 664 |
| 下雨的周六下午 | 539 / 588 | 538 / 587 | 543 / 592 |

《迁移实录》改后截图　[320 × 568](./assets/showcase/round-02-article-after-320.jpg) · [390 × 844](./assets/showcase/round-02-article-after-390.jpg) · [1280 × 720](./assets/showcase/round-02-article-after-1280.jpg)

390 与 1280 两档的六组首行均完整可见。320 × 568 三篇都需滚动才能看全首行，保留完整标题、导读、署名与触控空间。改动前后的测试条件、通过条件均相同。

- [x] **02.2-A　重排扉页到第一段。** 让标题、题签、照片和署名形成主次。合并重复的横向分隔，重新安排系列与阅读工具，保留完整导读和所有操作。在上述默认条件下，三篇文章在 390 × 844 和 1280 × 720 的首屏各露出至少一整行正文，短随笔起点不后移。320 宽优先保证标题完整、署名可点、控件不重叠。禁止缩小正文字号、隐藏导读或截断标题来达标。
- [x] **02.2-B　优化长文和短文的排版。** 统一章标题、正文、引文、图注及代码块的段前段后距离。用以上三篇和 [Markdown 示例](https://imrocky.cv/post/markdown-features/)复测四套字体、放大字号、长代码、表格和图片。长内容只能在自己的容器内横向滚动。A 的复测已加入[贝叶斯公式](https://imrocky.cv/post/bayes-quiz/)，B 继续覆盖各字体、窄栏和行内公式。
- [x] **02.2-C　整理阅读工具。** 复查导读展开、续读出现、折角、分享、目录和专注模式的碰撞。切换状态后保留所在段落，键盘关闭后返回原控件。短文无目录时不留空栏，加密内容维持原有可见范围。

入口　`src/pages/post/[...slug].astro`、`Cover.astro`、`ArticleTitleText.astro`、`SeriesContextBanner.astro`、`SummaryPanel.tsx`、`cover.css`、`post.css`、`markdown.css`、`editorial-system.css`、`rehype-table-scroll.ts`、`BootScripts.astro`。<br>
专项　`opening`、`typography`、`reader`、`immersion`、`folds`、`horizon`、[`reading-tools` 和快速后退](#r02-tools)。触及图表排版时加跑 `diagram`。[`typography` 的五篇样文和同尺寸对照](#r02-type)覆盖字号、栏宽、标题层级、块内滚动和图片状态。`opening` 以浏览器实际字形行框为准，检查首行下沿、点击区域、导读开合、窄屏章节态、已保存偏好和无脚本正文。

<a id="r02-3"></a>

## 02.3　滚动、章节与跨页返回

- [x] **02.3-A　连接选文与文章。** 沿用现有照片配对，调整标题、照片、题签的出现顺序。首页第二篇精选、分类非首篇、双标签结果、归档月份各往返一次。转场开始和结束都需命中原图，无重复标题或闪白。
- [x] **02.3-B　校准章节定位。** 对齐桌面目录、手机标题栏、专注模式和文末山脊的当前位置。直达中段、切换模式、回望再后退，目标标题应露在固定栏下方，键盘焦点可见。
- [x] **02.3-C　验证打断和降级。** 连续快速前进后退三次，切换减弱动效，模拟慢图和图片失败。沿用 [02.3-A 的分类第三篇](#r02-flight)，在封面未就绪时分别用浏览器后退和返回签，检查原链接、焦点与位置。无重复弹层、浏览器未捕获错误或锁滚残留。无脚本时仍有正常文章链接。

入口　`reading-origin.ts`、`morph-transitions.ts`、`journal-motion.ts`、`useTocController.ts`、`reading-horizon.ts`。<br>
专项　`flight`、`horizon`、`frontispiece`、`motion`。补充中间帧与最终帧对照。

<a id="r02-4"></a>

## 02.4　首页下半部、双侧抽屉与 About

- [x] **02.4-A　重排栏目节奏。** [时间线精修](#r02-ridge)。卷首语突出两篇选文的关系，周刊突出期号和目录，探索按主题选图，时间线按年、月与实际字数组织。首尾栏目可用目录往返，所有五栏及原有直达链接保留。
- [x] **02.4-B　校准左右抽屉。** [执行记录](#r02-margins)。左边定位作者与栏目，右边续读和收藏。检查 768、993、1280 像素附近的开合和工具栏避让。两侧互斥，底层不误触，关闭后焦点和滚动位置恢复。
- [ ] **02.4-C　重做 About 的信息层级与全站顶栏。** [执行记录](#r02-author)。用现有作者简介、GitHub、文章索引、语言和项目署名组织作者页，呼应首页 RB 字标。四语页从作者介绍均可到达归档、标签和阅读架。保留上游署名，不编造履历或联系方式。

入口　`src/pages/index.astro`、`src/components/home/`、`PageMargins.astro`、`MobileDrawer.astro`、`src/pages/about.astro`。<br>
专项　`reader`、`frontispiece`、`prints`、`continuity`。另逐一检查四语 About 链接。

<a id="r02-5"></a>

## 02.5　搜索、索引与空结果

- [ ] **02.5-A　优化搜索结果。** 明确匹配小节、原文语言与已选条件的层级。键盘和触屏都能从结果进入命中小节并返回，恢复查询词、选中项、列表与预览位置。
- [ ] **02.5-B　统一目录操作。** 分类、标签、月份、文章分页共用清晰的当前状态与返回提示。对照有结果、零结果、清除条件三个状态。保留月份跳转、双标签交集、单篇标签直达和短读筛选。
- [ ] **02.5-C　修正失败路径。** 分别断开搜索索引、输入无结果词、访问不存在的地址。给出可操作的恢复入口。404 的首页和归档链接按语言落地，关闭弹层后能继续键盘导航。

入口　`SearchDialogContent.tsx`、`SearchPreview.tsx`、`CommandPaletteContent.tsx`、`src/pages/` 下的 `categories/`、`tags/`、`archives.astro`、`posts/` 与 `404.astro`。<br>
专项　`search`、`discovery`、`indexes`、`flight` 及内容审计。命令面板、搜索框和页面内筛选分别验证。

<a id="r02-6"></a>

## 02.6　阅读架与重读

- [ ] **02.6-A　重排阅读架。** 分开续读、整篇收藏和段落折角，强化最近位置和阅读状态。空书架、有历史但无收藏、收藏多篇三组数据都能找到下一步。
- [ ] **02.6-B　统一重新进入正文的路径。** 从右抽屉、阅读架和折角集分别返回原处。改变字号后仍定位到正确章节或段落，已失效的锚点有可理解的回退路径。
- [ ] **02.6-C　验证本地数据边界。** 用测试浏览器检查旧版记录、存储不可用、刷新、切换语言、清空收藏。收藏与折角互不误删，原文和解密内容不进入折角存储。页面保持可读。

入口　`ReadingShelfView.tsx`、`ReadingFolio.tsx`、`FoldCollection.tsx`、`src/lib/reading-history.ts`、`src/store/reading-history.ts`、`paragraph-folds.ts`。<br>
专项　`continuity`、`folds`、`reader`、`horizon`。保存前后对照只用测试数据。

<a id="r02-7"></a>

## 02.7　全站复核与发布

- [ ] **02.7-A　统一视觉细节。** 并排检查首页、文章、索引、阅读架、About 和 404。逐项记录字体、图注、铜色线条、焦点、空态和明暗主题差异。修复可复现的问题，保留栏目个性。
- [ ] **02.7-B　核对加载成本与无障碍。** 同浏览器、同视口、同限速条件下，对首页和长文各冷启动三次，对照 02.1 与候选版本的请求体积、最大内容绘制时间和布局偏移中位数。记录测试条件与差异原因。检查键盘路径、减少动态效果和图片上的文字对比度。全幅原图及查看器仍须按需加载。
- [ ] **02.7-C　验收整条阅读路径。** 从四语首页进入文章，搜索到章节、留折角、从阅读架回到原段、再返回选文。复核正式域名、`www` 跳转、canonical、hreflang、站点地图、Pagefind 和 404。留下最终对比图、未覆盖环境与证据，逐项关闭回归。

入口　`src/styles/theme/`、`src/styles/components/`、`src/layouts/HeadMeta.astro`、`tests/site/`、`tests/search/`。<br>
专项　全部受影响的套件。实体 iOS Safari 的边缘后退、地址栏伸缩与切回前台单列记录。缺少设备时标为未验证，模拟视口只记模拟结果。

<a id="check"></a>

## 共同验收

| 检查 | 通过条件 |
| --- | --- |
| 视觉 | 每项保留同页同尺寸的改前、改后对照，至少一组桌面和一组手机。说明看得见的变化、保留的内容与仍需处理的问题。 |
| 布局 | 变更页面检查 320、390、768、993、1280、1440 像素宽度。覆盖短屏 1280 × 720、明暗主题、长标题和四语回退。页面级横向溢出、被截断的关键操作、控件遮住正文均为 0。 |
| 操作 | 按需验证键盘、触屏、取消、快速返回、减弱动效、脚本关闭及资源失败。首要触控按钮目标至少 44 × 44 CSS 像素。关键路径无新增未捕获错误。 |
| 构建 | 运行下列基础命令，附本项专项结果与未运行原因。缺失的站内目标为 0。页面或索引数量变化需解释，不把历史页数当作配额。 |
| 发布 | 记录实现提交、对应 CI 和生产部署，实际打开受影响的正式页面并核对新行为或标记。失败时保留现场，修正或回退问题改动，复测后再关闭。 |

**代码改动的基础命令**　按 [仓库环境要求](../AGENTS.md)安装依赖，使用项目指定的 Node.js 与 pnpm 版本。

```sh
pnpm lint
pnpm knip:strict
pnpm check
pnpm test
pnpm build
pnpm audit:links
pnpm audit:content
```

**专项命令**　`opening`、`typography`、`frontispiece`、`prints`、`immersion`、`flight`、`horizon`、`indexes`、`discovery`、`continuity`、`folds` 在构建后按名称运行。以 `flight` 为例，执行 `pnpm test:flight:browser`。其余入口如下。

| 简称 | 运行方式 |
| --- | --- |
| `cover` | `pnpm test:cover:browser`，另设环境变量 `COVER_BROWSER=firefox` 复测 Firefox，需要安装相应的 Playwright 浏览器。 |
| `reader` | `node tests/site/reader.browser.mjs`，读取生产构建 |
| 双侧栏 | `node tests/site/margins.browser.mjs`，另设 `MARGINS_BROWSER=firefox`。从键盘打开，验证目录、语言、折叠链接、断点、焦点、历史、收藏及无脚本阅读架。 |
| 时间线 | `node tests/site/writing-ridge.browser.mjs`，另设 `RIDGE_BROWSER=firefox`。跨年按月复算字数、篇数、峰点，核对近期与全年、键盘和触控、返回、照片失败、减弱动效与无脚本。 |
| 章节与首页 | `node tests/site/chapters.browser.mjs`，可加 `CHAPTERS_BROWSER=firefox`。核对项目链接、首尾目录、定位分界线、专注、相同片段的回望和后退。 |
| 打断与降级 | `node tests/site/interruptions.browser.mjs`，覆盖封面挂起与失败、连续前进后退中途切换减弱动效、滚动恢复与无脚本。 |
| `reading-tools` | `pnpm test:reading-tools:browser`，另用 `READING_TOOLS_BROWSER=firefox pnpm test:reading-tools:browser` 复查 Firefox。 |
| 快速后退 | `CONTINUITY_SLOW_BACK=1 pnpm test:continuity:browser`，Chromium 在从阅读架进入文章并立即后退时模拟 4 倍 CPU 降速。 |
| `search` | `SEARCH_TEST_DIST=1 SEARCH_TEST_ENGINE=chromium pnpm test:search:browser`，记录实际浏览器 |
| `motion` | 按[动效测试说明](../tests/motion/README.md)启动开发服务，运行 `pnpm test:motion:browser`。若只选部分用例须附筛选条件。 |
| `diagram` | 启动 `pnpm preview`，将 `DIAGRAM_TEST_ORIGIN` 设为实际预览地址，运行 `pnpm test:diagram:browser`。 |

纯文档更新核对链接、任务编号、状态和 `git diff --check`。涉及前端实现时遵守[设计实施规范](./FRONTEND-DESIGN-PROMPT.md)。每次只列实际执行过的检查。

<a id="history"></a>

## 执行记录

将新记录插入本节顶部。顶部和任务表反映现状，历史记录保留当时结论。

<a id="r02-author"></a>

### 2027-01-02　02.4-C　作者页与全站顶栏

进行中。起点 `47a5181`。按维护者要求把全站最上方导航与作者页一起改，仍是同一项和同一份 21 项队列。已核对本地、远端与上次发布结果。保留中文、英语、日语、法语及原文回退说明。作者信息与文章以仓库实际资料为准。

| 顺序 | 改前观察与决定 | 实现入口与验收 |
| --- | --- | --- |
| 01　刊头 | 首页用细线，About 和正文用圆形底色及图标，同一入口在两套排版间跳动。重排 RB、作者字标、站内章节、项目外链与工具，透明和纸面两种底色用同一套标记。 | `Header.astro`、`Navigator.tsx`、`header.css`。核对首屏和回滚、明暗、外链与不可用项目、活动指示线及 992 / 993。 |
| 02　导航操作 | 文章与语言弹层沿用通用小菜单，触控区域偏小。使弹层、手机字标与栏目共享排印细节，优先保证文章页顶部目录和返回路径。 | `DropdownNav`、`NavMenu`、`LanguageSwitcher`、搜索和主题。验证悬停、键盘、触屏、Esc、切页后位置、搜索与切换语言。 |
| 03　作者页 | 桌面先见 450 px 通用封面，作者名在侧栏与正文多次出现。改为署名、介绍、个人链接与有出处的摄影同屏，接着从真实写作进入站内。 | `about.astro`、本地图库、四套字典。保留归档、标签、阅读架、分类、最新文章、项目、复制链接、署名、AGPL-3.0 和源码。核对真实链接与无脚本路径。 |
| 04　验证 | 记录 1440 浅色和 390 深色的同位置截图。额外检查 320 法文和 993 英文的长文案。 | 新增作者页与导航专项，跑[共同验收](#check)及受影响的封面、文章、抽屉和搜索专项。核对正式站、CI、生产提交，最后回写总表与状态。 |

**改前复现**　打开 `/about/` 和 `/`，桌面悬停文章菜单，向下再向上滚动。窄屏从左栏进入关于，再进入一篇文章，核对顶部目录、语言入口及底部工具避让。

<a id="r02-margins"></a>

### 2027-01-01　02.4-B　作者目录与阅读抽屉

已完成。起点 `da5dc1f`，[先行计划 `7f2b8dc`](https://github.com/RockyBabcock/rocky-blog/commit/7f2b8dc2a3111c2414a6d44a6f95e0f93dff9b84)。核对远端、[基线 CI](https://github.com/RockyBabcock/rocky-blog/actions/runs/53074625635)、生产首页与文章页。四项均属于 02.4-B，沿用第二轮的 21 项队列，不另起轮次。保留宽版正文、五栏、侧栏入口、文章页目录与系列、语言、搜索、命令、项目、折角、本地记录和完整书架。

| 顺序 | 实际观察与设计 | 实现入口与验收 |
| --- | --- | --- |
| 01　作者与目录 | 1440 宽左栏的山峰头像只有 64 px，统计、目录和站点导航使用三套选中样式。把现有山峰头像裁成横幅，放大作者署名。用与尾目录相同的日照图记、编号和真实栏目数据对齐读者位置。 | `HomeInfo.astro`、`MobileDrawer.astro`、`drawer.css`。核对五栏跳转与焦点、统计、作者、项目和语言入口。 |
| 02　接着读 | 390 深色下，未读完的第一篇在收藏和清空按钮之后，进度条与周刊相似。打开先看到可续读的一篇，山景与进度相联。没有记录时给出选文入口。书架、历史、周刊、分类和年份用纸面细线分组。 | `HomeRightRail.astro`、`RightRailWidgets.tsx`。用空、半读、已读完、混合及多条记录检查链接、进度、删除单项、清空确认与折角入口。保持数据结构和本地边界。 |
| 03　收起与展开 | 页边的小号数字和展开后的标题缺乏对应标记。关闭按钮 40 px，移除键 32 px。折叠导航只压低高度，可能仍接受 Tab。 | `PageMargins.astro`、`page-margins.css` 和抽屉控制器。主操作至少 44 px，验证焦点循环与归还、互斥、背景隔离、滚动保持、滑动关闭、可取消手势和跳转。 |
| 04　回归与交接 | 保留同一数据下 1440 浅色、390 深色的左栏、右栏空状态与续读对照图。检查窄屏长标题和小高度屏幕。 | `tests/site` 增加双栏专项。执行[共同验收](#check)，另测 reader、frontispiece、prints、continuity、四语、关闭脚本和减弱动效。核对实现提交、CI、部署和正式站，写回组件说明与状态。 |

**改前复现**　首页滚至精选，依次开关左侧目录和右侧阅读架。新浏览器先观察空态，再用隔离测试环境写入四条模拟阅读和两条收藏，第一篇为《山谷里，留给没写文章的月份》，进度 42%。按 768、992、993、1280 宽跨越断点复测，文章页对照 `/post/empty-months/`。

**01　作者与目录**　用原有山峰照片做横幅，保留作者页和 GitHub 的独立链接。首页目录从五个实际标题和尾目录读取图记、数字与篇数。选中行保留铜色，同时有菱形和 `aria-current`。文章页沿用原来的目录与系列页签。首版截图发现署名被绝对定位的图片盖住，已把照片放在独立图层底部。

**02　接着读**　太阳从左至右沿弧线移动，20 个小间隔各代表 5%。读者可直接看文字进度。初访从精选开始，有未完且能定位的文章时优先续读，否则按最近记录重读或从头读。原有书架、折角、周刊进度、常用分类、年份和清空确认仍在。全局 SVG 填色曾遮住天际线，现限定插画本身不填色，路径独立上色。

**03　收起与展开**　菜单、关闭、收藏移除与历史删除都留出 44 px。展开子菜单后才允许 Tab 进入，Esc 先退出语言菜单。退回页边时预览保持收起，宽度跨过 992 / 993 时归还焦点到可见入口。320 法语环境中缺失的箭头字形换为细线绘制。读者历史与收藏仍只写入原有本地存储。

**04　同尺寸前后对照**　均来自 Chromium 的生产构建，右栏续读使用独立浏览器里的模拟记录。

| 视口与主题 | 左栏 · 作者与目录 | 右栏 · 初访 | 右栏 · 续读 |
| --- | --- | --- | --- |
| 1440 × 900 浅色 | [改前](./assets/showcase/round-02-drawer-1440-left-before.jpg) · [改后](./assets/showcase/round-02-drawer-1440-left-after.jpg) | [改前](./assets/showcase/round-02-drawer-1440-empty-before.jpg) · [改后](./assets/showcase/round-02-drawer-1440-empty-after.jpg) | [改前](./assets/showcase/round-02-drawer-1440-right-before.jpg) · [改后](./assets/showcase/round-02-drawer-1440-right-after.jpg) |
| 390 × 844 深色 | [改前](./assets/showcase/round-02-drawer-390-left-before.jpg) · [改后](./assets/showcase/round-02-drawer-390-left-after.jpg) | [改前](./assets/showcase/round-02-drawer-390-empty-before.jpg) · [改后](./assets/showcase/round-02-drawer-390-empty-after.jpg) | [改前](./assets/showcase/round-02-drawer-390-right-before.jpg) · [改后](./assets/showcase/round-02-drawer-390-right-after.jpg) |

**本地核验**　Chromium 与 Firefox 的双栏专项覆盖 320、390、768、993、1280 × 720、1440 和四语，另测 992 → 993、关闭脚本、减弱动效、文章目录和初访入口。模拟历史按 100%、42%、68%、100% 排序，首选 42%，删除后切至 68%，两篇未完记录都删除后回到最近的完整文章。Chromium 390 另测滑动途中系统取消，面板回位，随后点击有效。`reader`、`prints`、`continuity`、`folds`、`opening` 通过。`frontispiece` 并行运行时有一次 React #424，五组视口单独复跑全部通过，保留快速返回时的复查项。未验证实体 iOS Safari。

`pnpm lint` 有两条原有提示，`knip:strict` 通过，`check` 零错误、两条原有弃用提示。标准 `pnpm test` 在这里的 `tsx` 管道创建阶段遇到 `listen EPERM`，同一批文件通过 `node --import tsx --test` 执行，256 项通过。构建 265 页，`audit:links` 核对 44,165 条引用，缺失 0。`audit:content` 四语各 29 篇，另有 3 期周刊。首页、归档、About 与 `/post/empty-months/` 的四语静态输出均有新入口。

**2027-01-02　发布复核**　[实现 `6ae6f22`](https://github.com/RockyBabcock/rocky-blog/commit/6ae6f229c9d11d7b88e49aa52b8515b8edcf3886) 的 [CI 53124485986](https://github.com/RockyBabcock/rocky-blog/actions/runs/53124485986) 通过，含标准 `pnpm test`、构建及链接审计。[生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/TjrZZ5MhVepEog2BssazfFFJCXWt) 为 READY，提交一致，绑定 `imrocky.cv` 和 `www.imrocky.cv`。

正式站逐一核对中文、英文、日文、法文的[首页](https://imrocky.cv/)、[归档](https://imrocky.cv/archives/)、[文章](https://imrocky.cv/post/empty-months/)和 [About](https://imrocky.cv/about/)，16 页都包含新面板、对应语言的书架与折角链接、选文入口及 WorldSignal。Chromium 使用正式站返回的 HTML 和静态资源，在 390、1440 宽复测目录跳转、语言、焦点、清空与删除、续读和无脚本书架链接。两组均通过，未捕获脚本异常为 0。最终构建复跑 `frontispiece` 也通过，累计两次单独复跑均未再出现 #424。下一项为 [02.4-C About 信息层级](#r02-4)。

<a id="r02-ridge"></a>

### 2026-12-31　时间线精修与内容补编

已完成。起点 `9419d3c`，该版 CI 与生产部署均通过。依维护者本次指示，优先重开 02.4-A 的写作时间线。沿用原第二轮 21 项和 01–04 交付顺序，保留其他四栏、首尾目录、周刊与双侧抽屉。沿用[前两批补记约定](#archive-notes)，此次明确委托只覆盖下列三稿，常规写作分工不变。

| 顺序 | 观察与方案 | 验收 |
| --- | --- | --- |
| 01 年度摄影与版式 | 1440 宽的年标缩在左下，图和文章分离。`EditorialTimeline.astro` 用本地稿件封面、年标、署名组成卷页，右侧对齐曲线与可读目录。 | 核对摄影归属、年份锚点、标题、明暗与 320 至 1440 宽。照片不可用时年份与链接仍可用。 |
| 02 月份与阅读 | 390 宽的月份只有约 30 px，点击后难以看清选中了哪几篇。保留真实字数的统一尺度，补刻度、选月与文章互指、可触控的前后月和清除。 | 同月两篇、跨空月、键盘与触屏、返回、关闭脚本、减弱动效、四语。按年月重新求和，逐一比对图注和列表。 |
| 03 补稿 | `note/source-span.md` 读结构化输出里的引文，`note/second-one-thirty.md` 重放洛杉矶重复的一小时，`note/front-end/empty-months.md` 解释本页的曲线与零值。 | 发布日均为 2026-12-31。前两篇按 2024-08-06、2025-11-02 的事件日入历，核对原始资料、运行示例、查中文回退与 Pagefind，无虚构回忆。 |
| 04 文档与复核 | 记录 `writing-ridge.css`、图表数据与历史状态边界，补充归档日与发布日期的验收说明。 | 保留 1440 浅色、390 深色的近期与 2024 年 3 月对照。执行共同验收和时间线、阅读、索引专项，核对正式站、CI 和部署。 |

改前复现　从首页第 05 栏选择 2024，再点 03。初态图注为全年统计，近期列表只列七篇，月选后左边年标下仍显示全年总数。手机日期列和竖线占据约三分之一栏宽。对照 [D3 的山脊图示例](https://observablehq.com/@d3/ridgeline-plot)，保留单年一条数据线和共同基线，内侧刻线只表示纹理，严禁伪造其它序列。

**试排复核**　1440 宽的第一版被全局 `figure` 的 `fit-content` 收窄，绝对定位的年标逐字换行。390 宽的峰值也在千位分隔符处折行。给照片单独设定栏宽，数值保持单行，最窄屏把年标和标题上下排。专项测试在同一帧读取摄影、年标和标题边界，另测峰值文字的行高。

**01　年度摄影**　[计划先行](https://github.com/RockyBabcock/rocky-blog/commit/8a1ca77e3b8fd0f8995c3e974a04a2b99901afe1)。保留纸色、松绿与铜色。照片取自现有图库并链接原始署名。1440 宽的摄影占左侧约 408 px，截图时能同时看到年标、字数和七篇近期稿。390 宽把照片移到上面。初稿中「明年还能打开吗？」只剩「吗？」在下一行。采用 `ArticleTitleText` 和均衡换行，标题改为在逗号处换行，正文标题原样保留。

| 对照 | 1440 × 900 浅色 | 390 × 844 深色 |
| --- | --- | --- |
| 近期 | [改前](./assets/showcase/round-02-ridge-1440-recent-before.jpg) · [改后](./assets/showcase/round-02-ridge-1440-recent-after.jpg) | [改前](./assets/showcase/round-02-ridge-390-recent-before.jpg) · [改后](./assets/showcase/round-02-ridge-390-recent-after.jpg) |
| 2024 年 3 月 | [改前](./assets/showcase/round-02-ridge-1440-march-before.jpg) · [改后](./assets/showcase/round-02-ridge-1440-march-after.jpg) | [改前](./assets/showcase/round-02-ridge-390-march-before.jpg) · [改后](./assets/showcase/round-02-ridge-390-march-after.jpg) |

**02　月份与选文**　右侧先读山形，再读下面的日期和标题。全站 36 个月共用一个纵轴，2026 年 7 月的 6,023 字落在最高处。选择 2024 年 3 月后只列两篇，共 2,038 字。悬停和键盘预览只联动标记与读数，点击才改变筛选。再次点同月或按 Esc 返回全年。日期之间保留没有文章的月份，前后月按钮跳过它们。窄屏十二格不足 44 px 宽，另提供 44 × 44 的前后月按钮。脚本关闭时保留照片、近期文章和归档链接。慢图保留原照片和对应署名，新图解码后一起换。失败时保留文字链接，撤下失效照片和署名。

**03　补稿与复现**　[引文核对](../src/content/blog/note/source-span.md)给同一段话换两个问题，手写测试样例，不把它当作在线模型测试。[凌晨一点半](../src/content/blog/note/second-one-thirty.md)用四条模拟借阅记录区分钟面和时刻，再用同一时间归还的第五条验分页。[空月份](../src/content/blog/note/front-end/empty-months.md)给出可独立打开的 SVG。直接从成稿提取并执行两段 Python，核对错误行号、旧版本和回拨前后差值。SQLite 用 C 作游标返回 E、D。解析 SVG 得到三个圆心 (50,10)、(150,90)、(250,50)。三篇通过 Markdown 检查，浏览器搜索 Structured、ZoneInfo 和 SVG 均能找到对应稿件。

| 归档年 | 总篇数 | 中文界面估算字数 | 这次归入的月份 |
| --- | ---: | ---: | --- |
| 2024 | 10 | 8,635 | 08 引文核对 |
| 2025 | 12 | 11,288 | 11 凌晨一点半 |
| 2026 | 10 | 16,634 | 12 空月份 |

**04　内容与维护**　归档共 32 篇，含周刊。精选和分页在四种界面下各 29 篇，无重复。构建与 Pagefind 由 249 页增至 265 页，逐路径相减为三篇正文和「工程实践」标签页各四种界面。英文、日文、法文界面回退中文原文，未生成译稿。四语首页、归档和三篇文章合计 20 个页面检查归档日期、每个入口的唯一性和 `datePublished`。`pnpm audit:links` 检查 43,635 处内部引用，缺失 0。同步[首页组件](./overview/05-ui-components.md)、[返回状态](./overview/06-state-management.md)和[上传清单](./muse/UPLOAD-CHECKLIST.md)。

**本地验收**　`pnpm lint` 仅两条原有提示，`pnpm knip:strict` 通过，`pnpm check` 报 446 个文件、零错误和警告、两条既有提示。标准 `pnpm test` 在本地遇到 `tsx` 监听管道的 `EPERM`，用 `node --import tsx --test` 执行相同测试文件，256 项全过，另跑 `pnpm test:motion`。`pnpm build`、链接与内容审计、站内发现、索引和五档阅读测试通过。阅读测试将两个首页换图按钮定位限定在 `.plate-dial`，避免与时间线共用的箭头混淆。

**交互核验**　Chromium 和 Firefox 各测 320 法文、390 中文深色、768 日文、993 英文深色、1280 × 720 和 1440 中文。六档逐月从文章重新算篇数、字数和高度，检查跳空月、选中提示、方向键、首尾、Esc 和布局。390、1440 从 3 月第二篇返回仍是原月和原稿。1280 挂起前一张照片，再切下一篇，迟到的错误不撤下新照片。当前照片请求失败时链接仍可用。另验无脚本入口。Firefox 远距离滚动后用视口坐标相减可能得到 43.99997 px，改读控件实际计算尺寸，保留 44 px 下限。均为浏览器模拟，未覆盖真机 iOS Safari。

**发布核验**　[实现 `a0ef25e`](https://github.com/RockyBabcock/rocky-blog/commit/a0ef25e156b8f40026d4211ba1b371c0dc556647) 的 [CI 53073937473](https://github.com/RockyBabcock/rocky-blog/actions/runs/53073937473) 通过，含标准 `pnpm test`、构建和链接审计。[生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/7Vg1fBrJEdBPiu26D6ycwU1vfEsC) 为 READY，提交一致，已绑定 `imrocky.cv` 和 `www.imrocky.cv`。正式域名四种界面共 20 页通过检查。另以正式域名的页面和资源在 Chromium 复查 1440、390 宽的[时间线](https://imrocky.cv/#home-timeline-heading)，选择三月、跳到五月、退回三月、从第二篇往返及无脚本入口均通过。下一项仍为 [02.4-B 左右抽屉](#r02-4)。

**正式文章**　[每个字都引对了，AI 怎么还是把意思说反了？](https://imrocky.cv/post/source-span/) · [洛杉矶的凌晨一点半，来了两次](https://imrocky.cv/post/second-one-thirty/) · [山谷里，留给没写文章的月份](https://imrocky.cv/post/empty-months/)。

<a id="r02-contents"></a>

### 2026-12-30　从首页到章节，再回到目录

已完成。起点 `b772ddc`，按维护者要求将四项工作合并到第二轮现有队列。沿用纸色、铜色、摄影、日照刻度、双侧栏和四语，不改文章、周刊内容与阅读记录格式。

| 顺序 | 改前与决策 | 改动范围与验收 |
| --- | --- | --- |
| 01　WorldSignal | `config/site.yaml` 仍为 `null`，导航不可用，命令面板会跳过。维护者确认 [项目地址](https://worldsignal.report/)，首页请求返回 200。 | 先更新产品范围，再修改唯一配置与对应断言。查四语页眉、抽屉、命令面板，保留 Homepage 和外链校验。 |
| 02　[02.3-B](#r02-3) | `/post/validation-leakage/` 第二章距视口顶部 116 px，手机标题栏读作第二章，按 Shift+F 却变成第一章。正文直达后焦点在 body，回望默认停在第一章。 | 统一 `useTocController`、专注栏、宽屏页边和文末山脊的定位基准。回望允许独立预览。直达、目录键盘与触控、切换模式、回望和后退逐一量标题、焦点和位置，保留无标题随笔。 |
| 03　[02.3-C](#r02-3) | 上次只手动测了一次慢图和失败。快速往返、改变动效偏好后仍需能回到原入口。 | 在 `tests/site` 固化分类第三篇的慢图与失败，连续后退前进三次，中途切换减弱动效，查残留标记、滚动、弹层与错误。无脚本验证原生链接。 |
| 04　[02.4-A](#r02-4) | 卷首语与两篇文章横跨整页，视线要跨过很长的空隙。到时间线底部后，窄屏读者要打开抽屉才能找回上面的各栏。 | 调整 `EditorsNote.astro` 和首页排版，正反两篇形成对照。用现有栏目与真实数据在页尾编排可键盘直达的目录。复查精选、最新、周刊选期与章节、主题翻图、月份和字数，沿用首尾同一组锚点。 |

**验收**　留存 390 深色和 1440 浅色改前图，再对比同尺寸改后图。按[共同验收](#check)查六档宽度、四语、明暗、键盘、触屏模拟、减弱动效和关闭脚本。执行基础命令与受影响的浏览器专项，按实测更新计划、核验发布后逐项勾选。

**开发复核**　第二章距顶部 116 px 时，桌面与手机目录使用 120 px，专注栏使用 112 px，宽屏下一章使用 128 px。统一到续读已有的 112 px，直达标题仍保留 96 px 顶部间距。文末山脊随章切换，读者选过预览后保留选择，用另一枚刻度标出阅读位置。额外复测从同一个章节链接直达、下滑后又回望该章节、再后退的场景。

**首页复核**　第一版把同一座山和落日连续印在尾目录和页脚，390 与 1440 宽均能看到重复构图。保留原页脚，目录改用栏目题签现有日出至月夜的五枚图标，键盘或悬停对应当前行。菜单沿用原文案与链接，关闭脚本也可跳转。

**打断复核**　分类页第三篇在封面请求挂起或失败时都能返回。连续三次前进后退时，系统改用减弱动效，`motion-off` 生效且保留站内偏好 `lively`。执行时捕获到 React 424。将 `src/lib/markdown/client-content.ts` 的快速切页保护纳入检查，追踪离开前后各组件的首次挂载和卸载，保留未捕获异常断言。另一次《迁移实录》测试在回望后退时偏离原位，需分开量取选章、按下链接、后退三个时点，保留原有小于 4 px 的误差检查。

**降级与降速**　分开记录每个页面的错误。Chromium 在无脚本分类页点击原生链接到文章时报告 `ViewTransition opt-in disabled`，单独打开首页依然能复现前一页的报错。将跨文档动效限定为浏览器支持脚本且用户未选择减弱动效时启用。普通锚点不受影响。另以四倍 CPU 降速在手机阅读架进文章后立即后退，导读等组件在 533–562 ms 时仍未完成首次渲染。将空闲保护扩展至往返两端，历史切页的兜底上限从 350 ms 调至 1 秒，下载仍然并行。空闲就绪立即放行，普通点击不增加等待。保留原断言复测。

**交付与对照**　[计划提交](https://github.com/RockyBabcock/rocky-blog/commit/7493dc423f64641ada5ec890d6898d25a15fc21b)先于实现。保留精选、最新文章、周刊、主题、时间线及双侧栏。以下图片均为 Chromium 模拟视口。页尾一组以时间线末尾为参照，改后向下滚动到新目录。

| 位置 | 390 × 844 深色 | 1440 × 900 浅色 | 验收观察 |
| --- | --- | --- | --- |
| 卷首语 | [改前](./assets/showcase/round-02-contents-390-note-before.jpg) · [改后](./assets/showcase/round-02-contents-390-note-after.jpg) | [改前](./assets/showcase/round-02-contents-1440-note-before.jpg) · [改后](./assets/showcase/round-02-contents-1440-note-after.jpg) | 随笔和 Markdown 技术文各有照片、阅读时间与直达入口，窄屏依次接在导语下 |
| 文末回望 | [改前](./assets/showcase/round-02-contents-390-horizon-before.jpg) · [改后](./assets/showcase/round-02-contents-390-horizon-after.jpg) | [改前](./assets/showcase/round-02-contents-1440-horizon-before.jpg) · [改后](./assets/showcase/round-02-contents-1440-horizon-after.jpg) | 自动跟读和手动选章分开，直接打开第二章后可以回望同一章，再后退到刚才的预览 |
| 时间线末尾 | [改前](./assets/showcase/round-02-contents-390-end-before.jpg) · [改后](./assets/showcase/round-02-contents-390-end-after.jpg) | [改前](./assets/showcase/round-02-contents-1440-end-before.jpg) · [改后](./assets/showcase/round-02-contents-1440-end-after.jpg) | 五个栏目复用首页锚点和图标。构建时读出 2 篇精选、24 篇普通文章、3 期周刊、45 个标签，归档共 29 篇、33,860 字。标签与文章有重叠，不相加 |

**回望复查**　《迁移实录》用右箭头选章后立即点击，曾在点击前发生 473 px 位移。将横移动画放在题名与摘录上，链接与焦点框原地不动。分别在按下前、点击时、后退后量到 254、254、253.81 px。页面上方图文重新排版令文档坐标改变约 53 px，仍按预览在视口中的位置还原。原有回望套件还检查短随笔段落、三组周刊触屏拖动、相邻文章与无脚本尾注。

**已有验证**　Chromium 和 Firefox 各测 320、390、768、993、1280、1440 px，包括法语、日语、英语回退与中文短屏。项目入口、命令检索、栏目锚点、键盘高亮、116 与 105 px 的分界、章节直达、进入和退出专注、后退焦点都通过。`flight` 11 条往返、`frontispiece`、`prints`、`reader`、`reading-tools`、`horizon` 和四倍 CPU 降速的 `continuity` 通过，跨宽度续读的实测误差约 0.25 px。`reader` 覆盖主题翻面、月份与归档入口，`prints` 覆盖周刊选期、取消与历史返回。实体 iOS Safari 未测。

**候选构建**　`interruptions` 在慢图、坏图、三次连续往返、实时切换减弱动效与无脚本两条原生路径上均通过。保留原位误差 ≤ 3 px、焦点、滚轮、无弹层、无残留标记和零未捕获异常断言。四语共生成 249 页，Pagefind 收录 249 页。`pnpm audit:links` 核对 39,678 个站内引用，缺失 0。`pnpm audit:content` 四种语言各找到 26 篇不重复的精选与分页文章。

`pnpm lint` 仅留 `date.ts` 和 `fullscreen.spec.ts` 两条既有提示，`pnpm knip:strict` 和 `pnpm test:motion` 通过。`pnpm check` 的 444 个文件无错误、无警告，留两条提示。本机 `pnpm test` 受 `tsx` 的 IPC 权限限制，以 `node --import tsx --test` 执行同组 256 项全部通过。标准命令的复查结果见下。

**发布核验 · 2026-12-31 复查**　[实现 `7c0371d`](https://github.com/RockyBabcock/rocky-blog/commit/7c0371d835de0754594edccd3f622069824b9fc6) 的 [CI 52917804787](https://github.com/RockyBabcock/rocky-blog/actions/runs/52917804787) 通过，含标准 `pnpm test`、生产构建与链接检查。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/93KXgZsuPb3RL6ji6Cex8CKkm1Gy) 状态为 `READY`，提交与 `imrocky.cv` 生产别名核对一致。

- 四语首页、分类、《迁移实录》和《把标签打乱，神经网络怎么还能考到 89 分？》共 16 个正式页面均有 WorldSignal 正确外链。核对五栏锚点和回望脚本。以正式站的 158 项资源在 Chromium 重放 390 与 1440 px 的项目入口、首尾导览、章节、专注与回望，未捕获页面错误。
- 桌面点击命令面板结果，拦截外部请求并断言实际导航地址。另对 [WorldSignal](https://worldsignal.report/) 直接发出 GET 请求，返回 200。2048 px 宽屏重放封面 01 → 02 → 03 → 01，沙丘、星空、山峰均解码为 2048 px，图片、全幅链接和署名一致。
- `pnpm test:motion:browser` 选跑系统减弱动效、站内偏好、封面加载与视口变化。首次 14 项通过，桌面项目跳过仅限手机的动态视口测试，另有 1 项桌面设置重载后进文章时达到 45 秒上限。单独复跑时曾在测试准备阶段遇到`spoiler-span` 组件注册超时。预热后，同一用例在默认总时限下两次超时，分别停在文章地址和站内跳转标记检查处。开发服务器有图片请求耗时超过 18 秒。关闭开发工具栏并预热后，单次命令用 `--project=desktop --grep "site motion setting survives" --timeout=120000 --workers=1`，同一用例 59.7 秒通过。仓库的默认时限与断言未改。另在本地生产构建用 390、1440 px 独立验证「减弱 → 刷新 → 站内进入文章 → 灵动」，两种宽度均保留设置，切回后生效，未捕获页面错误。尚不能确认这台环境能在默认时限内稳定完成开发态测试。

**交接**　从 [02.4-B](#r02-4) 双侧抽屉开始，检查从新目录定位到栏目，再打开左右抽屉、按 Esc、回到原来位置的操作。后续沿用同一张任务表，按 01–04 合并执行并逐项核验。

<a id="r02-flight"></a>

### 2026-12-30　02.3-A · 从选文到封面，再回到原图

已完成。起点 `de3db74`。在 Chromium 的 `ViewTransition.ready` 暂停原生动画，按毫秒定位截图，另让完整动画自然播放。已采集首页第二篇、分类第三篇、Astro × Markdown 双标签和归档月历的往返画面。

- **改前观察**　1440 × 900 从首页第二篇《一篇 Markdown 在构建时经过了什么》进入，265 ms 时照片还悬在正文工具上，下面已露出导读。返回同一时刻山峰有两道轮廓，右边只剩焦点框。390 × 844 从双标签点同一篇，265 ms 时小图放大，边缘横切工具栏。精选题签缺少落点编号，手机返回签高 36 px。
- **决定**　保留现有本地照片、选图状态、纸色、铜色、双侧栏与四语。让照片只在取景相近时交接，优先用清晰图像。将进入与返回分开安排，照片先到，标题、出处和正文分次出现。避免标题变形或出现两次，手机返回签与桌面都至少 44 px 高，精选带出实际篇序。仅完整动效使用分段转场，普通链接、直达、锚点和减弱动效沿用现有路径。
- **范围**　`src/lib/morph-transitions.ts`、`src/lib/reading-origin.ts`、`src/styles/global/motion.css`、`src/styles/components/cover.css` 与 `tests/site/flight.browser.mjs`。按复现结果调整，优先复用浏览器快照，不新增图片请求、依赖或历史字段。
- **验收**　四个入口往返确认真实选图、标题、返回签、焦点和滚动误差，首页必须选第二篇。保留桌面和手机的同毫秒对照及落定画面。按[共同验收](#check)测六档宽度、明暗、四语、键盘、触屏模拟和动效偏好，运行 `flight`、`horizon`、`frontispiece` 与相关 `motion` 检查。查实提交、CI、部署和线上资源后交接 [02.3-B](#r02-3)。

**同篇多入口复现**　首页保持默认第一篇，在卷首语点第二张照片，再从文章返回。同一篇也出现在精选第二位。1440 宽回程选中的精选大图顶端为 −377 px，只有 27 px 在视口内，实际来源是顶端 405 px 的卷首语小图。390 宽回程未找到可见目标。额外检查 `FeaturedShowcase.astro`，让它与照片、焦点共用当前条目原链接的次序。防止返回卷首语时改选精选。

**逐帧复查**　第一版将两页完全分开淡出淡入，在 265 ms 留下一片空纸，侧栏单独浮在相纸下。改为让正文随照片下缘入场，稍后显示侧栏，缩短前后页交接。检查同一位置和反方向的中间帧，避免用整页空场消除重影。

**卷首语测量**　找回正确的小图后，390 宽试验在图片宽度断言上相差 1.54 px。卷首语有 4° 的印相纸倾角，键盘聚焦会将它转正并放大到 1.07 倍。回程在 `EditorsNote.astro` 里让该图的焦点样式直接落定，避免与照片归位时的缩放叠加。测量照片原始排版宽度与链接位置，另核对实际所属入口、结束焦点和滚动坐标。

**实现**　使用现有快照，不另外下载大图。小于 240 px 的缩略图在放大初期就交给封面，返回时保留清晰的大图到最后一段。较大的相纸在两幅图接近封面取景时交接。正文快照跟着照片的下边缘展开，标题用封面自己的换行，分类、日期、影集、返回签和署名依次落定。回程将落点标题及其焦点框一起显示。保留普通链接和三档动效偏好。[动效说明](./overview/08-animation-system.md)和[历史定位](./overview/06-state-management.md)已同步。

**同帧对照**　同一篇[Markdown 构建笔记](https://imrocky.cv/post/markdown-pipeline/)，在 Chromium 的 `ViewTransition.ready` 暂停原生动画并设置 `currentTime`。落定截图在恢复播放并结束后采集。毫秒数是动画内的位置，不代表网络耗时。

| 入口与时刻 | 改前 | 改后 | 观察 |
| --- | --- | --- | --- |
| 首页精选 02 · 1440 × 900 浅色 · 进入 380 ms | [改前](./assets/showcase/round-02-flight-desktop-title-before.jpg) | [改后](./assets/showcase/round-02-flight-desktop-title-after.jpg) | 标题按扉页宽度出现，正文工具位于照片下方 |
| 同上 · 进入完成 | [改前](./assets/showcase/round-02-flight-desktop-settled-before.jpg) | [改后](./assets/showcase/round-02-flight-desktop-settled-after.jpg) | 返回签显示实际选中的 `02 / 02` |
| 同上 · 返回 265 ms | [改前](./assets/showcase/round-02-flight-desktop-return-before.jpg) | [改后](./assets/showcase/round-02-flight-desktop-return-after.jpg) | 山峰轮廓清楚，右栏不再提前出现空焦点框 |
| 双标签 · 390 × 844 深色 · 进入 265 ms | [改前](./assets/showcase/round-02-flight-mobile-print-before.jpg) | [改后](./assets/showcase/round-02-flight-mobile-print-after.jpg) | 照片下沿不再横穿工具栏 |
| 同上 · 进入 380 ms | [改前](./assets/showcase/round-02-flight-mobile-title-before.jpg) | [改后](./assets/showcase/round-02-flight-mobile-title-after.jpg) | 两行中文标题在最终位置显现 |
| 同上 · 进入完成 | [改前](./assets/showcase/round-02-flight-mobile-settled-before.jpg) | [改后](./assets/showcase/round-02-flight-mobile-settled-after.jpg) | 保留标签组合与署名，返回签点击区增至 44 px |

**本地核验**　`pnpm lint` 保留两条既有提示，`pnpm knip:strict` 通过，`pnpm check` 检查 441 个文件，0 错误、2 提示。`pnpm test:motion` 通过。`pnpm test` 在本地因 `tsx` 建立 IPC 管道受到 `EPERM` 限制。用 `node --import tsx --test` 直接运行同组 256 项，全部通过。`pnpm build` 与 Pagefind 均为 249 页。`pnpm audit:links` 检查 39,678 个引用，缺失 0。`pnpm audit:content` 四语各有 26 篇精选与分页文章。

**浏览器核验**　生产构建在 Chromium 运行 `flight`、`horizon`、`frontispiece` 与 `CONTINUITY_SLOW_BACK=1 pnpm test:continuity:browser` 均通过。`flight` 检查 11 组往返，覆盖 320、390、768、993、1280 × 720、1440，四语、明暗、键盘、触控模拟、三档动效与关闭脚本。对照源图及回程快照，检查所属入口、宽度、落点和滚动误差（位置不超过 3 px），额外复查分类与卷首语前进再后退。并行跑检查时，`flight` 和 `frontispiece` 都遇到过换页尚未完成、5 秒内找不到目标控件的情况。`flight` 现先单独核对目标 URL，再保留原可见性断言。`frontispiece` 独立重跑原脚本，五档宽度及无脚本场景通过。

开发服务用 `pnpm test:motion:browser --grep "cover geometry stays stable|cover responds to a real window|banner animation respects|system reduce applies on first load|site motion setting survives|subtle motion preserves|runtime system changes" --workers=1`。15 项通过，桌面项目按条件跳过 1 项移动端视口测试。另用 Firefox 在 390 和 1440 两档分别从精选第二篇与卷首语第二张照片进入同一篇文章。四次回程均恢复原图、精选篇序与键盘焦点，滚动误差为 0 px。未跑全量动效套件，未测试真实手机和 Safari。

**快速返回**　在 Chromium 重放正式站资源，打开分类第三篇后立即后退，首次检查未找到回程照片。复查时，入场动画结束后封面仍在加载，`naturalWidth` 为 0，解码后为 1440。此时再后退、前进、点返回签，照片均能配对。保留未就绪时跳过照片动画的处理，避免让读者等图。用本地生产构建分别挂起该封面请求并按浏览器后退、让请求失败并点返回签。两次都回到原链接，焦点正确，滚动位置均从 287 px 回到 287 px，无残留转场标记或未捕获异常。连续打断留给 02.3-C。

**发布核验**　[实现 `1ae0991`](https://github.com/RockyBabcock/rocky-blog/commit/1ae0991c2a6bb0d2447e95734dadecdaec9c5b44) 的 [CI 52878774249](https://github.com/RockyBabcock/rocky-blog/actions/runs/52878774249) 通过，含标准 `pnpm test`。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/Dy43VfYBtvz6yYbMJbXz2vrFDThH) 与提交一致，状态为 `READY`。核对正式站中、英、日、法四语首页、分类、标签、归档和 Markdown 构建笔记共 20 页。确认共用脚本与两份样式表包含新转场。Chromium 重放正式站的页面、脚本、字体和图片。封面就绪后，首页精选第二篇、卷首语第二张、分类第三篇、Astro × Markdown 双标签和归档月历五组往返通过，检查原图、返回签、焦点与位置，无未捕获异常。

**交接**　[02.3-B 校准章节定位](#r02-3) 从长文中段直达开始，对照桌面目录、手机标题栏、专注模式和文末山脊。记录标题与固定栏间距，并复查回望后退的焦点与位置。

<a id="r02-tools"></a>

### 2026-12-29　02.2-C · 阅读工具与章节预览

已完成。起点 `703340e`，承接上批交接。用[手写数字实验](https://imrocky.cv/post/validation-leakage/)滚到第二节标题顶端距视口 102 px 处，按 Shift + F。320 × 568 下章名「五组对照，四列分数」只能看见「五…」，390 × 844 也看不到后半截。展开目录，只能看标题，键盘逐行移动需要多次 Tab，退出专注时焦点可能落回页面。已留同尺寸本地对照。另查续读按钮撤下时的正文坐标、分享菜单触控高度和多层工具同时打开时的退出顺序。

- 改动限于 `FocusBar`、专注样式、与实测问题相关的按钮、阅读定位和浏览器回归。复用本站山脊线、纸色与铜色、`readingStops` 和 `stopPreview`。窄屏把章名和操作分开，保留进度、翻节、折角、设置与退出。宽屏用目录和原文并排。短随笔沿用公开段落，无可用目录不占空栏。没有可读片段就不摘录，不读取加密正文。
- 预览时页面与真实阅读进度不变。按方向键、Home 和 End 可定位，确认才跳转。Esc 逐层关闭，焦点回到入口，切换专注前后的阅读位置不漂移。检查导读、继续阅读、分享、折角、长代码与插图放大，保持四语、双主题和减弱动效。
- 按[共同验收](#check)复测六档宽度、44 px 点击区、桌面和手机模拟对照。运行 `opening`、`typography`、`reader`、`immersion`、`folds`、`horizon` 及新场景。核实 CI、生产部署和线上资源后关闭。下一项 02.3-A。

**复现补记**　320 法文、390 中文和 1440 中文，以手写数字第二节为样本，开启续读能回到距顶部 101 px 的原节。此时进入专注并展开目录，按 ↓ 后标题跑到约 61 px，连按两次 Esc 没有可见的焦点目标。普通分享菜单首项高度分别为 29、29、28 px。将上述场景加入回归。保留现有续读算法。

**设置复查**　首版 320 × 568 法文设置面板宽度只有 240 px，数值加号超出可见范围。768 × 370 横屏时关闭键上沿 33 px，落入 59 px 的专注栏。第二节顶端距视口 105 px，字号从 16 改到 20 后，320、390、768 视口分别跑到 395、274、308 px。纳入阅读设置面板、折角按钮与阅读位置处理，复用专注模式已有的块内比例定位，不改初始加载、存储格式和历史记录算法。

**快速返回补记**　并行回归时在阅读架刚进文章立即后退，出现 React 424，单独运行 `continuity` 通过。用相同的 4 倍 CPU 降速脚本重建 `703340e` 和候选版，两者都能复现。追踪到分享、收藏、导读等工具刚请求挂载就被卸载。把这条路径补进本项，检查 `client-content.ts` 的文章挂载与后退时序，不改转场设计。保留错误捕获和原有快速后退条件，取消导航仍须能操作。

**实现与取舍**　专注栏保留翻节、进度、剩余时间、折角、设置和退出。窄屏把章名和操作分成两行，正文下移避开工具。桌面目录左边排章节，右边显示原文，窄屏或触控设备把摘录排在章名下。山脊上的太阳随预览章节移动，进度线只跟随实际阅读位置。方向键、Home 和 End 可以先浏览，按 Enter 或点击才跳转。Esc 逐层关闭并恢复焦点。无小标题的随笔仍沿用公开段落，整篇加密时不提供目录、翻节和折角。

| 手写数字实验第二节 · 中文 | 改前 | 改后 | 观察 |
| --- | --- | --- | --- |
| 320 × 568 浅色 | [专注栏](./assets/showcase/round-02-tools-before-320-focus.jpg) | [专注栏](./assets/showcase/round-02-tools-after-320-focus.jpg) | 从「五…」到完整的「五组对照，四列分数」，表格在栏内横向滚动 |
| 390 × 844 深色 | [目录](./assets/showcase/round-02-tools-before-390-toc.jpg) | [目录](./assets/showcase/round-02-tools-after-390-toc.jpg) | 点击跳转前可以读到各节开头 |
| 1440 × 900 浅色 | [目录](./assets/showcase/round-02-tools-before-1440-toc.jpg) | [目录](./assets/showcase/round-02-tools-after-1440-toc.jpg) | 并排比较章名和原文，当前章与待选章分别标记 |

**位置和触控**　`reading-position.ts` 在切换专注和调整排版时，以视口 112 px 处为参照。标题保留首行位置，普通段落保留块内比例，段前空白保留原距离。复测字号 16 → 20 px 后退出专注，两种浏览器七组样本的章节标题距原来 105 px 的位置都不到 1 px。分享菜单、折角和设置关闭按钮点击区至少 44 px，法文设置可换行，横屏关闭键位于专注栏下方。

**后退处理**　仅在文章工具刚开始挂载、浏览器还未空闲时，让历史前进后退的加载与挂载并行。额外等待从导航开始计时，上限 350 ms。正常链接沿用原流程。两次并行降速复查均未捕获页面错误，保留 `continuity` 和单元测试的报错断言。

**本地核验**　`pnpm lint` 留两条既有提示，`pnpm knip:strict` 通过，`pnpm check` 的 441 个文件无错误，留两条提示。`pnpm test` 在本机受 `tsx` 建立 IPC 管道的 `EPERM` 限制，以 `node --import tsx --test` 运行同组 256 项全部通过。`pnpm build` 和 Pagefind 均为 249 页，`pnpm audit:links` 检查 39,678 个引用，无缺失，`pnpm audit:content` 四语各命中 26 篇首页与分页文章。

**浏览器核验**　按[专项命令](#check)运行 `opening`、`typography`、`reader`、`immersion`、`folds`、`horizon`、`flight`、`continuity` 及其降速变体。`reading-tools` 在 Chromium 与 Firefox 覆盖 320、390、768 × 370、993、1280 × 720、1440 和 1800，含四语、明暗、触控模拟、键盘、减弱动效和插图放大返回。整篇加密只在局部加密示例上模拟锁定标记，未解锁或新增私密文章。未验实体手机和 Safari。

**发布核验**　[实现 `0b16a8b`](https://github.com/RockyBabcock/rocky-blog/commit/0b16a8b269de9db051cb272692185940b0194052) 的 [CI 52646155581](https://github.com/RockyBabcock/rocky-blog/actions/runs/52646155581) 通过，含标准 `pnpm test`。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/8mZQFaayRPEK76JcNcN98zjy69c7) 与提交一致，状态为 `READY`。正式站复查[手写数字实验](https://imrocky.cv/post/validation-leakage/)、[铜色句点](https://imrocky.cv/post/the-copper-period/)、[短随笔](https://imrocky.cv/post/rainy-afternoon/)和[局部加密示例](https://imrocky.cv/post/partial-encryption/)的四语路由，共 16 页，核实四个阅读脚本和六份样式。用正式站返回的 HTML、脚本、字体和样式在 Chromium 与 Firefox 中复测 390、1440 两档，检查分享、目录预览、折角、设置和改字号后的返回位置。两档复测均通过。

**保留观察**　Firefox 首次重放正式站资源时，390 宽从目录直接点折角，5 秒内没有看到弹窗。保留原来的可见性断言和超时时间。增加事件记录后两次 390 与一次 1440 通过，原脚本重跑两档也通过，本地 390 连续 50 次开合均成功。原因未确定。后续如再出现，同时记录触控事件、折角入口启用状态和对话框的打开与关闭时间。

**交接**　下一项 [02.3-A 连接选文与文章](#r02-3)。复查从首页精选、分类、双标签和月份归档进入及返回的中间帧，保留快速后退的降速回归。

<a id="archive-notes-02"></a>

### 2026-12-28　内容补编 02 · 六篇新稿

已完成。起点 `c55c0a0`，23 篇。维护者接续上批补稿，按刚讨论的六个方向执行。沿用[首批补记方法](#archive-notes)。本次委托只涉及这批稿件及其归档和验收，常规内容生产分工不变，阅读工具 02.2-C 仍排在后面。

| 归档 | 主稿相对 `src/content/blog/` | 问题与取材 |
| --- | --- | --- |
| 2024-03-13 | `note/how-long-is-on-chain.md` | Web3 · 从以太坊 Dencun 升级和 blob 说明数据可用与长期保存 |
| 2024-12-19 | `note/agent-stop-rules.md` | AI Agent · 从 Anthropic 的工程文章出发，验证何时结束一次查稿 |
| 2025-06-25 | `life/the-blank-editor.md` | 个人成长 · 对照数学课堂研究，用独立完成的新题检验理解 |
| 2025-10-15 | `note/idempotent-submissions.md` | 分布式系统 · 用 IETF 第 07 版草案和 SQLite 模拟投稿响应丢失 |
| 2026-12-28 | `note/validation-leakage.md` | 深度学习 · 用本地手写数字与小型神经网络检验数据泄漏 |
| 2026-12-28 | `life/the-copper-period.md` | 设计随笔 · 以本站真实封面和两组改版截图解释视觉取舍 |

**执行前约定**　只用已有笔记、随笔分类及本地图库。前四篇在 `src/content/archive-dates.json` 登记所述事件日。六篇皆为当日中文新稿，不假称旧稿或译作。采用原始资料、实际仓库记录和可重复的实验，区分模拟与真实服务。发布前从稿件抽取代码重跑，验证失败路径与数据边界。检查日期、链接、渲染、站内搜索、归档、分页、桌面和窄屏。复用共同验收、第一批检查与上线复查。

**实作与复查**　六篇中文新稿，归档增至 29 篇，按年依次为 9、11、9 篇，含三篇周刊。新增四个补记日期，文章、结构化数据和搜索保持 2026-12-28。英、日、法界面沿用中文原稿回退。六张封面来自本地图库。设计随笔的两张插图直接复用 `38d528f` 的桌面截图，在 `public/img/posts/the-copper-period/` 提供与原文件相同的内容。手机对照指向原提交。

| 2024 年归档 | 之前 · 7 篇 | 之后 · 9 篇 |
| --- | --- | --- |
| 桌面浅色 1440 × 900 | [之前](./assets/showcase/round-02-archive-after-1440.jpg) | [之后](./assets/showcase/round-02-notes-after-1440.jpg) |
| 手机深色模拟 390 × 844 | [之前](./assets/showcase/round-02-archive-after-390.jpg) | [之后](./assets/showcase/round-02-notes-after-390.jpg) |

- 从三个 Markdown 代码块直接提取 Python 重跑。手写数字实验用五个种子，每次两次训练、两份各 600 张的考卷，全部分数与首跑一致。打乱标签后同源均值 89.53%，新原图均值 9.33%。只隔离原图，未隔离书写者。
- 查稿模拟核对完成、连续无进展、预算耗尽和最后一步完成，未调用在线模型。SQLite 单连接演示确认提交前回滚、提交后丢回信、重试、同键异稿和不同作者。未模拟多机并发。Web3 稿核对 Dencun 公告与 EIP-4844，学习随笔区分数学课堂研究与自行设计的编程练习。
- 六篇单独 `lint-md` 通过。整库 `pnpm lint-md` 前后均只有 `ja/tools/getting-started.md` 第 74 行数字间距问题。`pnpm lint` 通过，保留两条已有警告。`pnpm knip:strict` 通过。`pnpm check` 无错误、两条提示。沙箱禁止 `tsx` 创建 IPC 管道，等价的 `node --import tsx --test` 运行 255 项，全部通过。
- `pnpm build` 和 Pagefind 各处理 249 页。四语各增加六篇、第三页和三个共享标签页（Python、分布式系统、博客），共增加 40 个路由。`audit:links` 检查 39,678 处站内引用，无缺失。`audit:content` 各界面有 26 篇独立精选与分页文章。`indexes`、`reader` 和 `tests/search/discovery.browser.mjs` 通过。
- 本地四语首页、归档和六篇正文共 32 个页面核对通过。Chromium 在 320、390、768、993、1280、1440 六档宽度检查六篇文章，含明暗主题、1280 × 720 短屏，无页面横向溢出，两张插图均能解码。用 `Dencun`、`Anthropic`、`GPT`、`SQLite`、`MLPClassifier`、`Babcock` 检索到对应稿件。未测试实体手机或 Safari。

**发布核验**　[实现 `fc84d17`](https://github.com/RockyBabcock/rocky-blog/commit/fc84d17c79ae83429d6cc98ed24810216d01ce42) 的 [CI 52468837180](https://github.com/RockyBabcock/rocky-blog/actions/runs/52468837180) 通过，含标准 `pnpm test`。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/716776hwYYEJgDHCEGLbhb1DMKwu) 与提交一致，状态为 `READY`。正式站逐一核验四语首页、归档和新正文共 32 页，包括发布日期、归档月份与中文原稿标记。另比对四语第三页及三个新增标签入口共 16 页的标题和文章链接。两张插图与仓库文件逐字节一致。

| 归档年份 | 第一篇 | 第二篇 |
| --- | --- | --- |
| 2024 | [一张照片放上链，明年还能打开吗？](https://imrocky.cv/post/how-long-is-on-chain/) | [查到第几页，该让 Agent 停下来？](https://imrocky.cv/post/agent-stop-rules/) |
| 2025 | [关掉对话框，给自己留一道没见过的题](https://imrocky.cv/post/the-blank-editor/) | [投稿超时了，再按一次会发出几份？](https://imrocky.cv/post/idempotent-submissions/) |
| 2026 | [把标签打乱，神经网络怎么还能考到 89 分？](https://imrocky.cv/post/validation-leakage/) | [为什么把姓氏的颜色，留给了一个句点](https://imrocky.cv/post/the-copper-period/) |

**交接**　回到 [02.2-C 阅读工具](#r02-2)。新增的设计随笔适合复测插图放大和关闭后的阅读位置，神经网络实验适合复测表格、长代码和目录定位。

<a id="archive-notes"></a>

### 2026-12-28　内容补编 01 · 从 2024 年读起

已完成。起点 `751539e`。维护者本次直接委托补文章，先于 02.2-C 执行。仅限本批，长期写作流程维持原约定。归档共 17 篇，2024 年的四篇都落在 1 月 1 至 4 日。技术稿主要讲前端工具，缺少给同一位读者看的后端设计与 AI 随笔。

| 归档位置 | 中文主稿 | 读者可以带走什么 |
| --- | --- | --- |
| 2024-03-12 | `note/front-end/next-paint.md` | 点下按钮到画面变化，怎样找出卡顿位置 |
| 2024-05-13 | `life/the-space-between-words.md` | 从 GPT-4o 聊到双语谈话，辨认何时该等 |
| 2024-12-30 | `note/iso-week-year.md` | 用年末这个周一拆开日历年、周所属年和时区 |
| 2025-04-08 | `note/front-end/css/a-mountain-on-the-last-line.md` | 同一个标题在窄栏、宽栏怎样换行 |
| 2025-07-10 | `life/whose-clock.md` | 读懂 AI 编程效率实验，给自己的修改设计一次验收 |
| 2026-12-28 | `note/cursor-pagination.md` | 从两次请求间的插入推导游标、索引和边界 |

**执行前约定**　主稿置于 `src/content/blog/`，沿用笔记、前端、CSS、随笔及本地图库，无置顶、无新系列。历史五篇标明补记，用真实事件或算例日期定位。`date` 按实际发布日填写，保留文章页、SEO、搜索和最新文章的真实日期。只在归档和首页时间线读取独立日期对照，不改文章 schema，不改历史稿。资料用一手文档，示例须能复验，随笔不编造个人经历。

**验收**　逐篇核对原文、内外链、文件字段与演示结果。核查归档位置、四语回退、正文、代码、窄屏溢出与 Pagefind。运行 Markdown 检查、共同验收和相关浏览器回归。记录实现、CI、部署与正式页面。之后恢复 02.2-C。

**开发中实测**　初稿进入归档后，当前年份恰有七篇，正好填满七个预览位置。阅读测试曾假定总有一个年份只显示部分文章，改为逐年核验实际展示数量和直达链接。分类测试曾固定选第三张图片模拟慢加载，与第一张共用照片时命中缓存。改为选一张尚未加载的大图，保留慢加载、离开和重试断言。两篇未发布稿件采用更贴题的英文路径，让六张封面在现有图库中各有区分。没有更改已发布地址或图库选图算法。

**交付与复查**　六篇均为中文原稿，三篇归至 2024 年、两篇归至 2025 年、一篇归至 2026 年。合计 23 篇，按年分别为 7、9、7 篇，含三篇周刊。`src/content/archive-dates.json` 仅登记五个补记的事件日，供归档和首页写作时间线以站点时区读取。正文及检索保留发布日。其他语言显示中文原稿，未补译文。六个封面出自现有本地授权图库，无新增媒体。

| 2024 年归档 | 之前 · 4 篇 | 之后 · 7 篇 |
| --- | --- | --- |
| 桌面浅色 1440 × 900 | [之前](./assets/showcase/round-02-archive-before-1440.jpg) | [之后](./assets/showcase/round-02-archive-after-1440.jpg) |
| 手机深色模拟 390 × 844 | [之前](./assets/showcase/round-02-archive-before-390.jpg) | [之后](./assets/showcase/round-02-archive-after-390.jpg) |

- 从稿件抽取 SQL，使用 SQLite 3.54.1 验证七组查询结果。Chromium、Firefox 运行按钮示例并比较三档标题宽度。约 293 px 宽时，`pretty` 的末行在两种浏览器中分别为「的山」和「山」，已将观察结果和适用条件写进文章。两篇 AI 随笔核对 OpenAI 2024 年发布原文、METR 2025 年实验及 2026 年跟进说明。站内导航案例有对应提交，不推算节省的时间。
- 六篇单独运行 `lint-md` 通过。整库 `pnpm lint-md` 仍有原日文 `ja/tools/getting-started.md` 第 74 行的数字间距提示，写入前后相同，未改旧稿。`pnpm lint` 通过并保留两条既有警告，`pnpm knip:strict` 通过，`pnpm check` 无错误。沙箱限制 `tsx` 创建 IPC 管道，等价的 `node --import tsx --test` 通过 255 项。
- `pnpm build` 与 Pagefind 各处理 209 页，比之前多 24 个文章路由和 24 个共享标签路由。`pnpm audit:links` 的 31,856 处站内引用无缺失。`pnpm audit:content` 每种界面语言有 20 篇独立精选与分页文章。`indexes`、`reader` 和 `tests/search/discovery.browser.mjs` 通过。另查四语首页、归档与新正文共 32 页，六篇正文用 320、390、768、993、1280、1440 六档宽度检查，无页面横向溢出。Pagefind 用正文中的关键词均能找到对应新稿。未用实体手机和 Safari 测试。

**发布核验**　[实现 `fe3994b`](https://github.com/RockyBabcock/rocky-blog/commit/fe3994b7ce7e4b889fd7d9f9eceec290cfcd3e25) 的 [CI 52428508026](https://github.com/RockyBabcock/rocky-blog/actions/runs/52428508026) 通过，含标准 `pnpm test`。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/8GvtVcy3CLTXvYsaV44JemXRHHxf) 与提交一致，状态为 `READY`。正式站四语首页、归档和六篇文章共 32 个页面通过复查。核对 23 个归档入口、各篇所属月份、正文、封面、中文原稿标记和发布日。下表链接打开中文原稿。

| 归档年份 | 前端与界面设计 | 后端设计 | AI 随笔 |
| --- | --- | --- | --- |
| 2024 | [按钮明明变了，为什么我还想再点一次？](https://imrocky.cv/post/next-paint/) | [十二月的两篇文章，怎么跑进了明年第一周](https://imrocky.cv/post/iso-week-year/) | [AI 接得上话了，能不能等我说完](https://imrocky.cv/post/the-space-between-words/) |
| 2025 | [标题最后一行，只剩下一个「山」字](https://imrocky.cv/post/a-mountain-on-the-last-line/) | | [AI 写得这么快，省下来的时间去哪了](https://imrocky.cv/post/whose-clock/) |
| 2026 | | [为什么翻到第二页，又看见了上一篇](https://imrocky.cv/post/cursor-pagination/) | |

**交接**　回到 [02.2-C 阅读工具](#r02-2)。新增稿中，语音随笔适合验无小标题短文，分页笔记适合验连续代码块和窄屏阅读。

<a id="cover-refinement"></a>

### 2026-12-28　02.1-A　首页视觉精修

已完成。根据维护者对高级感和优雅感的反馈，调整首页视觉层次。以 `e0badc4` 为起点，只重开首屏构图。保留 [B 的换图修复](#cover-review)与 C 的选文功能。下一项仍是 02.2-C。

**观察**　[宽屏](./assets/showcase/round-02-cover-after-2048.jpg) · [手机](./assets/showcase/round-02-cover-after-390.jpg)。对照完整页面，1440 × 900 导航、署名和精选分别从约 72、86、90 px 开始，2048 宽时署名与正文相差 70 px。左侧深色与照片的交界分明，山脚又叠着一套山景。大块铜色斜体、白色实心按钮、选图框、日月和图标争夺视线。390 宽时日月图形和归档的小太阳上下重复。1440 × 900 中文精选标题下沿到 913 px。

**实施前约定**

- 先在实际页面比较两种排法。主要调整 `home-cover.css`、`home-editorial.css`、`Cover.astro`、`HomePlates.astro` 及首页导航的局部样式。统一版心与边距，让标题和摄影主导远看效果，近看能发现地形、日月和摄影细节。
- 使用已有 Cormorant Garamond、编辑正文和等宽数字。校正姓名笔画、行距、斜体位置和文字阴影，限制铜色面积。重新组织日月、地貌、下滚、图片题签和翻页之间的关系。保留封面 3 张照片、全部入口、四语、双侧栏与首次加载策略。
- 除共同验收，复测 2048 宽。中文 1440 × 900、1280 × 720 要能看完精选标题。检查共享边线、三张照片的文字可读性、法日文长题签、窄屏触控、键盘焦点、减少动效、无脚本和跨页返回。复跑 `cover` 两浏览器、`frontispiece`、`prints`、`reader`、`flight` 与基础检查，补同尺寸对照与发布核验。

**实作与取舍**

- 第一版把日月留在摄影题签上，亮天空削弱了细线和署名的对比度，手机上斜体还会压住峰顶。第二版将日月与地貌合成左上题花，随三张照片切换，可点到正文。小屏单独调整取景。保留等高线、照片出处、全幅入口和双侧栏。
- 署名用暖白正体与较细的斜体，铜色落在句点、刻度和指示线上。“探索文章”使用细圆箭头。题签、序号和底片分两行，当前照片下的铜线跟随选图。继续按需加载其余大图。
- 桌面首页的导航、封面和五个栏目共用 `--journal-width`。保留导航文字与功能图标，收起重复配图。居中后暴露出外链箭头加载会使当前页标记偏移 14 px 的问题。给箭头预留尺寸，新增版心、标记位置、中文精选标题可见性回归。320 × 568 首屏给悬浮入口留出位置。

| 同尺寸对照 · Chromium 浅色 | 改前 | 改后 | 实际变化 |
| --- | --- | --- | --- |
| 中文桌面 1440 × 900 | [改前](./assets/showcase/round-02-masthead-before-1440.jpg) | [改后](./assets/showcase/round-02-masthead-after-1440.jpg) | 三处版心左边线统一在 90 px，精选标题下沿从 913 移至 877 px。 |
| 中文手机模拟 390 × 844 | [改前](./assets/showcase/round-02-masthead-before-390.jpg) | [改后](./assets/showcase/round-02-masthead-after-390.jpg) | 峰顶与姓名分开，首屏封面从 616 缩至 577 px。 |

1280 × 720 使用单行署名，保留峰顶所需高度，封面从 332 增至 356 px，第一篇精选标题下沿仍有 59 px 余量。2048 宽时三处版心左边线统一在 394 px。四语逐档检查 320、375、993、1121、1279、1280、1440、2048 宽，页面无横向溢出。320 宽逐张检验底片与指示线对齐。

**本地验收**　`cover` 在 Chromium、Firefox 各通过七种宽度，覆盖缩略图、前后箭头、键盘、选源失败、回退和重试。`frontispiece`、`prints`、`flight` 与 `reader` 通过，含全幅、无脚本、触控、减弱动效、跨页和返回。`pnpm lint` 保留两条原有警告，`pnpm knip:strict` 通过，`pnpm check` 无错误和警告。构建和 Pagefind 各 161 页，23,848 处站内引用无缺失，四语各 14 篇精选与分页文章。沙箱拒绝 `tsx` 创建 IPC 管道，本地用 `node --import tsx --test` 执行相同文件，254 项通过。Safari 与实体手机未验。

**发布核验**　[实现 `38d528f`](https://github.com/RockyBabcock/rocky-blog/commit/38d528f67c9252fee3d590226e426b4aba5ed12b) 的 [CI 52291696420](https://github.com/RockyBabcock/rocky-blog/actions/runs/52291696420) 通过，含标准 `pnpm test`。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/9MAeQPtzcGjB8g4q3rkcPgdcMK9T) 对应同一提交，状态 `READY`。正式站[中文](https://imrocky.cv/)、[英文](https://imrocky.cv/en/)、[日文](https://imrocky.cv/ja/)、[法文](https://imrocky.cv/fr/)首页均返回新标记、样式和脚本。用 Firefox 和 Chromium 回放正式站资源，在 2048 × 990 检查导航、封面与正文的左边线，以及当前页标记。依次切到沙丘、冰川、山峰，核对实际图像、底片指示线、全幅链接与摄影出处。

**交接**　下一项 [02.2-C 阅读工具](#r02-2)，复查短屏的续读、目录、分享、折角和专注模式。

<a id="cover-review"></a>

### 2026-12-27　02.1-A / B　首页封面返工

已完成，2026-12-28 核验。维护者反馈首页封面构图未达到目标、无法切图。以 `ad320d8` 为起点，先[记录问题与验收要求](https://github.com/RockyBabcock/rocky-blog/commit/4c04513860942ba824d6387f7af244a660079453)，重开 A、B。保留 02.1-C 与 02.2-A / B 成果。

**改前**　[2048 × 990](./assets/showcase/round-02-cover-before-2048.jpg) · [390 × 844](./assets/showcase/round-02-cover-before-390.jpg)。中文首页、浅色、等待字体和入场动效结束，截图截取封面。原版大屏上日月弧线悬在山峰旁，右下角将题名、署名、全幅、下滚和换图压在约 270 px 宽的区域里，底片只有 36 px 高。手机看不到可直达每张照片的缩略图。

**改后**　[2048 × 990](./assets/showcase/round-02-cover-after-2048.jpg) · [390 × 844](./assets/showcase/round-02-cover-after-390.jpg)。沿用同一首图与截图条件。姓名左侧加入等高线，纸白正体与铜色斜体错排，山峰右移避开手机署名。日月弧线与三种地貌线稿合并为下滚入口。题签、署名和全幅独立于下滚。宽屏选图条宽 432 px，当前照片由四角标定，手机可直达三张。保留归档、探索文章、技术周刊、来源、双侧抽屉和首页五栏。短屏改为横排署名，给精选标题留出空间。

**复现与修复**

- 旧版正式站 51 个响应式资源与本地构建一致。Chromium 能换图，Firefox 153 在 2048、1440、1280 宽均能复现失败。新插入的 `picture` 在 `currentSrc` 为空时调用 `decode()`，Firefox 返回 `EncodingError: Invalid image request.`。同一个节点稍后收到 `load` 即能解码。分别用 `cloneNode` 和 `importNode` 验证，决定性因素是等待选源与加载。
- `plate-motion.ts` 等待加载后再解码，拖动与松手共用请求。选中框随成功换图移动，等待中的目标有铜色短线。AVIF 加载失败会尝试同一照片的 WebP，保留竖屏裁切。两者均失败时保持原有照片和署名，提示对所有读者可见，再点即可重试。全幅与历史恢复沿用同一逻辑。
- 根据实测继续修正。320 宽的抽屉入口与选图按钮错开。横滑可从手机的地貌线稿开始，轻点仍可下滚。日文 768 × 860 从文章返回时，旧实现的选图条晚一帧撑开，滚动位置从 836 跳到 842。改为先留位再启用，按最高题签留出空间，通过原有 3 px 容差。1440 × 900 收起浮动工具栏时，退出中的按钮曾挡住阅读架，现已在收起时同步释放点击区域。

**验证**　`lint`、`knip:strict`、`check`、构建、链接和内容审计通过。161 页及 161 页索引，23,848 个站内引用无缺失，四语各 14 篇。`lint` 留有两条原有警告，`check` 有两条提示。此环境运行 `pnpm test` 时 `tsx` 的 IPC 管道报 `EPERM`，用 `node --import tsx --test` 跑相同测试文件，254 项通过。`frontispiece`、`prints`、`reader`、`flight`、`opening` 通过，覆盖预览、取消、快速连按、触摸、减弱动效、无脚本直达原图、关闭影集归焦、跨页恢复与阅读工具。

新增 `tests/site/cover.browser.mjs`，覆盖 Chromium 和 Firefox 的 320、390、768、993、1280、1440、2048 七档，含四语与明暗主题。检查实际图源、自然宽度、透明度、选中态、题签与来源、全幅文件、封面高度及按钮边界。在桌面和手机视口拦截 AVIF 验证 WebP 回退，再模拟两种格式均不可用并重试。触摸使用浏览器模拟，未在实体手机或 Safari 上验证。

`motion` 在开发服务按 `cover geometry stays stable|cover responds to a real window|banner animation respects|system reduce applies on first load` 筛选。9 项通过，1 项仅适用于移动端，桌面按测试定义跳过。

**发布核验**　[实现 `d5f54ac`](https://github.com/RockyBabcock/rocky-blog/commit/d5f54acf569fcd14f820655266f290eac70199ed) 的 [CI 52244105789](https://github.com/RockyBabcock/rocky-blog/actions/runs/52244105789) 通过，含标准 `pnpm test`。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/4R4QuhVXVqrjkTuiJo2q2n73A9HM) 为同一提交，状态 `READY`。[正式站](https://imrocky.cv/)中、英、日、法首页都返回新标记与三个选图按钮，已检查部署的 CSS 和切图脚本。测试环境 Firefox 直接连接时不信任代理证书，改用 curl 获取正式站资源并由 Playwright 回放，保留证书校验。首次冷加载的 5 秒断言超时，等待网络空闲后分别用 Firefox 与 Chromium 在 2048 宽复测。点第二张、下一张、第一张，实际图源依次为沙丘、冰川、马特洪峰，三次图片均可见且已解码，署名链接与全幅文件同步。此项检查功能，不代表真实网络加载速度。

**交接**　下一项 [02.2-C 阅读工具](#r02-2)。在短屏、阅读架抽屉和浮动工具栏组合下检查快速关闭与焦点恢复。

<a id="r02-type"></a>

### 2026-12-27　02.2-B　长文与短文排版

已完成。起点 `e4d39d8`，[开工记录](https://github.com/RockyBabcock/rocky-blog/commit/83d0713513ebe49865afb579e72d2210c4194758)先于实现进入 `main`。构建后以默认字体、浅色、减弱动效打开 [Markdown 示例](https://imrocky.cv/post/markdown-features/)，等待字体就绪。在 [390 × 844](./assets/showcase/round-02-type-before-390.jpg) 将首张表顶对准视口 169 px，在 [1280 × 720](./assets/showcase/round-02-type-before-1280.jpg) 将首个引文顶对准 174 px。改后沿用相同位置。

- 标题层级倒置。三级为 18.24 px，四级达 20 px，手机上章标题还为隐藏的链接留出了换行空间。保留铜色章号与日出横线，明确二至四级递减关系，统一章前、章后与正文中各类块的距离。短随笔第一段的折角高于首行，需对齐行心并检查署名下的重叠分隔。
- 手机表框宽 342 px，表头只铺了约 275 px。短表铺满栏宽，长表、代码与公式可以在块内读到末尾。让单段和多段引用沿用相同的引号及缩进，图注与照片成组，保留署名、放大、代码工具及所有锚点。
- 入口为 `post.css`、`markdown.css`、`editorial-system.css`、`paragraph-folds.css`，按需调整 Markdown 构建结构。在 `tests/site` 补排版回归。用本阶段五篇样文、六档宽度、四套字体、默认与放大字号检查宽度和字级，另查窄栏、明暗、键盘、触屏、禁用脚本和四语页面。复跑 A 的首行与阅读专项，按共同验收发布。正文和路由保持原样。

**开发复测**　320 宽禁用脚本，示例图原宽已读到 2182 px，样式仍为 `opacity: 0`、图注 `visibility: hidden`。在 `BootScripts.astro` 已有的无脚本样式中恢复原图，保留加载失败时的说明，把放大按钮移出图注并补键盘可见性。另见 GFM 表头三列都被强制左对齐。用构建期 rehype 插件在表格外加独立滚动容器，保留原表头、列对齐与单元格，避免转为块元素后表头留白。只改呈现，沿用现有资源和加载流程。

**第二次复测**　240 组无脚本布局里，Astro 迁移文有 6 组正文栏多出 4 px，包括 390 宽、22 px 衬线的 `ANALYZE=true pnpm build` 和 1280 宽、16 px 衬线的 `my-stable-url`。逐个测量行内代码的换行片段，发现 `box-decoration-break: clone` 重复绘制了行尾内边距。去掉重复装饰，让代码仍能随段落折行。页面宽度和正文栏宽度分别检查。

**交互回归**　`horizon` 从篇末跳回第二章时，标题停在 88 px 左右，偏离原有 96 px 约 8 px。新写的 5.5 rem 规则盖过了已有的 6 rem。删除重复声明，二至六级标题共用原来的 6 rem，并保留专项中误差小于 6 px 的断言。

**验收范围补充**　`reader` 在 1440 宽的 `getting-started` 首次点击导读时偶发无法收起。单独延迟 `SummaryPanel` 脚本，按钮在客户端接管前已可点击，第一次点击确实丢失。此问题影响本项首段可达性。在 `SummaryPanel.tsx` 中保留静态全文，响应事件前禁用折叠并隐藏箭头，避免布局移动。在 `opening` 中加入延迟加载回归，原 `reader` 断言不变。导读与续读、专注、书签之间的切换仍归 C。

**改前与改后**　默认字号、同页同位置。章号使用原有链接，按 Tab 或将鼠标移到编号上可见链接符号。正文按读者字号调整间距，章标题后默认 20 px，正文之间的图、表、代码块和引文通常留约 26 px。带类名的提示框、嵌套内容和代码工具保留各自排版。

| 页面与视口 | 改前 | 改后 | 实测变化 |
| --- | --- | --- | --- |
| Markdown 示例 · 390 × 844 | [表格](./assets/showcase/round-02-type-before-390.jpg) | [表格](./assets/showcase/round-02-type-after-390.jpg) | 表头约 275 → 342 px，三列重新按左、中、右对齐。320 宽放大后可用方向键横移。 |
| Markdown 示例 · 1280 × 720 | [引文和标题](./assets/showcase/round-02-type-before-1280.jpg) | [引文和标题](./assets/showcase/round-02-type-after-1280.jpg) | 单段与多段共用悬挂引号。二至四级从 24.8 / 18.24 / 20 调为 25.6 / 19.52 / 17.6 px。 |
| 下雨的周六下午 · 390 × 844 | [首段](./assets/showcase/round-02-essay-before-390.jpg) | [首段](./assets/showcase/round-02-essay-after-390.jpg) | 首段上沿对准 128 px，去掉署名下重复横线，折角与首行中心相差不到 1 px。无需改折角组件。 |
| Markdown 示例 · 390 × 844 | [图片](./assets/showcase/round-02-caption-before-390.jpg) | [图片](./assets/showcase/round-02-caption-after-390.jpg) | 图顶对准 154 px。图注靠左，保留摄影出处。放大按钮 44 × 44 px，关闭灯箱后焦点回到按钮。 |

**排版验收**　[新增专项](../tests/site/typography.browser.mjs)检查五篇样文 × 六档宽度 × 四种字体设置 × 两档字号，共 240 组。16 px 自动栏宽，22 px 加 440 px 栏宽上限。禁用脚本时四套字体使用本机字体栈，文楷覆盖回退情形。另以站点配置的 `lxgw-wenkai-webfont@1.7.0` 本地临时副本加载真实字形，五篇 × 六宽 × 两字号，共 60 组通过。未向仓库添加字体。正文栏与页面无横向溢出，长代码、表格及独立公式可滚到末尾，行内公式留在段内。另测四语暗色大字、触屏、键盘、禁用脚本和图片失败。Chromium 模拟视口，未测实体手机与 Safari。

**构建与回归**　执行 `pnpm lint`、`pnpm knip:strict`、`pnpm check`、`pnpm test`、`pnpm build`、`pnpm audit:links`、`pnpm audit:content`。本机 `tsx` 的 IPC 管道报 `EPERM`，改用 `node --import tsx --test` 跑相同文件，254 项通过。构建和 Pagefind 各 161 页。23,848 处站内引用无缺失，四语首页与分页各 14 篇。专项用 `typography`、`opening`、`reader`、`immersion`、`folds` 和 `horizon`。未改图表布局与动效实现。更新[组件](./overview/05-ui-components.md)、[样式](./overview/09-styling.md)和 [Markdown](./overview/10-markdown-system.md) 维护说明。

**最终复测**　上述六项浏览器专项全部通过。延迟加载导读时可直接读到全文，脚本就绪后首次点击能收起，回车再次展开。复跑 `reader` 的五档宽度均通过，`horizon` 回跳恢复到原位置。额外运行 `pnpm test:motion:browser --grep "reduced-motion lightbox navigation|code fullscreen" --workers=1`，桌面和移动端共 8 项通过。禁用脚本、阻断图片后，四语共 68 条文章路由 × 六档宽度，408 组未发现页面横向溢出或扉页文字与照片相撞。

**首行变化**　署名下移除多余分隔后，短随笔在 390 × 844 的首行下沿从 587 提前至 573 px，1280 × 720 从 592 提前至 579 px。两篇技术文相应读数为 702 / 719 px 和 665 / 663 px。320 × 568 的随笔首行下沿为 575 px，仍要略向下滚动。保留原字号、完整标题与控件尺寸。

**发布核验**　[实现 `a6f3909`](https://github.com/RockyBabcock/rocky-blog/commit/a6f39095efa38b88f5222361778d61e3f8c0ca28) 的 [CI 52204106878](https://github.com/RockyBabcock/rocky-blog/actions/runs/52204106878) 通过，含标准 `pnpm test`。[Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/D9G8dKGNF463GEfKzY4WyxJCG7uu) 为同一提交，状态 `READY`。正式站复查五篇样文和[入门文章](https://imrocky.cv/post/getting-started/)的四语页面，共 24 页。表格容器、锚点、折角、静态导读与本地构建相符，正式样式文件含章号、间距、表格、图注和行内代码规则。下一项按 02.2-C 复查工具切换与焦点。

### 2026-12-26 至 27 日　02.2-A　文章扉页与正文起点

已完成。起点 `439e54f`，[开工记录](https://github.com/RockyBabcock/rocky-blog/commit/ef2babb177eecf7a1d4313a4443b23a3a32822d7)先于实现进入 `main`。[基线、截图与验收条件](#r02-2)沿用建档测量。两篇技术文在 390 和 1280 宽均看不到正文。先修标题断行，再收拢面包屑、工具、系列、作者和导读之间的空隙，检查左右浮动按钮对文字的遮挡。

- 涉及文章页、标题、封面、系列、导读与页边控件样式，在 `tests/site` 补首段及遮挡回归。保留照片和出处、日期、系列往返、署名、所有阅读操作、完整导读及原有正文字号。正文段落与章节排版留给 B。
- 用三篇样本复测九组位置，检查两档首屏整行可见、320 宽操作与短文起点。另查四语、明暗、动效、保存偏好与无脚本阅读，执行共同验收和本项专项。

**开发观察**　`Navigator` 让手机文章页的顶栏在滚动时保持可见，进入章节后中央标志会换成目录。将书架与工具按钮放到顶栏的预留位置，展开方向改为向下，连同章节态一起测。桌面留出页边空间。续读按钮在载入本机记录后才出现，合并署名与导读开关时须留出它的位置，出现前后正文移动不得超过 1 像素。

**首版复测，12 月 27 日**　390 宽时《迁移实录》首段到 713，《Markdown》到 774，但导读开关没有激活。`display: contents` 的容器没有可观测边框，`client:content=":scope"` 等不到它进入视口。改用项目已有的 `:idle`，测真实折叠与展开。小屏系列的 `max-sm` 也没有按预期生效，改用已有断点和可访问名称，检查前后篇均存在的《Markdown》、折角与面包屑。保留桌面文字和窄屏图标。

**排版细查**　第二版在 390 宽已能读到两篇技术文，标题里的版本号保持完整，但“的一 / 次”仍拆开了量词。扉页在构建时按原文语言分词，只保护短词，保留长标题换行能力。系列篇次配以书脊刻度，当前篇用铜色标出。它只表示系列顺序，与个人阅读进度分开。

**本地实现**　手机把书架和折叠工具栏移到菜单旁，章节选择器留在中央，桌面在阅读纸面两侧留出操作区。目录、面包屑和系列都保留原链接，窄屏按空间换行。作者与导读开关共用一行，完整导读直接输出到 HTML。`pnpm test:opening:browser` 从生产构建读取三篇样本，详见[复测表](#r02-2)。`pnpm check` 曾因分词逻辑内嵌于模板报错，移到 Astro 构建脚本后为 0 错误。`pnpm build` 与 Pagefind 各 161 页，`pnpm audit:links` 查 23,848 处引用无缺失，`pnpm audit:content` 四语各 14 篇不同文章。

**范围调整，12 月 27 日**　在全站检查中发现[贝叶斯公式](https://imrocky.cv/post/bayes-quiz/)的第一条独立公式会溢出正文。改前、改后在 320 / 390 宽分别多出 176 / 106 像素。桌面为页边控件预留空间后，993 宽正文从 671 变成 535 像素，20 像素字号现在多出 28 像素，22 像素字号多出 102 像素。为消除本次布局带来的回归，提前处理 B 的公式一项，修改 `markdown.css`，只允许独立公式内部横滚。`opening` 加测 320 / 390 默认字号和 993 放大字号，正文、整页均不得超宽，公式应能滚至末尾。

**公式修复复测**　320 / 390 / 993（20 像素字号）/ 993（22 像素字号）四组正文的横向溢出均为 0。独立公式分别在自身容器内保留 176 / 106 / 28 / 102 像素的可滚动范围。正文与数学字号均未缩小。

**回归记录**　`reader` 通过 320、390、768、993、1440 五档。`immersion` 三档通过，续读按钮出现前后正文移动不超过 1 像素。`folds` 四语各覆盖 17 条文章路由、269 处段落链接。`horizon`、`flight`、`frontispiece` 通过。`pnpm lint` 剩两条既有提示，`pnpm knip:strict` 通过。本地 `pnpm test` 受限于 `tsx` 的 IPC 管道，改用 `node --import tsx --test` 对同组文件执行，253 项通过。标准命令以 CI 为准。

**上线核验，12 月 27 日**　[实现 `029176c`](https://github.com/RockyBabcock/rocky-blog/commit/029176cefd6975c0d06fb0e6288f5ead2bf40f68) · [CI 通过](https://github.com/RockyBabcock/rocky-blog/actions/runs/52115329709) · [生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/7AknymB3F43KCGZyWsNxXDHbwjXr) · [专项记录](./PROJECT-STATUS.md)

- `opening` 在最终生产构建通过。三篇样本的中、英、日、法路由共 12 页均返回 HTTP 200，正式页含新版扉页、系列和署名结构。另查贝叶斯文章及其上线样式，确认公式独立横滚。
- 额外静态排查覆盖每种语言 17 个文章地址、6 种宽度，共 408 组。关闭脚本并阻断图片，等字体就绪，检查页面与正文宽度、标题和导读边界、日期与影集及摄影出处交叠，异常 0 组。先前有一次排查与重新构建重叠，旧产物被替换，最终数据来自构建结束后的完整重跑。
- Chromium 模拟测试，未使用实体手机或 Safari。下次从 02.2-B 开始，复测 993 宽的大字号和 320 宽的长内容，保留本节数字做回归基准。

### 2026-12-26　第二轮计划建档

按维护者要求将进度、修改范围、重做范围和验收方法集中在本页。已核对三篇文章、三个视口的首段位置，并保存《迁移实录》的改前图。仅整理执行依据，没有启动 02.2 的页面实现。

### 2026-12-26　02.1-A 至 02.1-C 已上线

从 `619e50c` 到 [`d0f93a4`](https://github.com/RockyBabcock/rocky-blog/commit/d0f93a42a10057f5893c5275dc41a69fb49769b8)。[CI 通过](https://github.com/RockyBabcock/rocky-blog/actions/runs/52070727585) · [Vercel 生产部署](https://vercel.com/rockybabcocks-projects/rocky-blog/5ar3qnC5TLH6PHndAjGXUdrtXKCF) · [现场](https://imrocky.cv/) · [详细检查](./PROJECT-STATUS.md)

253 项单元测试通过，生产构建与 Pagefind 索引各 161 页，23,848 处站内引用无缺失。阅读回归通过五种宽度。桌面和手机模拟下，首屏减弱动效、灯箱操作与延迟封面切换共 8 项专项通过。四语首页及示例文章返回 HTTP 200。实体手机与 Safari 未验。02.1 先于本表交付，此处为追录。

### 下次执行时复制

```md
### YYYY-MM-DD　02.x-A　任务名称
- 状态、起点提交、涉及文件
- 改前问题、复现路径、截图或测量
- 本次要改、要保留、通过条件
- 实际改动、改后证据、运行命令及结果
- 实现提交、CI、生产部署、正式站复查
- 未验证环境、阻塞与恢复条件、下一项
```
