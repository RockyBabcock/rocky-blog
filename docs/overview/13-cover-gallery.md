# 13 — 摄影图库与封面数据流

## 目标与边界

Rocky Blog 的默认封面使用本地摄影图库。图库是维护者管理的项目资源，不是在线图床、公开图片搜索或图片下载产品。

默认封面只从来源记录有效、且优化后的本地图片文件已提交到仓库的摄影作品中选择。没有本地文件的 manifest 记录不会进入运行时图库。访问者浏览页面时，站点不向 Unsplash、Pexels 或 Wikimedia 的 CDN 请求图片。

## 单一数据源与职责

| 文件 / 目录 | 职责 |
| --- | --- |
| `src/lib/media/cover-gallery.json` | 来源、摄影师、许可和核验日期的 manifest |
| `src/lib/media/cover-gallery-core.ts` | 纯函数元数据校验、去重、稳定选择和占位常量 |
| `src/lib/media/cover-gallery.ts` | 发现本地图片、过滤缺失资产并提供运行时选择 API |
| `src/scripts/syncCoverGallery.ts` | 下载原图、校验 provider / host / 尺寸并生成 WebP |
| `src/lib/media/cover-gallery.test.ts` | 来源校验、文件存在性、重复项和稳定分配测试 |
| `public/img/gallery/` | 实际发布使用的本地图片文件 |
| `public/img/gallery/_placeholder.svg` | 无可用本地照片时的原创中性 SVG 占位图 |
| `docs/media/COVER-GALLERY.md` | 授权规则、来源清单与导入步骤 |

**Manifest 不是图片本身。** 即使 JSON 记录完整，只要 `public/img/gallery/<fileName>.webp` 不存在，运行时仍会过滤该记录并使用占位图。

## 数据流

1. 维护者在单张照片的原始作品页核验摄影师、作品、provider、许可标识和潜在第三方权利问题。
2. 把完整 provenance 记录加入 `cover-gallery.json`，不能只写 CDN 地址。
3. 执行 `pnpm gallery:sync`，由同步脚本验证 manifest、下载并转换为本地 WebP。
4. 执行 `pnpm generate:lqips`，生成本地图片的低质量占位数据。
5. `cover-gallery.ts` 使用 `import.meta.glob()` 发现仓库中实际存在的图片文件。
6. `resolveCoverGallery()` 只暴露来源有效、文件存在、ID 与输出文件名不重复的记录。
7. 页面组件使用选择 API 取得本地路径和来源记录；浏览器只请求同源图片路径。

## 统一选择 API

页面组件不得自行读取 manifest、重写 hash、shuffle 封面数组、使用数组下标分配图片或构造远程 CDN URL。

- `getCoverSelectionForKey(key)`：返回 `{ file, entry }`，需要本地路径和摄影师来源时使用；`entry` 在本地图片缺失时为 `undefined`。
- `getCoverForKey(key)`：只返回可渲染的本地路径，适用于不展示摄影来源的卡片。
- `getCoverEntryForKey(key)`：只返回当前本地图库中可用图片的来源记录。
- 选择函数 `selectCoverEntry()` 位于 `cover-gallery-core.ts`，普通内容使用确定性 32 位哈希与雪崩混洗（FNV-1a + Murmur3 finalizer）；相同 key 和相同图库顺序始终选择同一记录，同时降低短 slug 在小样本图库中的同屏碰撞概率。
- 选择 key 必须是稳定内容标识，不能使用随机值、当前时间或可变列表下标。

当前 key 约定：

| 使用位置 | Key |
| --- | --- |
| 文章 Hero / 文章卡片 / 紧凑行书签元数据 / 首页精选 | 文章 slug |
| 分类卡片 | 分类 link / slug |
| 系列封面 | series slug |
| 首页 Hero 与默认 Hero 预加载 | `homepage` |
| 工具/索引页紧凑 Hero | 页面 `title`（与 `<Layout coverTitle>` 对齐） |

图库顺序调整时，稳定 hash 可能改变部分内容的图片分配。首页通过 selectHomePlates() 从已核验的记录中依次选出马特洪峰、沙丘和冰川。缺少某张时自动跳过，三张均缺失时回退到普通选择。工具分类优先使用海岸建筑照片。详见 [Phase 04](../PHASE-04-IDENTITY.md)。

## 组件边界

公开文章通过 `coverAlbum` 复用 `readingChoices` 和 `readingPlate`，按本文、文末选文的顺序用本地文件路径去重。扉页使用后续最多三张低优先级缩略图构成相纸叠放的入口，宽屏靠右，手机上移到左下方。入口保留直达本地封面图的链接，脚本可用时以 `ImageLightbox` 翻阅。影集大图随当前选择加载，摄影来源链接保持独立。整篇加密的文章不开启影集。

