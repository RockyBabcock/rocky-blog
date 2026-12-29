---
title: 把标签打乱，神经网络怎么还能考到 89 分？
description: 给同一张手写数字加几次噪声。用两个隐藏层、五个随机种子，复现一个很会骗人的验证集。
date: '2026-12-28'
link: validation-leakage
translationKey: validation-leakage
tags: [深度学习, AI, Python, 实验]
categories:
  - 笔记
---

假如一张手写的 7 被我随手标成了 2，另一张 7 又被标成了 9，模型还能从中学到什么？

我把一批数字的标签这样打乱，训练了一个小型神经网络。第一次看验证成绩，准确率有 90.33%。换一套题，只有 9.33%。

两次评分用的是**同一组权重**。连测试图片上撒的噪声，分布也一样。

## 先看那张写得很怪的 7

想象一个人写 7 的时候，习惯在横线末端往上挑一点。拿这张纸复印四遍，每张再撒一点橡皮屑。三张给模型练习，剩下一张收进试卷。

现在给这四张纸都贴上错误的答案 2。只要能认出那个往上挑的笔画和周围的细节，模型就有机会答对这道题。明天再请人写一个新的 7，这套办法还能管用吗？

实验里我刻意把这两种题分开。数据来自 scikit-learn 自带的 [digits 手写数字集](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html)，每张图只有 8 × 8 个像素。每类随机取 120 张原图，分成各 60 张的两组。

- 第一组共 600 张。每张生成三份带噪声的训练图，再独立生成一份用来考「见过的原图」。
- 第二组共 600 张。训练期间完全扣下，最后每张加一次噪声，用来考「没见过的原图」。

两套试卷各有 600 张图。训练时用相同的 1,800 张图，先按真实标签训练一次，再换一张打乱的答案表从头训练一次。打乱时按**原图编号**分配新答案，来自同一张原图的四个版本仍然共享答案。这个细节决定了实验能否成立。

## 五组对照，四列分数

每行是一组随机种子下的两次训练。数值为准确率，单位是百分比。

| 种子 | 真标签，同源 | 真标签，新图 | 乱标签，同源 | 乱标签，新图 |
| --- | ---: | ---: | ---: | ---: |
| 0 | 100.00 | 97.17 | 90.33 | 9.33 |
| 1 | 100.00 | 96.33 | 87.67 | 7.33 |
| 2 | 100.00 | 95.00 | 90.17 | 10.50 |
| 3 | 100.00 | 96.33 | 89.33 | 9.83 |
| 4 | 100.00 | 95.83 | 90.17 | 9.67 |
| 平均 | 100.00 | 96.13 | 89.53 | 9.33 |

真正令我警惕的是左半边。100 和 96.13 放在同一张报告里，很容易让人觉得多做几轮数据增强就能把差距填平。右半边给了一个反例。哪怕已经毁掉数字形状和类别之间可靠的对应关系，同源考卷依然可以拿高分。

乱标签在这里充当**负对照**。十个类别均匀瞎猜，预期约为 10%。如果一套验证方法在这种条件下还能给出接近九成的成绩，先去检查训练和验证之间共享了什么。

## 复现实验

下面是生成表格用的完整代码。环境是 Python 3.12、NumPy 2.3.5、scikit-learn 1.8.0 和 threadpoolctl 3.6.0。每个网络有 128 和 64 个单元的两个隐藏层，使用默认的 ReLU 激活和 Adam 优化器。每次 [partial_fit](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.MLPClassifier.html) 遍历一轮训练数据。限制计算线程数，方便在普通电脑上重复运行。

```bash
python -m pip install numpy==2.3.5 scikit-learn==1.8.0 threadpoolctl==3.6.0
```

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.neural_network import MLPClassifier
from threadpoolctl import threadpool_limits

x, y = load_digits(return_X_y=True)
x = x / 16

def trial(seed):
    rng = np.random.default_rng(seed)
    chosen = np.stack([
        rng.choice(np.flatnonzero(y == k), 120, replace=False)
        for k in range(10)
    ])
    seen = chosen[:, :60].flatten()
    new = chosen[:, 60:].flatten()
    assert not np.intersect1d(seen, new).size

    def view(ids):
        noise = rng.normal(0, 0.06, (len(ids), 64))
        return (x[ids] + noise).clip(0, 1)

    train = np.vstack([view(seen) for _ in range(3)])
    siblings, novel = view(seen), view(new)
    scores = []
    for target in (y, rng.permutation(y)):
        net = MLPClassifier((128, 64), random_state=seed,
                            batch_size=100, learning_rate_init=0.003)
        labels = np.tile(target[seen], 3)
        for _ in range(80):
            net.partial_fit(train, labels, classes=np.arange(10))
        scores.extend([net.score(siblings, target[seen]),
                       net.score(novel, target[new])])
    return scores

with threadpool_limits(limits=1):
    result = np.array([trial(s) for s in range(5)])
print((100 * result).round(2))
print((100 * result.mean(axis=0)).round(2))
```

每轮都用新的扰动。`x / 16` 来自数据本身的像素取值范围，没用验证集估计均值和方差。输出最后一行先对未舍入的分数取平均，再保留两位小数。换计算库或硬件时末位可能有差别。

## 换一个问题，换一次切分

这组数字有几个边界。五次抽样会重复用到同一批原图，不能把它们当成五份独立数据集。这次也没有按书写者划分。新图拿到 96.13%，还回答不了「换一个从没来过的人写字，能认出多少」。

要设计一次靠谱的验证，我会先把上线后碰见的那个「新」字补全。

| 要预测的对象 | 切分时要一起移动的样本 |
| --- | --- |
| 一张新原图 | 这张图的全部裁剪、降噪和增强版本 |
| 一位新作者 | 同一作者的所有字迹 |
| 一段新视频 | 同一视频切出来的相邻帧 |

有了这列分组编号，先在原始数据上[按组切分](https://scikit-learn.org/stable/modules/cross_validation.html#cross-validation-iterators-for-grouped-data)，再在训练组里做增强。最后检查两边的组编号交集是否为空。如果手里只有图片，连哪几张是同一张原图裁出来的都不知道，我会先承认这个分数暂时解释不了。

有时候最值得保存的实验产物很小。就是那张记着「这张图从哪儿来」的表。
