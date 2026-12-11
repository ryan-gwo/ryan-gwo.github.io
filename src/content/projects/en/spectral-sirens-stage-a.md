---
title: "Inferring the Hubble Constant with Spectral Sirens"
description: "A two-parameter simulation benchmark for spectral-siren inference with binary black hole catalogs."
summary: "DeepSets and numerical grid inference are compared on simulated catalogs to test coverage and posterior agreement."
date: 2026-12-07
dateText: "December 7, 2026"
locale: en
translationKey: spectral-sirens-stage-a
slug: spectral-sirens-stage-a
---

## A mass scale as a redshift indicator

Gravitational-wave observations constrain the luminosity distance and detector-frame masses of a binary black hole. Because $m_{\mathrm{det}}=(1+z)m_{\mathrm{src}}$, a feature in the source-frame mass distribution can supply statistical redshift information. Combining that information with luminosity distance probes the expansion history. [Ezquiaga and Holz (2022)](https://doi.org/10.1103/PhysRevLett.129.061102).

## A controlled simulation

Stage A varies the Hubble constant $H_0$ and the source-frame mass peak $\mu_m$, with all other population parameters fixed. Each mock catalog has 150 detections. The DeepSets-based neural posterior estimator and the hierarchical Bayesian reference use the same population model, observation kernel, and detection rule. For $\Lambda=(H_0,\mu_m)$ and a fixed detected count $N$, the likelihood is

$$
\mathcal L(\Lambda\mid\mathcal D,N)=
P_{\mathrm{det}}(\Lambda)^{-N}\prod_{i=1}^{N}
p(x_i,\mathrm{det}\mid\Lambda),
$$

where $x_i$ represents the observations of event $i$ and $P_{\mathrm{det}}$ is the model detection probability.

## Coverage and posterior agreement

Across 1,000 held-out catalogs, nominal $H_0$ credible levels of 50%, 68%, and 90% had empirical coverage of **49.6%, 67.2%, and 90.1%**, respectively. On 25 preselected benchmark catalogs, the mean $H_0$ Wasserstein distance was **0.151** times the grid reference's posterior standard deviation, and the mean ratio of the two methods' 68% interval widths was **1.010** (DeepSets divided by the grid reference).

<figure>
  <a href="/assets/projects/spectral-sirens-stage-a/stage-a-coverage.png" target="_blank" rel="noreferrer"><img src="/assets/projects/spectral-sirens-stage-a/stage-a-coverage.png" alt="Stage A coverage curves for H₀, the source-frame mass peak, and the joint TARP check." loading="lazy"></a>
  <figcaption>The diagonal marks equality between empirical coverage and nominal probability. The shaded region is the pointwise 95% binomial range expected under nominal coverage. Select the figure to see the original at full size.</figcaption>
</figure>

These checks validate the two-parameter inference under the adopted simulator and priors. An inference from observed catalogs requires observation and selection models that are checked against the data and account for population evolution.
