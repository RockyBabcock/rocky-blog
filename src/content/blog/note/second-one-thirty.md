---
title: 洛杉矶的凌晨一点半，来了两次
description: 一张借阅单在 01:50 借出，01:10 归还。用四条模拟日志复现倒拨时钟的那晚，再给数据库选一个能稳定翻页的排序键。
date: '2026-12-31'
link: second-one-thirty
translationKey: second-one-thirty
tags: [后端设计, Python, 工程实践, 补记]
categories:
  - 笔记
---

给后台写一个最小的验收用例。一张借阅单，四条记录，都发生在洛杉矶的 2025 年 11 月 2 日。

| 记录 | 当地时间 | 发生的事 |
| --- | --- | --- |
| A | 01:30 | 读者预约 |
| B | 01:50 | 柜台借出 |
| C | 01:10 | 读者归还 |
| D | 01:30 | 图书上架 |

按屏幕上这一列升序排，第一件事是还书。拿预约时间和上架时间做减法，这本书在外面待了零分钟。

如果你有权改这个页面，先别动排序。给时间那一栏再让出六个字符。

## 多出来的六个字符

A 和 B 的时间后面写上 `-07:00`，C 和 D 写上 `-08:00`。

按 [NIST 列出的美国夏令时规则](https://www.nist.gov/pml/time-and-frequency-division/popular-links/daylight-saving-time-dst)，采用这套规则的地区会在十一月第一个星期日凌晨两点把钟拨回一点。2025 年这一天是 11 月 2 日。洛杉矶的读者把书带出门十分钟，表针就走回了一点。

把四条记录还原到 UTC，依次是 08:30、08:50、09:10 和 09:30。整条借阅流程用了一小时，书在读者手里待了二十分钟。这两个问题各有一对起止事件，不能共用一个叫作「耗时」的字段。

## 让程序重放这一小时

下面从确定的时刻往当地时间转，省得手选哪一次一点半。需要 Python 3.9 以上和可供 `zoneinfo` 使用的时区数据。

```python
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

la = ZoneInfo("America/Los_Angeles")
utc = timezone.utc
ticks = [(8, 30), (8, 50), (9, 10), (9, 30)]
instants = [datetime(2025, 11, 2, h, m, tzinfo=utc) for h, m in ticks]
wall = [t.astimezone(la) for t in instants]

for key, t in zip("ABCD", wall):
    print(key, t.isoformat(timespec="minutes"), t.fold)

assert [t.fold for t in wall] == [0, 0, 1, 1]
assert (wall[2] - wall[1]).total_seconds() == -2400
assert (instants[2] - instants[1]).total_seconds() == 1200
```

最值得停下来的是倒数第二行。已经用了带时区的时间对象，为什么相减还会得到负四十分钟？

这四个当地时间共用同一个 `tzinfo` 对象。按 Python 的 [datetime 减法约定](https://docs.python.org/3/library/datetime.html#datetime-objects)，这种情况下相减会忽略时区调整。你算出的是两次钟面读数的差。要回答读者借了多久，就取回那两个 UTC 时刻再相减。

[fold](https://docs.python.org/3/library/zoneinfo.html#using-zoneinfo) 可以分开回拨前后的两次读数。假如柜台当初只写下了「01:30，洛杉矶」，今天再加一个时区名也找不回是哪一次。那一位信息在采集时就丢了。

## 再翻一页，看看有没有漏书

把上面的例子扩成两台柜机。另一张单 E 恰好也在 09:10 归还。第一页显示 A、B、C，游标只存 09:10。下一页查「晚于 09:10」，E 就从两页之间滑了下去。

我会把用于查询的时间统一存成 UTC 整数微秒，再用唯一且不变的事件编号打破平局。下面是同一份静态事件集里向后翻页的条件，第一屏省略 `WHERE`。

```sql
SELECT event_id, occurred_us, action
FROM loans
WHERE occurred_us > :t
   OR (occurred_us = :t AND event_id > :id)
ORDER BY occurred_us, event_id
LIMIT 3;
```

编号能让顺序稳定，却不能证明哪台柜机先关上了门。要处理离线补传，得另外区分发生时间和接收时间。[游标翻页的那篇笔记](/post/cursor-pagination/)里有一组可以继续改的例子。

回到读者看到的页面。我仍愿意让他看当地的一点半，旁边印着那六个字符。这样一张小票离开数据库，独自躺在口袋里，也说得清这本书是在哪一个清晨借走的。
