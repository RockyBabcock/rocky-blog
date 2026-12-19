# Phase 01 · 构建与内容路由审计

2026-12-19（洛杉矶） · 基线 `297d6fa` · [路由约定](./overview/03-routing.md) · [项目状态](./PROJECT-STATUS.md)

## 结论与处理顺序

| 优先级 | 证据 | 本轮处理与验收 |
| --- | --- | --- |
| P0 可复现构建 | CI 固定 pnpm 10.28.2。基线执行冻结安装报 `ERR_PNPM_OUTDATED_LOCKFILE` | 补入 Cormorant Garamond、JetBrains Mono、Plus Jakarta Sans 三个变量字体的 5.3.1 记录。仅新增 24 行，无其他依赖升级。完整安装和构建以 CI 为准 |
| P1 导航 | 索引和路由已有两篇门槛，PostRow、PostItemCard、ExploreTopics 和文章详情仍直接拼链接 | 共用 TagReference，归档存在时输出链接，其余输出文字。静态参数和链接共用路径规则 |
| P2 内容归属 | `src/content/blog/life/anime/oshi-no-ko-season-2.md` 的 frontmatter 含番剧、观后感、我推的孩子 | 三个标签各出现一次。文章仍可通过正文、分类或搜索被发现。保留原文，内容清理时再核对归属、旧 URL 与站内引用 |
| P2 路径冲突 | `UI/UX` 与 `UI-UX` 都会变为 `ui-ux` | 这是潜在冲突示例。未改已有 URL。新增标签时检查同语言归档参数是否唯一，出现冲突先确定迁移方案 |

## 内容盘点

基线跟踪 583 个文件，其中 src 418 个、public 51 个、docs 44 个、tests 30 个。扫描全部 34 个 Markdown / MDX 源文件，按目录计中文 23、英语 6、日语 4、法语 1。中文包含一篇草稿 `tools/draft-example.md`。

排除草稿后，按路径、link 和 translationKey 调用 `filterPostsByLocaleCore`，再使用 `getAllTags` 和 `getTagsWithArchives` 统计。仅统计集合成员，日期排序不影响结果。以下为源码推导，未计量线上请求或实际 404 次数。

| 语言 | 本语言非草稿 | 中文回退 | 可见文章 | 唯一标签 | 有归档 | 仅文字 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| zh | 22 | 0 | 22 | 36 | 11 | 25 |
| en | 6 | 16 | 22 | 36 | 11 | 25 |
| ja | 4 | 18 | 22 | 36 | 11 | 25 |
| fr | 1 | 21 | 22 | 36 | 11 | 25 |

回退文章仍是中文内容。各语言数量恰好相同，不代表标签名称或翻译覆盖率相同。删除 dist 中的文件不会改变下一次生成结果。

## 回归与后续验收

1. 在干净检出中运行 `pnpm install --frozen-lockfile`、`pnpm lint`、`pnpm knip:strict`、`pnpm check`、`pnpm test`、`pnpm build`。任一失败单独记录，不用离线锁文件检查代替完整构建。
2. 在生产预览中检查根目录及 en、ja、fr 下的标签索引、首页、文章列表和正文。单篇标签可见且不进入 Tab 顺序。多篇标签可键盘进入同语言归档，返回后焦点可用。
3. 用临时内容验证标签从一篇增加到两篇、再回到一篇时，详情路由和链接同步变化。不要为测试提交虚构文章。
4. 后续单独核验构建产物中的内部链接、媒体引用、站点地图和语言镜像。资源清理需覆盖动态导入、图库清单与 Markdown 引用。本文不对未检查的文件作删除建议。

本轮未验证 Vercel、域名跳转、浏览器布局、触控或性能。未改文章、首页模块、阅读功能、语言回退或归档门槛。

## 本地验证记录

- pnpm 10.28.2 的 `install --offline --frozen-lockfile --lockfile-only` 通过。未完成全量依赖安装。
- Biome 2.6.9 只对 BotanicalMarks.astro 和 modal.ts 两处既有格式错误执行格式化。`pnpm lint` 检查 415 个文件，0 错误，6 条既有警告（日期工具、专注样式、动效测试）。
- `pnpm test:index` 的 tsx CLI 在本环境无法创建 IPC 管道。改用 Node 24 加载 tsx 执行 `src/lib/content/*.test.ts`，31 项通过，含 7 项标签测试。该结果不覆盖 Astro 页面渲染。
