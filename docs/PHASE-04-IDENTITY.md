# Phase 04 · Rocky Babcock 的个人视觉标识

> 后续更新见 [Phase 04 首页内页重排](./PHASE-04-JOURNAL.md)。下文和截图记录第一次迭代。
2026-12-19 · 基线 `2e9666d` · [线上首页](https://imrocky.cv/)

![桌面首页，马特洪峰暮色，摄影 Sam Ferrara](./design/phase-04/desktop.jpg)

## 设计取舍

之前的细线标记在手机和标签页上很难辨认。首页、侧栏和导航又反复出现不同的站名写法。现在导航保留 Rocky Blog，首页以 Rocky Babcock 署名。姓氏使用现有 Cormorant Garamond 斜体，铜色句点与归档入口的小太阳呼应。侧栏的姓名链接到对应语言的 About，文章正文和作者字段保持原样。

实心 RB 由一组共用的矢量轮廓绘制，R 的斜腿落到 B 的基线以下。小屏导航只显示字标，保留完整链接名称。文章末尾使用带山脊和太阳的印记，页脚用原创线稿收尾。图形只作装饰，不截获键盘焦点。

![页脚山脊线稿与索引](./design/phase-04/footer.jpg)

## 摄影与交互

沿用已核验的本地摄影图库。开场照片、预加载、署名和分享卡片生成器都经过相同的选择逻辑。三个画面按固定顺序展示，每次进入首页从第一张开始。访客可用按钮、触屏，或在按钮上按左右方向键切换。

| 顺序 | 画面 | 摄影师与原始作品 |
| --- | --- | --- |
| 01 | 马特洪峰暮色 | [Sam Ferrara](https://commons.wikimedia.org/wiki/File:Matterhorn_sunset_2016_(Unsplash).jpg) |
| 02 | 沙丘之海 | [Chiara Ferroni](https://commons.wikimedia.org/wiki/File:Sea_of_dunes_(Unsplash).jpg) |
| 03 | 冰川上的银河 | [Caleb White](https://unsplash.com/photos/landscape-photography-of-mountain-PLfzwAmflos) |

![深色模式下手动选中的第三张照片](./design/phase-04/night.jpg)

- 首次只加载开场照片，备用图片放在 HTML template 中。禁用脚本时仍可见开场照片和来源链接，切换按钮隐藏。
- 新图解码成功后才同步切换画面、计数和来源。较早的请求不会覆盖较新的选择。失败时保留上一张并播报错误。
- 移除跨页面共用的封面持久化标识，以免进入文章后沿用上一页图片。缩减动态效果时，切换沿用全站的瞬时过渡规则。
- 深色主题增加蓝灰遮罩并降低亮度，保留手动选中的画面。首页没有计时器、自动轮播或新增的图片服务。

## 导出与维护

| 变更 | 操作 |
| --- | --- |
| RB 轮廓 | 修改 `src/lib/brand.ts`，运行 `pnpm brand:icons` 输出 SVG、16/32/48 像素 ICO 和 180 像素触屏图标 |
| 首页主图、姓名、域名或标记 | 用 Playwright Chromium 运行 `pnpm brand:share`，检查并提交 [1200 × 630 分享卡](../public/rocky-blog.jpg)。自定义浏览器路径可用 CHROMIUM_PATH |
| 摄影顺序 | 先按[图库规范](./overview/13-cover-gallery.md)核验本地记录，再调整选择层和四语言标题。工具分类选用独立的建筑照片，避免和首图重复 |

两条导出命令都是显式操作。部署直接使用仓库中的成品，不依赖生产环境安装浏览器。

## 验收

[手机首页截图](./design/phase-04/mobile.jpg) · 桌面及移动截图来自本地 Chromium 生产构建。测试包括 320、390、768、993、1280、1440 像素视口。未在实体 iPhone 或 Safari 上验收。

- 320 × 568 日语首页曾因摄影署名换行跳动 7 像素。调整后切换三张图均为 416 像素高。1280 × 720 中文首页的精选标题底边位于 689 像素。
- 通过读者交互测试，包括断图恢复、连点、键盘、触控、进入文章及返回。另有三项适用的封面视口测试通过，桌面端跳过手机工具栏模拟。
- 浅色及深色首页、浅色入门文章各测 390 和 1440 像素，六次 axe-core WCAG 2.0/2.1 A、AA 抽查未报违规。抽查不能代表全站无障碍合规。
- 227 项 Node 测试通过。161 页、18,101 个内部引用未发现缺失目标。四语言内容审计通过。Biome 有六条既有警告。严格 Knip 检查通过。
