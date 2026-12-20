# Phase 04 · 摄影与翻阅

2026-12-20 · [首页](https://imrocky.cv/) · [内容探索](https://imrocky.cv/#home-topics-heading) · [写作时间线](https://imrocky.cv/#home-timeline-heading)

首页沿用宽版、暖纸色和本地摄影。移动指针就能预览，点选才进入文章。翻阅的期数、预览位置与年月筛选都留在读者当前的浏览记录里。阅读进度与收藏仍由浏览器本地保存。

## 七处交互

| 位置 | 可以试的动作 | 实现入口 |
| --- | --- | --- |
| 封面 | 桌面选底片，手机横滑。旧照片缓慢推近，新照片按方向展开，题名和署名依次出现。新图解码完成后才交接画面。 | [HomePlates.astro](../src/components/ui/cover/HomePlates.astro) |
| 精选 | 点缩略图、按左右方向键或轻扫，联动切换图片、标题、导语和收藏。箭头直达文章。 | [FeaturedShowcase.astro](../src/components/home/FeaturedShowcase.astro) |
| 最新文章 | 悬停或聚焦索引行，左侧同步显示摄影与摘要。窄屏点按行内按钮展开，Esc 收起。进度可直接续读。 | [CompactPostRow.astro](../src/components/home/CompactPostRow.astro) |
| 周刊 | 拖动封面，松手时翻到下一期或回弹。也可用期号、箭头和触摸滑动。每期最多选取三个实际二级标题，点击跳到正文对应位置。密码文章不展示目录。 | [SeriesShowcase.astro](../src/components/home/SeriesShowcase.astro) |
| 内容探索 | 鼠标移入就开始翻转，移出合上。光泽随指针移动。触屏点按、键盘操作和全部翻开均保留。 | [topic-prints.ts](../src/lib/topic-prints.ts) |
| 时间线 | 选择年份，悬停或聚焦月份看篇数与字数。点击月份筛选，再点一次看全年。「近期」恢复最近七篇。左右键跳过没有发文的月份。 | [EditorialTimeline.astro](../src/components/home/EditorialTimeline.astro) |
| 两侧页边 | 普通桌面悬停或键盘聚焦可预览，点按打开完整抽屉。左边跟踪当前章节，右边提供续读和最近两份收藏。宽屏直接展示，窄屏保留原入口。 | [PageMargins.astro](../src/components/layout/PageMargins.astro) |

## 数据与动效

- 时间线按站点时区归月，复用归档分组和阅读统计。山脊用各月字数与跨年度最高月的比例定高。曲线连接月度刻度，数值只取刻度上的真实总数。月份没有文章时保留空档。
- [journal-motion.ts](../src/lib/journal-motion.ts) 让每组动画可被下一次操作打断。灵动模式有透视、方向和层次，克制模式短淡入，减弱模式直接显示结果。内容探索的 510 毫秒是翻转时长，鼠标进入没有计时等待。
- [morph-transitions.ts](../src/lib/morph-transitions.ts) 在历史导航准备时记录目标滚动位置，避免退出页面的滚动事件把它覆盖。对可见且同源的照片配对，离屏照片不跨屏飞入。
- 摄影使用现有本地图库与响应式图片管线。没有增加运行时依赖、后台服务或持续播放的装饰动画。

## 验收方式

- `pnpm build` 生成 161 页，`pnpm audit:links` 检查 21,250 处内部引用，缺失 0。`pnpm audit:content` 确认四种语言首页各有 14 篇不同的精选和分页文章。另逐一比对 36 个周刊小节链接与生成页的标题 ID。
- [reader.browser.mjs](../tests/site/reader.browser.mjs) 在生产构建上运行，覆盖 320、390、768、993 和 1440 像素。鼠标测试在同一次 pointerenter 事件内读取翻面状态。另检查周刊往返、预览恢复、年月筛选、阅读反馈、左右键、触屏和减弱动效。
- `pnpm check`、`pnpm lint`、`pnpm knip:strict` 检查类型、代码与引用。既有剪贴板兼容提示和六条 lint 警告独立于本轮变更。本地使用 Node 测试运行器加载 tsx，231 项通过。
- 浏览器验证使用 Chromium，触摸由自动化模拟。Safari、实体手机和读屏软件仍需单独验证。
