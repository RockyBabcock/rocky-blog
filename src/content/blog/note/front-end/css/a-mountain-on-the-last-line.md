---
title: 标题最后一行，只剩下一个「山」字
description: 同一句话，换行的位置会改变画面的重心。把三份标题放在一张试样里，看普通换行、balance 和 pretty 在什么地方值得用。
date: '2026-12-28'
link: a-mountain-on-the-last-line
translationKey: a-mountain-on-the-last-line
tags: [CSS, 交互设计, 补记]
categories:
  - [笔记, 前端, CSS]
---

给一张傍晚的照片配个标题。

> 雾散以后，才能看见对面的山

第一行从「雾」排到「的」，第二行孤零零一个「山」。要是把它印在一页诗集上，我可能会留着。前面铺了一整行雾，最后才看见山。

可要是它夹在十二张文章卡片中间，旁边两篇都刚好一行，这一个字就会把下面的日期推开，留下大块不知该给谁的空白。

同一个断行，我在两个地方的判断正好相反。

## 用同一句话试三次

2025 年 4 月 8 日，Jen Simmons 在 WebKit 的[排版文章](https://webkit.org/blog/16547/better-typography-with-text-wrap-pretty/)里比较了几种换行策略。那时写的是 Safari Technology Preview。补读这篇文章时，最吸引我的是一张标明文字实际占用宽度的图。

下面是一个可以另存为 HTML 的小样。把窗口拉窄，或者改掉 `--measure`。三条细线都画到栏宽的尽头，方便看清文字在哪儿停下来。

```html
<!doctype html>
<html lang="zh">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { --measure: 12.2em; margin: 24px; }
  h2 {
    font: 400 24px/1.45 serif;
    width: min(100%, var(--measure));
    margin: 4px 0 24px;
    border-bottom: 1px solid #a58b71;
  }
  .balanced { text-wrap: balance; }
  .pretty { text-wrap: pretty; }
</style>
<small>auto</small>
<h2>雾散以后，才能看见对面的山</h2>
<small>balance</small>
<h2 class="balanced">雾散以后，才能看见对面的山</h2>
<small>pretty</small>
<h2 class="pretty">雾散以后，才能看见对面的山</h2>
</html>
```

在这次试排里，字号为 24 像素，栏宽为 `12.2em`，约 293 像素。分别读出每个字落在哪一行，结果有个挺有趣的分歧。

| 浏览器 | 普通换行的末行 | balance 的末行 | pretty 的末行 |
| --- | --- | --- | --- |
| Chromium | 山 | 看见对面的山 | 的山 |
| Firefox | 山 | 看见对面的山 | 山 |

把栏宽收至 270 像素，两个浏览器的普通换行都留下「的山」。放到 330 像素，三种排法都只占一行。这里记录的是这套字体环境下的结果。换一套中文字形，临界点也会跟着动。

先看第二组。`balance` 会尽量让几行文字的长度接近。容器仍旧那么宽，文字却可能只占左边的三分之二。如果图在右边，这段新空出来的距离或许刚好容得下山坡。如果右边还有一个靠边对齐的箭头，箭头可能看起来快要离开标题了。

再看第三组。`pretty` 允许浏览器多花些功夫挑选断行点。不同引擎具体照顾哪些细节，会有差别。两组结果看起来一样也很正常。它没有承诺把每个中文短语完整地留在一起。[MDN 对各个取值的说明](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-wrap)适合拿来核对这些边界。

## 一行半的标题最难处理

假如可以手排，我更想在「以后」的逗号后面停一拍。上半句交代时间，下半句才出现景物。数学上接近对半的位置，却可能把「才能」拆开。

这时我会先改一句文案。把「雾散以后，才能看见对面的山」读成「雾散了，对面的山才露出来」。停顿变了，后一句甚至带出一点动作。要是这不符合作者的口气，就换回去。不能为了填满一个格子，把一个人说话的声音也改了。

必须保留一组短词时，可以把它包在一个小范围的 `span` 里，例如这段独立的标题片段。

```html
<h2>从 <span style="white-space: nowrap">CSS Grid</span> 到印刷网格</h2>
```

这意味着窄栏需要一次容纳整个短词。拿一串包名或很长的产品名照做，就有可能把卡片撑出屏幕。遇到宽度不够的地方，我会先撤掉这项限制。

## 离开设计稿再看一眼

给首页选标题，我会把这张小样换成三条真实稿名。一条短得刚好只有一行，一条多出一两个字，还有一条中间带英文版本号。把它们放到 [主栏和侧栏](/post/container-queries/) 各看一次，再放大字号。先看断行有没有割裂意思，接着看日期和照片之间的空隙，最后才决定要给哪个位置加 `balance`。

我尤其喜欢最后一步。把真实的照片放回去，退远一点，暂时别读字。

如果视线先落在那个「山」上，想一想，这一页到底要人看见什么。
