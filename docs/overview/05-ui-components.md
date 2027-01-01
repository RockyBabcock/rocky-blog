# 05 — UI 与页面模块

## 页面构成

当前界面由全局壳层、页面模板和具体内容模块组合而成。优化时优先调整排版、视觉层次和交互一致性，不要为追求“简化”而删减既有模块。

### 首页

桌面首页的导航、封面和五个栏目共用 `--journal-width`。`Navigator.tsx` 为项目外链的小箭头预留尺寸，避免图标加载后导航文字偏离当前页标记。封面归档旁的日月和地貌组成一个跳到正文的链接，小屏可从这里或归档行起手横滑选图。`home-cover.css` 根据底片数量和当前索引定位选中线。见[首页精修与同尺寸对照](../ROUND-02.md#cover-refinement)。

[封面与周刊](../PHASE-07-RETURN.md#prints)各自保留静态图文入口。`HomePlates.astro` 的初始照片由服务器渲染，备选大图放在模板中，底片为小尺寸图。桌面与手机都有三张可直接选择的缩略图。日月刻度、山脊、沙丘和星空线稿按图库 ID 匹配。选图条在绑定事件前保留位置且不可操作，题签按当前语言中最高的一条预留空间，避免后退和换图时移位。

`plate-motion.ts` 等待浏览器为 `picture` 选源并加载成功后再解码。拖动预览和松手确认共用同一个请求。AVIF 不可用时尝试对应裁切的 WebP，两者都失败则保留原图、显示提示并允许重试。只有最后一次有效选择才会同步照片、序号、题签、全幅入口与历史状态。[复现条件和回归记录](../ROUND-02.md#cover-review)。

周刊的纸角、选期条与文章链接彼此独立。`SeriesShowcase.astro` 只在有多期可选且脚本就绪时显示翻页控件。当前期的封面、摘要和小节共用一个索引。

首页与文章页共用按需加载的 `ImageLightbox`。首页全幅入口是指向当前本地文件的普通链接，脚本就绪后从对应照片打开影集。封面照片没有关联文章，题签只显示名称，摄影署名仍可打开出处。关闭影集后焦点回到入口。

精选图上的前后按钮和下方选文条共用当前篇目。按钮独立于会切换 `inert` 的文章节点，键盘连续翻篇时不会丢失焦点。没有脚本时保留各篇链接。`ArticleTitleText.astro` 让卡片、精选和扉页上的短连字符名称尽量保持完整。

首页的主要内容区包括：

- **Featured Showcase：** 代表性内容或重点入口。
- **Latest Writing：** 最近发布的文章。
- **Series & Weekly：** 周刊与系列文章入口及进度信息。
- **Explore Topics：** 分类 / 主题探索。
- **Editorial Timeline：** 文章时间线。
- **个人介绍与工具栏：** 侧栏个人信息、导航，以及桌面端右侧工具区。

模块在不同断点下可以改变布局，但功能入口应保留且可访问。

`config/site.yaml` 为顶栏、作者抽屉和命令面板提供相同的项目链接。WorldSignal 指向 `https://worldsignal.report/`，切换语言不改写域名。缺少地址的 Homepage 在导航中保留不可用状态，命令面板仅列出有效链接。

[写作时间线](../ROUND-02.md#r02-ridge)的 `EditorialTimeline.astro` 从 `getArchivePosts` 的日期副本生成每月篇数和字数。`buildTimelinePreview` 决定近期可见行，`bucketPostsByMonth` 遵循站点时区。每年保留十二个等宽位置，缺稿月取零。所有年份共享最高月为分母，`outputRidge` 把数值投到 80 个纵向单位。圆点和曲线端点共用高度数组。内层细线复用同一路径，只是纹理。顶部报全年或预览月，列表横线上只报实际列出的篇数。

`writing-ridge.css` 把一张本地摄影和目录平排，窄屏改成横幅。照片和文章链接、标题、阅读时长及署名复用 `readingPlate`，年标取该行的归档年。保留 `figure` 栏宽覆盖和数值不折行规则。`ArticleTitleText` 保持短词与包名完整。原生链接、起始封面和近期列表随 HTML 输出，脚本就绪才展示筛选器。无照片时只留深底和可读文字。年月选择和返回规则见[状态管理](./06-state-management.md#目录返回位置)。

[首页双侧栏](../ROUND-02.md#r02-margins)共用 `MobileDrawer.astro`。左侧 `HomeInfo.astro` 使用作者头像的横幅裁切。`buildIndex()` 按正文标题的实际顺序克隆日照图记，用锚点匹配尾目录的统计文字，页边和抽屉无需维护第二份栏目表。`PageMargins.astro` 保留原生阅读架链接。

右侧 `HomeRightRail.astro` 负责分类、年份和系列数据。`RightRailWidgets.tsx` 组合本地书架和历史，`ReadingLandscape.tsx` 复用 `brand.ts` 的山脊路径，用同一条二次曲线定位刻度和进度日轮。图形仅作辅助，百分比、文章和操作都保留文字。两个抽屉的版式在 `drawer-spreads.css`，开合与遮罩在 `drawer.css`。

首页末尾的 `JournalContents.astro` 与抽屉和页边目录使用相同的栏目锚点。`index.astro` 按实际栏目顺序传入编号和统计量。精选取显示篇数，最新取分页文章总数，周刊统计已启用系列的文章，主题按标签去重，时间线和总字数覆盖归档。各栏可能收录同一篇文章，不能把行数相加当作总篇数。`journalSignatures` 供栏目题签和尾目录共用，静态链接支持无脚本返回，焦点和悬停通过 CSS 对应到日照弧线。

`EditorsNote.astro` 用两张相纸连接随笔与技术文章，复用 `readingPlate` 的缩略图、预计时长、语言与路由。`LeadChapters.astro` 经 `PostList` 的具名插槽进入头条。它对至少五章的公开文章选取首章、中间章与末章，直接链接到构建时的标题锚点。两处均无需新增客户端脚本。

### 文章页

[文章扉页](../ROUND-02.md#r02-2)用 `ArticleTitleText.astro` 保持短包名与版本号完整。封面传入文章原语言，在构建时用 `Intl.Segmenter` 处理汉字短词。`SeriesContextBanner.astro` 的数字来自实际系列顺序，窄屏上的前后篇和系列目录图标保留可访问名称。书脊刻度标识本篇位置，超过 12 篇或宽度小于 390 像素时仅保留数字。

`.article-intro` 将署名、续读和导读开关排在同一行。`SummaryPanel` 的根元素采用 `display: contents`，没有可供交叉观察器检测的边框，因此使用 `client:content=":idle"`。导读由服务端完整输出。折叠按钮在 `useIsMounted` 就绪后启用，脚本延迟或不可用时全文保持展开，箭头保留位置并隐藏。手机端书架与工具栏仍由 `PageMargins` 和 `FloatingGroup` 管理，跟随文章常驻顶栏布局。调整菜单或目录宽度后运行 `pnpm test:opening:browser` 核对章节态和触控范围。

公开文章的 `Cover.astro` 预留隐藏的返回签。由 `AppShell.astro` 初始化 `setupReadingOrigin`，从最近一次打开这篇文章的目录获取栏目名和选文信息。直接访问和刷新时不猜测来源。详见[沿照片返回](../PHASE-07-RETURN.md#cinema)。

文章页围绕标题与元信息、正文、目录、阅读进度、文章操作、专注模式和图片查看体验组织。移动端需要提供适合窄屏的标题层级、目录入口和工具操作。

`ParagraphFolds.astro` 在公开文章工具栏提供折角入口和原生对话框。`paragraph-folds.ts` 在页面加载后增强正文里的段落锚点，按当前文档顺序组装摘录。专注栏复用同一对话框，有折角时文末也显示入口。关闭后可继续阅读或回到对应段落。

`FocusModeToggle` 处理快捷键和跨页清理。进入专注模式后才挂载 `FocusBar`。它与宽屏页边栏、文末山脊图共用 `readingStops`。公开文章按正文容器直接包含的二级标题定位。全文无标题时，`shortPassages` 只接纳已通过折角筛选的顶层段落，桌面目录与手机页眉也沿用这些段落。CSS 生成同序章号，避免改变标题文本、目录锚点与索引。滚动按帧合并，ResizeObserver 监听正文尺寸。目录中的太阳表示待选章节的序号，山形取自页脚共用的 `src/lib/brand.ts`，进度线始终反映正文位置。展开时才用 `stopPreview` 取公开摘录，宽屏在右栏预览，窄屏或触控设备在标题下显示。方向键、Home、End 移动预览，Enter 或点击跳转。Esc 逐层退出并恢复焦点。整篇加密时没有章节、翻节与折角入口。

`src/lib/reading-position.ts` 为专注切换、排版设置和阅读定位提供相同的 112 px 参考线。桌面与手机目录、专注栏和宽屏下一章使用 `readingLineAt`，最后一屏随剩余滚动距离扫向底部。普通章节落在顶部下方 96 px，留出与固定栏的间隙。目录和专注列表选章将焦点送到正文，方向键浏览候选项时保留在列表内。切换时只记录可见块的几何位置，标题与段前间距保持原偏移，普通内容按块内比例恢复。不写入本地阅读记录。设置面板在专注栏下方展开，短屏可独立滚动。

[文末回望](../PHASE-07-RETURN.md#reading)由 `ReadingHorizon.astro` 输出落款，在 `astro:page-load` 后绑定当前文章。`useReadingProgress` 仅在章发生变化时向当前文章派发 `reading:chapter`，携带章节 id。山脊初始跟随阅读章节。读者手动预览后，圆形滑块保留选择，另以细刻度标出当前位置。摘要只读当前章节的公开段落，缺少正文时显示本节小标题或明确标注的相邻章节。这个区域位于正文外，不参与全文检索、段落折角或阅读进度计算。`PostPagination.astro` 复用 `readingPlate` 的缩略图和署名，保留原生前后篇链接。

文章末尾的 `PostFooter.astro` 在「最新文章」之前按需加载 `ReadingFolio`。构建时由 `reading-path.ts` 排序，`content/reading-plate.ts` 统一生成同一图库照片的正文预览、缩略图与来源链接。文章和书架共用这组图版。标题区在同一网格单元内为最长的选文留出高度，切换时只有当前标题可见。共享照片转场优先使用点击所在的图版或收藏条目。

### 阅读架

`ReadingShelfView` 在本地数据可用后展示 `FoldCollection`。可从阅读抽屉或文章对话框直达 `#passages`。组件使用当前语言的公开索引和本机标记，在书架上独立于收藏展示。选中短句直接进入原段。首屏布局与过滤规则见[初读与重读](../PHASE-07-RETURN.md)。

### 索引与系列页

分类、标签、归档、分页和系列页面使用一致的排版与元信息语言。系列页可展示阅读进度，但进度来源是浏览器本地状态。

[选文目录](../PHASE-07-RETURN.md#discovery)复用 `readingPlate`。桌面分类目录把导读放在栏目下方，右边保留摄影、题名和缩略图。小屏按容器宽度改为上下排版。栏目名和常用标签名由脚本增强为选择按钮，旁边保留完整列表链接。单篇标签保留正文直链。搜索没有结果或加载失败时，读者可直接打开三个静态目录。

归档的 `category-filter.ts` 在调整列表、计数和月份链接后派发 `archive:filtered`。`archive-navigation.ts` 按当月第一条可见文章的 href 找到照片，同步题名、日期、来源和可翻阅月份。点击月份仍跳到原有的月锚点。

## 全局交互

- 主题切换和阅读偏好设置。
- `AppShell.astro` 用页面级点击监听接收顶部搜索按钮的首次点击，导航组件尚未加载时也能把意图送到弹窗状态中。按钮组件只负责外观和预加载。浮动工具栏、设置、命令面板和通知用 `client:content=":idle"` 在浏览器空闲时加载，切页开始后暂停未挂载的工作，导航取消时恢复。文章和列表的 `client:content` 刚开始挂载时，历史前进或后退会并行加载下一页并等候浏览器空闲，再替换页面。保护时间从本次导航开始，最多 1 秒，仅在挂载期间生效。搜索和文章查看器的弹窗宿主首屏为空，用 `client:only="react"` 建立，避免手机连续点进搜索命中段落再返回时中断空容器的水合。弹窗内容仍按需加载。
- Pagefind 搜索按需加载 `SearchDialogContent`。桌面显示结果与 `SearchPreview` 两栏，手机在当前行下展开预览。预览与文章页复用 `SaveArticleButton`，收藏按目标文章的版本保存。输入框支持方向键和回车，Esc 关闭。
- 从搜索进入公开文章时，`SearchTrail.astro` 提供上一个、下一个、返回结果和关闭操作。`src/lib/search-trail.ts` 使用 CSS 自定义高亮与固定文字端点，避免改写段落和代码块。
- Command Palette。
- Recent Reading / Continue Reading。
- Reading Shelf：文章收藏、状态筛选、搜索、排序，以及网格 / 列表视图。
- 分类与归档共用 `CollectionToolbar`。脚本可用时启用短读、排序和列表内筛选。输入关键词可直接转入全文搜索。
- Reading History 与 Series Progress。
- 目录定位、阅读进度和 Focus Mode。
- 页面过渡、悬停反馈与受控动效；不使用樱花花瓣循环效果。默认封面统一由本地授权摄影图库按稳定 key 选择。

以上是现有产品能力的说明，不代表每个模块都必须在所有视口同时显示。

## 视觉设计原则

具体视觉方向、首页模块验收标准、响应式 / 无障碍要求和实施流程见 [前端设计实施 Prompt](../FRONTEND-DESIGN-PROMPT.md)。跨行业的产品界面、创意作品集、实验性出版物、摄影叙事与开源 UI 参考见 [Expanded Interface Design Research](../design/INTERFACE-DESIGN-REFERENCE-EXPANSION.md)；博客和出版物阅读模式见 [Editorial Design Reference](../design/EDITORIAL-REFERENCE-AND-ADAPTATION.md)。图片来源、授权核验与本地导入规范见 [Cover Gallery & Image Licensing](../media/COVER-GALLERY.md)；封面数据流、selector API 和组件职责见 [摄影图库架构](./13-cover-gallery.md)。任何视觉优化均不得删除现有页面模块或削弱已有交互。

- 先建立主次关系，再添加装饰细节。
- 使用标题、眉题、编号、时间、分类标签、细线、缩进、背景层次和留白塑造编辑式节奏。
- 使用摄影、地形线、坐标、建筑线稿、图注和材质纹理建立图像识别度；不得使用动漫、漫画、二次元角色或萌系视觉。
- 卡片不应成为所有内容的唯一呈现方式；列表、时间轴、分栏、横向轨道和版面错位都可使用。
- 悬停、焦点和按下状态要有清楚反馈，并保持键盘可用。
- 动效需控制距离、时长和频率，支持 reduced-motion。

## 开发约定

复用已有组件及设计 tokens。不要用新的局部颜色、字体体系或一组重复的 card wrapper 代替整体设计系统。组件 props 保持明确，视觉状态与数据状态分离。

## 产品边界

不重新引入已确认移除的评论、友链、全站播放列表、CMS 或统计分析模块。随机推荐、外链 OG 卡片等当前未获批准的 UI 能力仍需维护者决策；不要自行实现，也不要把它们描述为已被维护者永久否决。新增或移除功能前，先核对 [产品范围](../PRODUCT-SCOPE.md) 与 [项目状态](../PROJECT-STATUS.md)。
