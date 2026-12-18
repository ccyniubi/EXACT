<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/identity/cover.png">
    <img src="assets/identity/cover-motion.gif" width="100%" alt="EXACT，测试时自适应中的估计支持不对称性。变色龙捕捉样本后变换颜色。">
  </picture>
</p>

<h1 align="center">EXACT: Estimation–Support Asymmetry<br>in Test-Time Adaptation</h1>

<p align="center">
  Chiyu&nbsp;Chen<sup>1</sup>、Zhengjue&nbsp;Wang<sup>1</sup>、Jianqiao&nbsp;Sun<sup>1</sup>、Xinmiao&nbsp;Wang<sup>1</sup>、Hao&nbsp;Zhang<sup>1*</sup>、Jiawei&nbsp;Ma<sup>2</sup>、Bo&nbsp;Chen<sup>1</sup><br>
  <sup>1</sup> 西安电子科技大学 · <sup>2</sup> 香港城市大学 · <sup>*</sup> 通讯作者<br>
  <strong>本文发表于 ICLR 2027</strong>
</p>

<p align="center">
  <a href="https://ccyniubi.github.io/EXACT/"><img align="center" src="assets/identity/project-page.svg" height="32" alt="Project Page"></a> &nbsp;
  <img align="center" src="assets/identity/visitors.svg" height="32" alt="Visitors · GitHub Pages builds" title="统计成功的 GitHub Pages 构建次数"> &nbsp;
  <a href="README.md">English</a>
</p>

**模型需要看到多少无标签样本，才能信任它估计出的类别原型？**

EXACT 先用全局统计量校正模型输出的 logits。随着图像陆续到达，它根据类别覆盖判据决定何时构建目标类别原型。特征提取器与分类头始终冻结，推断过程无需目标标签或反向传播。

## 视频概览

<a href="https://ccyniubi.github.io/EXACT/#film"><img src="assets/film/play-1080p.jpg" width="100%" alt="播放 EXACT 高清视频"></a>
