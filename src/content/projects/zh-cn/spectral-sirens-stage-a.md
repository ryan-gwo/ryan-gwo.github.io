---
title: "用谱标准汽笛推断哈勃常数"
description: "一项用双黑洞模拟目录验证谱标准汽笛二维推断的实验。"
summary: "在双黑洞模拟目录上对比 DeepSets 和数值网格推断，检查覆盖率与后验一致性。"
date: 2026-12-07
dateText: "2026 年 12 月 7 日"
locale: zh-cn
translationKey: spectral-sirens-stage-a
slug: spectral-sirens-stage-a
---

## 用质量尺度估计红移

双黑洞引力波观测可以约束光度距离和探测器参考系质量。由于 $m_{\mathrm{det}}=(1+z)m_{\mathrm{src}}$，源参考系质量分布中的特征尺度可以提供统计意义上的红移信息。结合光度距离，就能研究宇宙膨胀历史。[Ezquiaga 与 Holz（2022）](https://doi.org/10.1103/PhysRevLett.129.061102)。

## 受控模拟

Stage A 同时推断哈勃常数 $H_0$ 和源参考系质量峰位置 $\mu_m$，其余种群参数固定。每份模拟目录有 150 个探测事件。基于 DeepSets 的神经后验估计与分层贝叶斯网格基准采用相同的种群模型、观测核和探测规则。记 $\Lambda=(H_0,\mu_m)$，在探测数 $N$ 固定时，似然为

$$
\mathcal L(\Lambda\mid\mathcal D,N)=
P_{\mathrm{det}}(\Lambda)^{-N}\prod_{i=1}^{N}
p(x_i,\mathrm{det}\mid\Lambda),
$$

其中 $x_i$ 是事件 $i$ 的观测量，$P_{\mathrm{det}}$ 是模型的探测概率。

## 覆盖率与后验一致性

在 1,000 份留出目录中，标称概率为 50%、68% 和 90% 的 $H_0$ 可信区间，经验覆盖率分别为 **49.6%、67.2% 和 90.1%**。在预先选定的 25 份对照目录中，$H_0$ 后验的平均 Wasserstein 距离为网格基准后验标准差的 **0.151 倍**。DeepSets 与网格基准的 68% 区间宽度比的平均值为 **1.010**。

<figure>
  <a href="/assets/projects/spectral-sirens-stage-a/stage-a-coverage.png" target="_blank" rel="noreferrer"><img src="/assets/projects/spectral-sirens-stage-a/stage-a-coverage.png" alt="Stage A 中哈勃常数、源参考系质量峰及联合 TARP 检验的覆盖率曲线。" loading="lazy"></a>
  <figcaption>对角线表示经验覆盖率等于标称概率，阴影表示在标称覆盖率下逐点计算的 95% 二项分布区间。点击图片可查看原图。</figcaption>
</figure>

这些检查验证了所用模拟器与先验下的二维推断。若用观测目录推断哈勃常数，还需要用数据检验观测模型和选择模型，并考虑种群随红移的演化。
