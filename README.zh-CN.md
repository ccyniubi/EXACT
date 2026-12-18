<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/identity/cover.png">
    <img src="assets/identity/cover-motion.gif" width="100%" alt="EXACT，测试时自适应中的估计支持不对称性。变色龙捕捉样本后变换颜色。">
  </picture>
</p>

<h1 align="center">EXACT: Estimation–Support Asymmetry<br>in Test-Time Adaptation</h1>

<p align="center">
  Chiyu&nbsp;Chen、Zhengjue&nbsp;Wang、Jianqiao&nbsp;Sun、Xinmiao&nbsp;Wang、Hao&nbsp;Zhang、Jiawei&nbsp;Ma、Bo&nbsp;Chen
</p>

<p align="center">
  <a href="https://ccyniubi.github.io/EXACT/"><img align="center" src="assets/identity/project-page.svg" height="32" alt="Project Page"></a> &nbsp;
  <img align="center" src="https://hits.sh/github.com/ccyniubi/EXACT.svg?label=Visitors&amp;labelColor=52606a&amp;color=176463" height="32" alt="累计浏览量" title="中英文 README 与项目官网的累计浏览量，包含重复访问"> &nbsp;
  <a href="README.md">English</a>
</p>

**模型需要看到多少无标签样本，才能信任它估计出的类别原型？**

EXACT 先用全局统计量校正模型输出的 logits。随着图像陆续到达，它根据类别覆盖判据决定何时构建目标类别原型。特征提取器与分类头始终冻结，推断过程无需目标标签或反向传播。

## 视频概览

https://github.com/user-attachments/assets/f171b476-7708-41e5-9aa5-a2ceb10c4792
