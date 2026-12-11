---
title: "以譜標準汽笛推斷哈勃常數"
description: "一項以雙黑洞模擬目錄驗證譜標準汽笛二維推斷的實驗。"
summary: "在雙黑洞模擬目錄上比較 DeepSets 與數值網格推斷，檢查涵蓋率與後驗一致性。"
date: 2026-12-07
dateText: "2026 年 12 月 7 日"
locale: zh-hk
translationKey: spectral-sirens-stage-a
slug: spectral-sirens-stage-a
---

## 以質量尺度估計紅移

雙黑洞引力波觀測可約束光度距離和探測器參考系質量。由於 $m_{\mathrm{det}}=(1+z)m_{\mathrm{src}}$，源參考系質量分佈中的特徵尺度可提供統計意義上的紅移資訊。結合光度距離，便能研究宇宙膨脹歷史。[Ezquiaga 與 Holz（2022）](https://doi.org/10.1103/PhysRevLett.129.061102)。

## 受控模擬

Stage A 同時推斷哈勃常數 $H_0$ 和源參考系的質量峰位置 $\mu_m$，其餘族群參數固定。每份模擬目錄有 150 個探測事件。以 DeepSets 為基礎的神經後驗估計與分層貝葉斯網格基準採用相同的族群模型、觀測核和探測規則。記 $\Lambda=(H_0,\mu_m)$，在探測數 $N$ 固定時，似然為

$$
\mathcal L(\Lambda\mid\mathcal D,N)=
P_{\mathrm{det}}(\Lambda)^{-N}\prod_{i=1}^{N}
p(x_i,\mathrm{det}\mid\Lambda),
$$

其中 $x_i$ 是事件 $i$ 的觀測量，$P_{\mathrm{det}}$ 是模型的探測機率。

## 涵蓋率與後驗一致性

在 1,000 份留出目錄中，標稱機率為 50%、68% 和 90% 的 $H_0$ 可信區間，經驗涵蓋率分別為 **49.6%、67.2% 和 90.1%**。在預先選定的 25 份對照目錄中，$H_0$ 後驗的平均 Wasserstein 距離為網格基準後驗標準差的 **0.151 倍**。DeepSets 與網格基準的 68% 區間寬度比的平均值為 **1.010**。

<figure>
  <a href="/assets/projects/spectral-sirens-stage-a/stage-a-coverage.png" target="_blank" rel="noreferrer"><img src="/assets/projects/spectral-sirens-stage-a/stage-a-coverage.png" alt="Stage A 中哈勃常數、源參考系質量峰及聯合 TARP 檢驗的涵蓋率曲線。" loading="lazy"></a>
  <figcaption>對角線表示經驗涵蓋率等於標稱機率，陰影表示在標稱涵蓋率下逐點計算的 95% 二項分佈區間。點選圖片可查看原圖。</figcaption>
</figure>

這些檢查驗證了所用模擬器與先驗下的二維推斷。若以觀測目錄推斷哈勃常數，還須用資料檢驗觀測模型和選擇模型，並考慮族群隨紅移的演化。
