---
title: 按钮明明变了，为什么我还想再点一次？
description: 一次点击有两个终点。用一个能在浏览器里跑的小实验，找出「已收到」和「已完成」之间消失的那一帧。
date: '2026-12-28'
link: next-paint
translationKey: next-paint
tags: [前端工程, 交互设计, 补记]
categories:
  - [笔记, 前端]
---

按一下「导出书单」，没动静。手指刚抬起来准备再按，下载已经开始了。

翻开代码，按钮明明在第一行就改成了「正在整理」。加一条日志，控制台也确实打印出了这四个字。问题出在哪儿？

**屏幕漏掉了中间那句话。**

## 把那一帧找回来

把下面这段单独存成 HTML，在前台标签页打开。两个按钮都做一件相当无聊的事，让主线程空转约 350 毫秒。这个数字是为了肉眼看清差别，别把这段空转放进产品里。

```html
<!doctype html>
<meta charset="utf-8">
<button id="now">直接整理</button>
<button id="later">先给反馈</button>
<output aria-live="polite">等待导出</output>

<script>
  const statusLine = document.querySelector('output');
  const buttons = document.querySelectorAll('button');

  function finish() {
    const end = performance.now() + 350;
    while (performance.now() < end) {}
    statusLine.textContent = '整理完毕';
    buttons.forEach(b => b.disabled = false);
  }

  for (const button of buttons) {
    button.onclick = () => {
      buttons.forEach(b => b.disabled = true);
      statusLine.textContent = '正在整理';
      if (button.id === 'now') {
        finish();
      } else {
        requestAnimationFrame(() => setTimeout(finish, 0));
      }
    };
  }
</script>
```

左边的按钮在同一段同步代码里写了两次文字。浏览器有机会画出结果时，第二句已经覆盖了第一句。右边先预约下一次绘制前的回调，再从回调里把计算排进一个新任务，给浏览器留下呈现中间状态的机会。

在 Chromium 和 Firefox 里跑这个小样，点击后每个动画帧的回调里读一次 `output`，去掉重复的读数。左边只读到「整理完毕」，右边先读到「正在整理」再读到「整理完毕」。这可以核对状态变化的顺序，实际送到屏幕的画面还要看录制截图。

可以故意改坏一次。把最后那行改成 `requestAnimationFrame(finish)`。名字里虽然有「帧」，回调却在绘制**之前**执行。最重的一段工作又挡在这帧前面了。

## 在时间线上找三段空隙

2024 年 3 月 12 日，[INP 接替 FID 成为一项核心网页指标](https://web.dev/blog/inp-cwv-march-12)。这篇补记放在那一天。回头看，我觉得最值得留下的是它拆解等待的方式。

打开浏览器开发者工具的 Performance 面板，启用截图，录下两次点击，中间停一秒。沿着每次输入往后看，依次问三个问题。

| 画面停在哪里 | 先检查什么 |
| --- | --- |
| 手指已经按下，处理函数还没开始 | 主线程当时正忙着跑什么 |
| 函数开始了，迟迟没有结束 | 哪段计算必须在本次点击里完成 |
| 函数结束了，画面还没出现 | 样式计算、布局和绘制用了多久 |

这里故意拖长的是第二段。如果真正的瓶颈在第三段，把计算挪出去也救不了一次性塞进页面的几千行表格。

[INP](https://web.dev/articles/inp) 会从一次页面访问里的交互中选出能代表较慢体验的值。一次人为制造的 350 毫秒空转，不能直接当成这个网站的 INP。录制时也别只盯着分数，放大截图，看看「正在整理」有没有出现。

## 亮一下就算快了吗

给第二个按钮也挑个毛病。它能先说「收到」，接下来主线程仍然被占了 350 毫秒。如果这时旁边有个「取消」，你可能按得下去，却等不到它做事。

真的做导出，我会先确认书单有没有被重复提交，给空书单一个直接的结果。数据量小时直接生成文件。大到足以卡住界面时，把可以独立进行的计算移到 Worker，或分批处理，在批次之间检查取消请求。只有文件确实可用，才把按钮改成「下载」。

[延后次要工作](https://web.dev/articles/optimize-inp)能改善第一下的感觉。至于整件事好不好用，我还有一个更喜欢的验收动作。

点下导出，立刻反悔。