- `HomePlates.astro` 为全幅影集提供本地文件路径、题签和出处，底片复用 144 像素 WebP。首页首屏只加载适配当前视口的封面和缩略图，打开影集后才加载全幅文件。
- `Cover.astro`：站点首页、工具索引页与文章 Hero，通过 `getCoverSelectionForKey()` 同时取得图片路径与来源信息；`Layout.astro` 与 `HeadMeta.astro` 使用相同 key 推导首屏 `<link rel="preload">`。
- `SeriesCover.astro`：系列页 Hero，使用相同 API。
- `FeaturedShowcase.astro`：精选主卡和次级卡，按文章 slug 选择。
- `PostList.astro`：负责为文章卡片和紧凑行解析 `coverImage` prop。
- `PostItemCard.astro` 与 `CompactPostRow.astro`：接收上游解析好的 `coverImage`（`PostItemCard` 渲染视觉封面，`CompactPostRow` 采用纯排印瑞士账本行并将 `coverImage` 传给本地书架收藏按钮），不自行决定图片。
- `CategoryCards.astro`：按分类 link 映射到已核验的本地图库 ID。配置新增分类或图库缺图时，按同一 link 稳定选图回退。署名与图片读取同一条记录，交互细节见[摄影目录](../PHASE-04-TOPICS.md)。
- `PhotoCredit.astro`：提供摄影师署名。默认渲染为非交互标记；仅当不处于另一个链接内部时才传入 `link` 与 `sourceUrl`，生成指向原始作品页的链接。

文章 frontmatter 的历史 `cover` 字段仍可能存在于兼容 schema 或旧内容中，但默认封面渲染不再读取它。摄影署名必须避免嵌套交互元素：文章卡片自身已链接到文章，因此卡片内的 `PhotoCredit` 只显示静态摄影师标记；独立 Hero 和未嵌套在链接中的分类卡可将署名链接到 `sourceUrl`。`src/components/common/PhotoCredit.astro` 的 `link` prop 默认为 `false`，不要为了点击署名而在文章卡片链接内再生成 `<a>`。`featuredCategories.image` 与 `featuredSeries.cover` 也不能绕过图库。

分类、标签和月历使用 `readingPlate` 的同一组图片和来源。分类首张使用正文预览图，其他选文初始仅有缩略图。切换后在独立图像上解码大图，成功后只更新对应文章。加载失败保留缩略图，下次选中可以重试。标签与月份只需要缩略图，不预取全部大图。

## 当前图库状态

manifest 目前包含 **26 条摄影记录**：7 条来自 Unsplash（Unsplash License），19 条来自 Wikimedia Commons（CC0 1.0），覆盖山岳湖泊、海岸地貌、森林雾气、沙丘、瀑布、峡谷与当代建筑光影。26 张优化后的本地 WebP 均已提交至 `public/img/gallery/`，并通过 `pnpm gallery:sync` 与 `pnpm generate:lqips` 生成对应的本地图片与 LQIP 数据。每条记录保留摄影师、原始作品页、下载来源、许可链接和核验日期；来源页核验不替代对画面中人物、商标、建筑作品和其他第三方权利的检查。

运行时图库现已由这 26 张同源本地 WebP 驱动，无远程图片 CDN 热链；`_placeholder.svg` 继续保留作为资产缺失时的中性回退。

每张照片的完整来源页、摄影师署名、核验日期及维护要求见 [`docs/media/COVER-GALLERY.md`](../media/COVER-GALLERY.md)。新增照片时仍必须先落盘本地 WebP 再纳入运行时选择，不要把 manifest 记录数当作已入库的图片数。

## 导入与验证

在项目根目录运行：

```bash
pnpm gallery:sync
pnpm generate:lqips
pnpm test:gallery
pnpm check
pnpm build
```

同步完成后，检查新增 WebP 确实存在于 `public/img/gallery/`，目视核验画面和裁切质量，并把二进制与 manifest 一并提交。

如果某个文件下载失败，不要把远程 URL 直接用于页面。应重新检查原始作品页和下载地址；本地文件出现前，运行时继续过滤该项并使用占位图。

## 维护规则

- 不使用动漫、漫画、角色插画、Pinterest repost 或授权不明的图片。
- 不在运行时 hotlink 图片 CDN。
- 不用随机数、shuffle 或列表下标分配文章封面。
- 不在组件中复制选择算法或读取 JSON manifest。
- 不把 SVG placeholder 描述成实景摄影。
- 不把来源元数据条目数描述成已入库图片数。
- 修改字段、选择算法、来源或同步脚本时，必须同步更新本章、`docs/media/COVER-GALLERY.md` 和测试。
