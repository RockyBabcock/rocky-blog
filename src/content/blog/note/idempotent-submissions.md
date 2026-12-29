---
title: 投稿超时了，再按一次会发出几份？
description: 模拟稿件入库后回信丢失的那一秒。用 Python 和 SQLite 验证重试、回滚、同一个键换稿件，以及消息重复投递的边界。
date: '2026-12-28'
link: idempotent-submissions
translationKey: idempotent-submissions
tags: [后端设计, 分布式系统, SQLite, 补记]
categories:
  - 笔记
---

编辑的收件箱里多出一篇《山背后的湖》。作者的屏幕上写着「发送失败」。

哪一边出了错？

先改一句提示。把「发送失败」换成「尚未确认」。我们只知道在规定的时间内没等到回信。服务器可能还没收到请求，也可能已经给这篇稿件编好了号，正在等作者来查。

## 隔着一条线，两种完全一样的沉默

在 [上一篇分页笔记](/post/cursor-pagination/) 里，我们站在编辑这一边看投稿箱。这次把视线移到另一端。假设作者只按过一次投稿，编辑部用一次数据库事务登记稿件并开出收据。

| 连接断开的位置 | 作者看到的结果 | 数据库中已经有几份 |
| --- | --- | ---: |
| 请求到达之前 | 超时 | 0 |
| 写入后、提交前，事务已回滚 | 超时 | 0 |
| 提交完成后，回信丢失 | 超时 | 1 |

按钮变灰能防手滑。第三行发生以后，用户刷新、换网络，甚至隔天重新打开草稿，服务器仍然要认得这是同一次投稿。

2025 年 10 月 15 日发布的 [Idempotency-Key 第 07 版草案](https://datatracker.ietf.org/doc/html/draft-ietf-httpapi-idempotency-key-header-07)讨论了这个约定。这篇补记按该版本的日期归档。它是一份工作草案，不能假定任意接口收到这个请求头都会照做。

## 把编号给一次投稿

「稿件 17」可以修改，也可以在撤回后重新提交。「周一上午把第 3 版投给编辑部」才是这里需要辨认的那一次操作。

客户端在第一次发送前，为这次操作生成一个唯一的键，连同当时冻结的稿件版本一起保存。重发用旧键。决定发修改稿时，创建一次新的操作。服务端把作者身份和操作范围也考虑进去。这里的表只管投稿，作者身份在真实服务中由服务端根据登录状态确定。

下面把正文简化成一个字符串，把回信简化成稿号。用 Python 3.12 直接运行即可。数据库只存在于这一段程序里。

```python
import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)
db.executescript("""
CREATE TABLE submissions (
    id INTEGER PRIMARY KEY,
    author TEXT NOT NULL,
    request_key TEXT NOT NULL,
    body TEXT NOT NULL,
    UNIQUE (author, request_key)
);
""")

def submit(author, key, body, failure=None):
    db.execute("BEGIN IMMEDIATE")
    try:
        row = db.execute(
            "SELECT id, body FROM submissions "
            "WHERE author = ? AND request_key = ?", (author, key)
        ).fetchone()
        if row is None:
            receipt = db.execute(
                "INSERT INTO submissions(author, request_key, body) "
                "VALUES (?, ?, ?)", (author, key, body)
            ).lastrowid
        else:
            receipt, original = row
            if original != body:
                raise ValueError("同一把键对应了不同的稿件")
        if failure == "before":
            raise TimeoutError("提交前中断")
        db.commit()
    except BaseException:
        db.rollback()
        raise
    if failure == "after":
        raise TimeoutError("提交后回信丢失")
    return receipt

def count():
    return db.execute("SELECT count(*) FROM submissions").fetchone()[0]

for stage in ("before", "after"):
    try:
        submit("A", "k1", "山背后的湖", stage)
    except TimeoutError as error:
        print(error, count())

print("重试拿到", submit("A", "k1", "山背后的湖"), count())
try:
    submit("A", "k1", "修改稿")
except ValueError as error:
    print(error, count())
print("另一位作者", submit("B", "k1", "雪线"), count())
```

这段程序把断线放在两个不同的位置。读输出时，最右边一列是库里实际留下的总篇数。

```text
提交前中断 0
提交后回信丢失 1
重试拿到 1 1
同一把键对应了不同的稿件 1
另一位作者 2 2
```

第五行很重要。两位作者碰巧用了同一个键，后来的那位仍然拿到自己的收据。若只按键查，可能把别人投过稿的事实和稿号一并透露出去。

## 两台机器同时重试呢

演示里，[BEGIN IMMEDIATE](https://www.sqlite.org/lang_transaction.html) 在查询前就申请写事务。连接指向同一个 SQLite 文件时，别的写者要等待，或在超时后收到忙碌错误。唯一约束再把「同一作者、同一次操作」钉在一行上。

这里有意用了一个连接，所以输出只验证了提交前后这两条路径。它没有做网络压测，也不能证明两套各自可写的独立数据库能自动合并请求。把先查再写的逻辑拆到两个服务，中间没有共同的唯一约束，就可能出现两边同时查到空记录、各写一份的情况。

还有一个细节。示例把第一次提交的原文保存在这一行。真实稿件会被编辑修改，甚至删除。要保留重试能力，就得另外保存原始请求的判等依据、第一次的结果和有效期限。重放时还要重新检查访问权限。过了保留期，界面应提供查稿入口，不能无限期承诺按下去绝对不会多一份。

## 第二封邮件从哪儿来

假如保存成功后还要寄一封确认邮件，这个小程序就有了新的缺口。提交完才打算寄信，进程可能恰好在两步之间退出。先寄信再提交，也可能让作者拿着收据去找一篇已经回滚的稿件。

可以把「需要寄出第 1 号确认信」也写进同一个数据库事务，由另一个进程读取待发记录。哪怕服务重启，也还能找到没处理的信。可要是邮件已经发出，进程来不及把它标成已发送，下一轮仍可能再寄一次。能否消掉第二封，还得看下游能不能按同一个投递编号去重。

所以我给这个接口写的保证很短。

**在约定的保留期内，同一作者重试同一次投稿，拿回同一个稿号。**

再往后每多答应一件事，就多找一个地方拔掉网线试试。
