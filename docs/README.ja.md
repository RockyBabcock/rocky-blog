# Rocky Blog

**言語：** [中文](../README.md) · [English](./README.en.md) · **日本語**

Rocky Blog は、外部の MuseAI ワークフローが作成する記事を読むことと、コンテンツを発見することを中心にした静的な個人ブログです。**Astro 7、React 19、TypeScript、Tailwind CSS 4** を採用し、静的生成を基本として必要な箇所だけをインタラクティブにしています。デザイン方針は **Cinematic Editorial × Landscape Photography × Contemporary Interface Craft × Tactile Materials**。写真を中心としたアートディレクション、力強い編集的タイポグラフィ、非対称レイアウト、素材感、精密なインタラクションで個性を作ります。

このリポジトリは Rocky Blog として独立して保守されています。上流プロジェクトの説明ではなく、本リポジトリの実装と製品範囲を基準にしてください。

[第2ラウンドの計画と進捗](./ROUND-02.md) · [クイックスタート](../GETTING-STARTED.md) · [製品範囲](./PRODUCT-SCOPE.md) · [アーキテクチャ](./overview/00-overview.md) · [利用ガイド](../src/content/blog/tools/astro-koharu-guide.md)

## デザインとエンジニアリング

技術、日常、そして長期的な学びのためのデジタル出版物。写真によって読書の雰囲気をつくり、編集的なタイポグラフィで情報を整理し、静的アーキテクチャで必要なインタラクションを支えます。

