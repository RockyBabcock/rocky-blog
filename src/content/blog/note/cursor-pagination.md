---
title: 为什么翻到第二页，又看见了上一篇
description: 在两次请求之间插入一条记录，再删掉一条。用六行数据设计一个能接着读的列表接口，看看游标能保住什么，又会漏掉什么。
date: '2026-12-28'
link: cursor-pagination
translationKey: cursor-pagination
tags: [后端设计, SQLite, API]
categories:
  - 笔记
---

这个博客的文章列表在构建时就分好了页。读者翻到 [第二页](/posts/2/)，拿到的是另一份静态页面。为了给下面的例子找一个真正会动的场景，想象把它换成一家小杂志的投稿箱。有人在审稿，有人在交稿。

编辑刚看完第 4 号稿件，点「下一页」，第一条又是 4 号。

这个问题很适合拿来设计接口。先别管返回值叫 `page` 还是 `cursor`，把两次点击之间发生的事摆在桌上。

## 先让错误发生

开一个空的 SQLite 数据库，下面的语句按顺序执行。为方便推演，`submitted` 是从某个固定时刻起算的分钟数。同一分钟可以交两篇，编号大的排在前面。

```sql
CREATE TABLE inbox (
  id INTEGER PRIMARY KEY,
  submitted INTEGER NOT NULL
);

INSERT INTO inbox (id, submitted) VALUES
  (1, 10), (2, 20), (3, 30),
  (4, 30), (5, 40), (6, 50);

SELECT id, submitted FROM inbox
ORDER BY submitted DESC, id DESC
LIMIT 3;
```

第一页依次是 6、5、4。编辑读到 4 号时，来了 7 号。

```sql
INSERT INTO inbox VALUES (7, 60);

SELECT id FROM inbox
ORDER BY submitted DESC, id DESC
LIMIT 3 OFFSET 3;
```

结果是 4、3、2。新稿件占了队头的位置。数据库忠实地跳过了此刻的前三篇，恰好跳过 7、6、5。它根本不知道编辑读过哪一篇。

反过来想，如果没有新投稿，排在最前面的 6 号被撤回了呢？队伍变成 5、4、3、2、1。跳过三篇，3 号会无声无息地消失。重复的稿件有人抱怨，没见过的那篇，谁会想起来找？

## 书签上要写两个数

编辑知道的最后一件事，是自己读到了第 30 分钟交来的 4 号稿件。把 `(30, 4)` 当作书签，请数据库从这条记录之后开始找。

```sql
CREATE INDEX inbox_order
ON inbox (submitted DESC, id DESC);

SELECT id, submitted FROM inbox
WHERE (submitted, id) < (30, 4)
ORDER BY submitted DESC, id DESC
LIMIT 4;
```

现在得到 3、2、1。两个排序字段都按降序排列，所以往后翻用小于号。[SQLite 对行值的比较](https://www.sqlite.org/rowvalue.html)从左向右。提交时间小于 30 的入选，等于 30 时再看编号是否小于 4。

第三篇和第四篇恰好同一分钟抵达。要是只记时间，写成 `submitted < 30`，3 号又丢了。要是用小于等于，4 号又回来了。**分页的边界得能指向唯一的一行。**

[周报分组](/post/iso-week-year/)里，错配的两个数字能让相隔近一年的文章挤进同一周。这里也一样，得先说清楚哪两个字段合起来才够用。

这个复合索引和遍历顺序相同。可以把 `EXPLAIN QUERY PLAN` 加在查询前，看看自己的数据上数据库选了哪条路径。六行数据只用来核对顺序，谈吞吐量还太早。

## 多拿的那一篇留给谁

接口约定每页三篇，上面却查了四篇。多取一条，是为了在不统计总数的情况下判断还有没有下一页。

假设第一页也按这个规则查。交给应用的是 6、5、4、3，交给编辑的是 6、5、4。返回值可以很朴素。

```json
{
  "items": [6, 5, 4],
  "next": { "submitted": 30, "id": 4 }
}
```

这里有个一行代码就能写出的错误。把整个查询结果的最后一项当成 `next`，下一页就从 3 号之后开始。**游标取最后一条已经交给读者的记录。** 第四条只回答「后面还有吗」。结果不足四条时，`next` 返回 `null`。

真实接口还要固定筛选条件。编辑从「全部」切到「只看未审」，先清掉旧书签。服务端重新应用当前权限和筛选，把经过类型、范围检查的两个值作为查询参数传入。别把客户端发来的字段名直接拼进排序语句。

## 有些列表就该保留页码

现在做最后一次破坏。把看过的 5 号稿件的提交时间改到第 15 分钟，模拟一次重新排序。

```sql
UPDATE inbox SET submitted = 15 WHERE id = 5;

SELECT id FROM inbox
WHERE (submitted, id) < (30, 4)
ORDER BY submitted DESC, id DESC
LIMIT 4;
```

这次是 3、2、5、1。5 号跨过了书签，游标照样会让编辑再看它一遍。需要一份能逐篇核对、数量固定的审稿清单时，我会在开始时保存那批稿件的有序编号，另行处理撤稿。实时投稿箱则保留稳定的排序字段，让刷新承担发现新稿件的任务。

至于这个博客，文章不多，读者还会把某一页的地址发给别人。只要在同一版构建里翻阅，页码就挺好。知道游标怎么写之后，我反而更能讲清楚，为什么这里还留着「第二页」。
