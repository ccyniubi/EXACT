<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/identity/cover.png">
    <img src="assets/identity/cover-motion.gif" width="100%" alt="EXACT — Estimation–Support Asymmetry in Test-Time Adaptation. A chameleon catches a sample and changes color.">
  </picture>
</p>

<h1 align="center">EXACT: Estimation–Support Asymmetry<br>in Test-Time Adaptation</h1>

<p align="center">
  Chiyu&nbsp;Chen, Zhengjue&nbsp;Wang, Jianqiao&nbsp;Sun, Xinmiao&nbsp;Wang, Hao&nbsp;Zhang, Jiawei&nbsp;Ma, Bo&nbsp;Chen
</p>

<p align="center">
  <a href="https://ccyniubi.github.io/EXACT/"><img align="center" src="assets/identity/project-page.svg" height="32" alt="Project Page"></a> &nbsp;
  <img align="center" src="https://hits.sh/github.com/ccyniubi/EXACT.svg?label=Visitors&amp;labelColor=52606a&amp;color=176463" height="32" alt="Combined page views" title="Total views of both READMEs and the project site, including repeat visits"> &nbsp;
  <a href="README.zh-CN.md">简体中文</a>
</p>

**How many unlabeled observations does a model need before it can trust a class prototype?**

EXACT starts with global logit statistics. As more images arrive, it uses a class coverage rule to decide when to build target prototypes. The feature extractor and classifier stay frozen. Inference requires neither target labels nor backpropagation.

## Video Overview

https://github.com/user-attachments/assets/f171b476-7708-41e5-9aa5-a2ceb10c4792