**[公開サイトを見る ↗](https://imrocky.cv/)** · [記事を読む](https://imrocky.cv/post/container-queries/) · [English documentation](./README.en.md)

[![トップページ · 写真による表現と特集](./assets/showcase/round-02-home.jpg)](https://imrocky.cv/)

<table>
  <tr>
    <td width="50%"><a href="https://imrocky.cv/post/container-queries/"><img src="./assets/showcase/phase-06-article.jpg" alt="記事の扉ページ · 写真の出典、目次、導入文" /></a><br /><sub>記事の扉ページ · 写真の出典、目次、導入文</sub></td>
    <td width="50%"><img src="./assets/showcase/phase-06-search.jpg" alt="検索 · 全文検索、プレビュー、該当する節" /><br /><sub>検索 · 全文検索、プレビュー、該当する節</sub></td>
  </tr>
  <tr><td colspan="2"><img src="./assets/showcase/phase-06-folds.jpg" width="720" alt="段落の折り目 · ローカルの抜粋と出典リンク" /><br /><sub>段落の折り目 · ローカルの抜粋と出典リンク</sub></td></tr>
</table>

<sub>トップページと[スマートフォンのダーク表示](./assets/showcase/round-02-mobile.jpg)は 2026-12-26 のローカル本番ビルド、ほかの画像は 2026-12-24 の公開版（`1667a77`）を Chromium で撮影しました。スマートフォン表示はエミュレーションです。写真の出典は各ページおよび [ギャラリーのライセンス記録](./media/COVER-GALLERY.md) を参照してください。</sub>

## 01 · デザインと読書体験

| デザイン上の選択 | 読者が体験できること |
| --- | --- |
| 映画的な写真 × 編集的な組版 | ワイドな写真、非対称の特集、銅色の番号、写真家のクレジットによる統一感。 |
| 発見と続きを読む体験 | 全文検索、該当する節のプレビュー、関連記事、ローカルの読書棚。 |
| 紙の本に着想を得た操作 | 段落の折り目、出典リンク付き引用、コード行選択、章のナビゲーション、読書設定。 |

**読書体験を試す：** [トップページ](https://imrocky.cv/) → [特集記事](https://imrocky.cv/post/container-queries/) → 段落に折り目を付ける → 一覧から原文へ戻る。`/` で全文検索を開けます。

## 02 · エンジニアリングの検証結果

| Phase 06 の検証基準（2026-12-22 UTC） | 結果 |
| --- | ---: |
| ユニットテスト | 249 件成功 |
| 静的ビルド | 161 ページ |
| 内部参照のチェック | 22,731 件、欠落 0 件 |
| UI 言語 | 4 言語（中国語・英語・日本語・フランス語） |
| 本番デプロイ | Vercel READY |

[プロジェクトの状態](./PROJECT-STATUS.md) に記録されたリリース時点の結果であり、現在のリアルタイムテスト結果ではありません。[リリースコミット](https://github.com/RockyBabcock/rocky-blog/commit/1667a77ec12e2e4c3e85adfce768d45ebaf5f276) · [CI の記録](https://github.com/RockyBabcock/rocky-blog/actions/runs/50965341891)。生成ページ数は独立した記事数や翻訳数とは異なり、すべての記事の翻訳を保証するものではありません。

**アーキテクチャ：** Markdown / MDX（MuseAI） → コンテンツスキーマとビルド検証 → Astro の静的 HTML / Pagefind インデックス → 必要な箇所での React とブラウザー内の状態保存 → Vercel で静的配信。ランタイムデータベース、ユーザーアカウント、読書履歴のクラウド同期はありません。[アーキテクチャ概要](./overview/00-overview.md) を参照してください。

## 主な機能

- **コンテンツ構成：** トップページの特集、新着記事、シリーズ / 週刊、カテゴリー、タグ、アーカイブ、タイムライン、ページネーション。
- **読書体験：** ライト / ダークテーマ、読書設定、読書進捗、目次、集中モード、ローカル読書履歴、続きを読む導線。
- **コンテンツ検索：** Pagefind による静的全文検索、コマンドパレット、サイト内ナビゲーション。
- [関連記事と続きを読む機能](./PHASE-05-DISCOVERY.md#phase-052) では、記事の末尾に写真と共通のタグやカテゴリーを表示します。読書棚では保存していない記事も前回の節から再開でき、5 分以内で読める記事の絞り込みや最近読んだ順での並べ替えができます。
- [記事を読む](./PHASE-05-DISCOVERY.md#phase-053) では、表紙から関連記事の写真をめくれます。`Shift+F` で集中モードに切り替えると、目次から章を選べます。コードは最初と最後の行番号を選んで範囲をコピーできます。
- [段落の折り目](./PHASE-06-READING.md) は、段落の右端を押すと付けられます。記事のツールバー、文末、集中モードから読み返したり、出典リンク付きで引用をコピーしたりできます。印は端末内だけに保存されます。
- [折り目一覧](./PHASE-07-RETURN.md) では、複数の記事に付けた印を[読書棚](https://imrocky.cv/ja/shelf/#passages)から開き、元の段落に戻れます。巻頭では随筆と技術記事を選べます。長いトップ記事には章へのリンクがあります。
- 「全体を表示」で写真全体を開き、矢印キーかサムネイルで切り替えます。閉じると最後に見た写真が表紙に残ります。特集の写真上にある矢印で記事を切り替えられます。
- [表紙をめくる](./PHASE-07-RETURN.md#prints)には写真を横にドラッグします。元の位置に戻すと選択を取り消せます。週刊は左下の折り目で号を切り替え、表紙から本文を開けます。
- [本文を読み返す](./PHASE-07-RETURN.md#reading)には、記事末尾の山並みをドラッグするか、左右の矢印キーで章を選びます。「本文に戻る」で該当箇所に移動します。見出しのないエッセイは段落ごとに選べます。
- [カテゴリー、タグ、月から記事を探す](./PHASE-07-RETURN.md#discovery)。カテゴリーの写真を左右にスワイプして記事をめくり、件数から一覧を開けます。タグは 2 つまで組み合わせられます。アーカイブで「5 分以内」に絞ると、カレンダーの写真と件数も切り替わります。
- [元の写真に戻る](./PHASE-07-RETURN.md#cinema)。ホーム、カテゴリー、タグ、月別カレンダーから記事を開くと、表紙の左上にしおりが現れます。選択していた記事とスクロール位置に戻れます。
- **パーソナル読書棚：** 記事をブラウザー内に保存し、「未読 / 読書中 / 読了」で絞り込み、検索・並べ替え、グリッド / リスト表示を利用できます。カテゴリーとアーカイブの記事一覧にも、一覧内検索と並べ替えがあります。
- **Markdown：** GFM、Shiki、KaTeX、Mermaid、Infographic、Shoka 形式のコンテナ・タブ・折りたたみ・ルビ・テキスト効果。
- **保護コンテンツ：** 記事全体または一部をビルド時に AES-256-GCM で暗号化します。サーバー側のアクセス制御ではありません。詳細は[セキュリティ上の制約](./PRODUCT-SCOPE.md)を参照してください。
- **対応言語：** 中国語（デフォルト）、英語、日本語、フランス語。UI は4言語に対応しますが、すべての記事に翻訳があるとは限りません。
- **SEO と公開：** canonical、Open Graph、hreflang、sitemap、robots、静的ホスティング。
- **ビジュアル：** レスポンシブなエディトリアルレイアウト、ローカルのライセンス確認済み写真ギャラリー、ページ遷移、動きを抑える設定。

アカウント、読書履歴のクラウド同期、コメント、アクセス解析、CMS、サイト全体の音楽プレーヤー、RSS 購読は製品機能に含めません。詳細は[製品範囲](./PRODUCT-SCOPE.md)を確認してください。

## 開発環境

必要なバージョン：

- Node.js `>=22.20.0`
- pnpm `10.28.2`

```bash
git clone https://github.com/RockyBabcock/rocky-blog.git
cd rocky-blog
pnpm install
pnpm dev
```

開発サーバーのデフォルトポートは 3000 です。変更する場合は `BLOG_PORT` を設定してください。

| コマンド | 用途 |
| --- | --- |
| `pnpm dev` | 開発サーバー |
| `pnpm build` | 静的サイトの生成 |
| `pnpm audit:links` | ビルド後に内部リンク、画像、スクリプト、SEO 参照を検査 |
| `pnpm preview` | 本番ビルドのプレビュー |
| `pnpm check` | Astro / TypeScript の検査 |
| `pnpm lint` | Biome の検査 |
| `pnpm test` | コアテスト |
| `pnpm knip` | 未使用ファイル・依存関係の検出 |
| `pnpm generate:lqips` | 低品質画像プレースホルダーの生成 |

## MuseAI コンテンツの取り込み

Rocky Blog の記事は外部の MuseAI ワークフローで作成・翻訳します。このリポジトリには CMS、ブラウザー内エディター、記事管理画面、ローカルエディター連携はありません。Muse は検証済みの Markdown / MDX ファイルと実在する画像などのリソースを納品し、サイト側で schema 検証と静的生成を行います。

まず [Muse コンテンツ規約](./muse/README.md) を確認してください。Frontmatter schema、実際のディレクトリとカテゴリー対応、4言語の配置、対応 Markdown 構文、編集基準、アップロードチェックリスト、新規記事・翻訳・レビュー用 Prompt をまとめています。

コンテンツのルートは `src/content/blog/` です。中国語の原稿はカテゴリー別ディレクトリに置き、翻訳は同じ相対パスを `en/`、`ja/`、`fr/` の下に複製します。サイト名、言語、ナビゲーション、シリーズ、テーマ、モーションは `config/site.yaml` で設定します。

`pnpm build` で `dist/` を生成し、静的ホスティングサービスに公開します。アプリケーションサーバーやデータベースは不要です。

## ドキュメント

- [製品範囲](./PRODUCT-SCOPE.md)
- [フロントエンドデザイン実装 Prompt](./FRONTEND-DESIGN-PROMPT.md)
- [業界横断のインターフェースデザイン研究](./design/INTERFACE-DESIGN-REFERENCE-EXPANSION.md)
- [Editorial デザイン参考と Rocky のスタイルへの適用](./design/EDITORIAL-REFERENCE-AND-ADAPTATION.md)
- [カバー写真ギャラリーとライセンス](./media/COVER-GALLERY.md)
- [Muse コンテンツ規約](./muse/README.md)
- [プロジェクト状況と Agent 引き継ぎ](./PROJECT-STATUS.md)
- [クイックスタート](../GETTING-STARTED.md)
- [アーキテクチャ概要](./overview/00-overview.md)
- [国際化と SEO](./overview/11-i18n-and-seo.md)
- [コントリビューション](../CONTRIBUTING.md)
- [AI Agent 向けガイド](../AGENTS.md) — [Gemini](../GEMINI.md)、[Claude Code](../CLAUDE.md)、[GitHub Copilot](../.github/copilot-instructions.md) からも共通ルールを参照します。

## ライセンス

Rocky Blog は [AGPL-3.0](../LICENSE) で公開されています。再配布や改変版の公開前に、ライセンスと上流由来の表示義務を確認してください。
