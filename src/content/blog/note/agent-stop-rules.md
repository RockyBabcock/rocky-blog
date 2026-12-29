---
title: 查到第几页，该让 Agent 停下来？
description: 给查稿助手一道只有两个空格的题。让它遇到转载、空结果和最后一次才到的证据，用一段 Python 回放四种结局。
date: '2026-12-28'
link: agent-stop-rules
translationKey: agent-stop-rules
tags: [AI, Python, 工程实践, 补记]
categories:
  - 笔记
---

假如请一个查稿助手核对「以太坊在 2024 年 3 月 13 日升级，相关数据至少可以请求 4096 个 epoch」这句话，第一轮它找到了升级公告。第二轮搜到一篇引述公告的新闻。第三轮发现新闻有中文版。

浏览器里已经打开三个标签页。稿纸上还有一个空。

**4096 写在哪儿？**

2024 年 12 月 19 日，Anthropic 发了 [Building effective agents](https://www.anthropic.com/research/building-effective-agents)。读这篇文章时，我最想在纸上画出来的是循环底部的那条线。程序按预先写好的路径调用工具，和模型根据上一步结果决定接下来去哪儿查，留给开发者的工作很不一样。后一种做法得想好，什么时候还允许它再走一圈。

## 先在纸上留两个空

拿[这篇关于照片和存储期限的笔记](/post/how-long-is-on-chain/)当校样。我希望编辑最后能拿到一张很短的表。

| 要核对的事实 | 可回去复查的位置 |
| --- | --- |
| 主网升级日期 | [以太坊基金会公告](https://blog.ethereum.org/2024/02/27/dencun-mainnet-announcement)中的主网激活时间 |
| 最低请求窗口 | [EIP-4844](https://eips.ethereum.org/EIPS/eip-4844) 参数表里的 `MIN_EPOCHS_FOR_BLOB_SIDECARS_REQUESTS` |

两个空都填上，就可以交稿。一份资料如果足以填两格，读一份就够。反过来，十个网址一起复述第一格，仍然欠第二格。

这也暴露出一个有点尴尬的事实。眼下已经知道要查哪两个页面，直接读取指定段落最省事。真正值得让模型选路的时刻，是编辑只圈了一句存疑的话，手边既没有提案编号，也不知道去哪里找原文。

## 把两次空转和四次调用写进程序

这次先单独测决定停下来的那部分。把搜索器换成事先写好的几种结果，用 Python 3.12 回放。下面的结果是我为这个例子手写的模拟数据。字典里的非空值表示已经过核对、可以填入表格的证据。转载页即使回溯到了同一份原始公告，也只能再交来一遍日期。

```python
required = {"日期", "窗口"}
results = {
    "公告": {"日期": "基金会公告 / 2024-03-13"},
    "转载": {"日期": "基金会公告 / 2024-03-13"},
    "提案": {"窗口": "EIP-4844 / 4096 epochs"},
    "空页": {},
}

def replay(plan, limit=4):
    if limit < 1:
        raise ValueError("至少要允许一次调用")
    evidence = {}
    idle = used = 0
    reason = "计划结束"
    for action in plan:
        used += 1
        new = (required - evidence.keys()) & results[action].keys()
        for item in new:
            evidence[item] = results[action][item]
        idle = 0 if new else idle + 1
        if required == evidence.keys():
            reason = "核完"
            break
        if idle >= 2:
            reason = "连续空转"
            break
        if used == limit:
            reason = "预算用完"
            break
    return reason, used, evidence, sorted(required - evidence.keys())

for script in ("公告 提案 空页", "公告 转载 转载 提案",
               "空页 公告 转载 空页 提案", "空页 公告 转载 提案"):
    status, count, found, missing = replay(script.split())
    print(status, count, missing)

assert replay(["公告", "转载", "提案"], limit=2)[:2] == ("预算用完", 2)
```

这里每走一步都花一次预算。只有之前填不上的格子被填上，连续空转次数才清零。看最后两行，第四次调用恰好踩到边界。

| 回放 | 实际走了几步 | 交还给编辑的状态 |
| --- | ---: | --- |
| 公告、提案、空页 | 2 | 核完，第三页没开 |
| 公告、转载、转载、提案 | 3 | 连续空转，缺窗口 |
| 空页、公告、转载、空页、提案 | 4 | 连续空转，缺窗口，同时花完预算 |
| 空页、公告、转载、提案 | 4 | 核完，最后一次取得的证据有效 |

第三行同时碰到两个限制。为了单独试到预算耗尽，把第二行拿出来执行 `replay(["公告", "转载", "提案"], limit=2)`。这次只空转了一回，程序仍然必须停下，返回已经找到的公告和没填的「窗口」。

## 停早了也要算一笔账

第二行是个失败案例。站在程序外面看，下一页明明就是提案。站在第三步，只知道连续两轮都没得到新东西。

所以「两次」和「四次」只是这场回放里刻意挑的小数。真要调它们，我会找一批有标准出处的旧稿，保持搜索结果顺序不变，分别量两件事。少打开多少页，又有多少本来能核完的稿子提前交还给了人。省下来的几次调用，可能刚好换走了最难查的那个事实。

这段代码还有一个很大的前提。我们已经知道哪些证据可信。现实里，同一份提案的参数表中恰好有两个 4096。只查数字是否出现，第一回就可能把格子填错。编辑得看到参数名、原文位置和单位。两份原文互相冲突时，也要把分歧交回来，不能让先到的结果永久占住那一格。

我喜欢的查稿助手会留下一张有空格的表。第二天接手的人一眼就知道，该从哪个词继续搜。
