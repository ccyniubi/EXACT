<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/identity/cover.png">
    <img src="assets/identity/cover-motion.gif" width="100%" alt="EXACT — Estimation–Support Asymmetry in Test-Time Adaptation. A chameleon catches a sample and changes color.">
  </picture>
</p>

<h1 align="center">EXACT: Estimation–Support Asymmetry<br>in Test-Time Adaptation</h1>

<p align="center">
  Chiyu&nbsp;Chen<sup>1</sup>, Zhengjue&nbsp;Wang<sup>1</sup>, Jianqiao&nbsp;Sun<sup>1</sup>, Xinmiao&nbsp;Wang<sup>1</sup>, Hao&nbsp;Zhang<sup>1*</sup>, Jiawei&nbsp;Ma<sup>2</sup>, Bo&nbsp;Chen<sup>1</sup><br>
  <sup>1</sup> Xidian University &nbsp;·&nbsp; <sup>2</sup> City University of Hong&nbsp;Kong &nbsp;·&nbsp; <sup>*</sup> Corresponding author<br>
  <strong>Published as a conference paper at ICLR 2027</strong>
</p>

<p align="center">
  <a href="https://ccyniubi.github.io/EXACT/"><img align="center" src="assets/identity/project-page.svg" height="32" alt="Project Page"></a> &nbsp;
  <img align="center" src="assets/identity/visitors.svg" height="32" alt="Visitors · GitHub Pages builds" title="Counts successful GitHub Pages builds"> &nbsp;
  <a href="README.zh-CN.md">简体中文</a>
</p>

**How many unlabeled observations does a model need before it can trust a class prototype?**

EXACT starts with global logit statistics. As more images arrive, it uses a class coverage rule to decide when to build target prototypes. The feature extractor and classifier stay frozen. Inference requires neither target labels nor backpropagation.

## Video Overview

<a href="https://ccyniubi.github.io/EXACT/#film"><img src="assets/film/play-1080p.jpg" width="100%" alt="Play the EXACT video in 1080p"></a>
