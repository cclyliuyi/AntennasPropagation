# 《天线与电波传播》次世代数字教材 · 章节开发规格说明书

## 第 7 章　微带与平面天线：把天线印在电路板上

> **文档版本**：v1.0　|　**文档性质**：面向实现方（人类工程师或 AI 编码代理）的完整开发规格
> **叙事形态**：器件解剖与工程调谐型（全书目录第三节）——侧重 3D 结构剖面、馈电/几何调参、$S_{11}$ 阻抗匹配与"三大工程难题"的权衡
> **继承关系**：全书底座见样章 Spec 与《00_全书底座增量与各章Spec索引.md》。本文**只写第 7 章增量**；章内编号为局部编号，全局引用写作 `ch07.D3`。
> **本章在全书中的地位**：读者口袋里那部手机的章节。贴片是第 5 章阵列最常用的阵元（$\cos^q\theta$ 模型的来历在这里交代）；本章的"谐振器 + $Q$ 值预算"视角是第 8 章 MIMO 终端设计的前提。

---

## 0. 写给实现方

### 0.1 本章特有铁律

1. **模型分层，逐层声明**：贴片天线没有简单的精确解。本章使用三层工程模型——**传输线模型**（尺寸、谐振频率、边缘电阻）、**腔模模型**（模式场、等效磁流、方向图）、**谐振器电路模型**（$Z_{\mathrm{in}}(f)$、$Q$、带宽、效率、圆极化）。每个沙盒**必须**在图角标明所用模型层，并在 `<KernelPeek>` 中列出该层的有效范围（$h/\lambda_0\lesssim0.05$；单层矩形贴片）。全波仿真数据只在 P2 作为对照出现，**必须**标注来源。
2. **尺寸必须是毫米**：本章所有结构参数的主显示单位是 **mm**（括号内给电尺寸），因为读者下一步就是去画 PCB。基片库（§9.2）中的材料参数**必须**标注"典型标称值，以厂商数据手册为准"。
3. **三大难题各配一个"代价表"**：宽带化、圆极化、小型化每种手段**必须**同时显示它的代价（效率、厚度、轴比带宽、复杂度），不允许只展示好处。
4. **场的画法**：贴片下方的 $E_z$ 分布、四壁等效磁流、方向图均由内核计算；侧视图中弯曲的边缘场线属于"示意"，**必须**带角标，且只允许出现在 7.1 的结构认知图中。

### 0.2 交付物清单（增量）

| 编号 | 交付物 | 优先级 |
|---|---|---|
| DL-1.7 | 第 7 章网页（`content/ch07/`） | P0 |
| DL-2.7 | 内核子模块 `em-kernel/patch`：`tlmodel`、`slots`、`cavity`、`resonator`、`qbudget`、`cp`、`coupled`、`pifa`、`metasurface`；基片库 `substrates.json` | P0（`coupled`、`metasurface` 为 P1） |
| DL-3.7 | 推导脚本 `derivations/ch07/D1–D7.yaml` | P0 |
| DL-4.7 | 沙盒 S0–S7 | S0–S5 为 P0；S6、S7 为 P1 |
| DL-5.7 | AI 第 7 章配置（工具、M1–M9、W1–W3） | P1 |
| DL-6.7 | MC-1~MC-18、SRS-01~12、挑战 C1–C4 | P1 |

---

## 1. 产品定位与设计哲学

### 1.1 北极星体验

> 读者在 45 分钟内，**亲手**为一块指定的电路板算出一片贴片的长和宽，把馈电点拖到 $S_{11}$ 最深的位置，看清它为什么只有百分之一二的带宽——然后在"更宽、更圆、更小"三个方向上各推一把，并说出：**每一把推出去，另一头掉了什么**。

### 1.2 三条认知主线

| 主线键 | 主线 | 核心问题 | 关键概念 |
|---|---|---|---|
| `radiate` | **① 辐射主线**（Why it radiates） | 一片贴在地板上的金属，凭什么辐射？ | 半波谐振器 → 边缘场 → 两条辐射缝 → 腔模与等效磁流 → 方向图 |
| `tune` | **② 调谐主线**（How to feed） | 怎样把它接到 50 Ω 上？带宽为什么这么窄？ | 边缘电阻 → 馈电位置 $\cos^2$ 规律 → 谐振器电路 → $Q$ 值预算 → 带宽与效率 |
| `tradeoff` | **③ 突破主线**（How to push the limits） | 更宽、更圆、更小，各要付什么？ | 多谐振耦合 → 简并模与微扰 → 短路壁与高介电 → 终端天线与超表面 |

### 1.3 本章体验原则（强调）

- **从一块真实的板子出发**：全章贯穿一个"默认设计"——2.45 GHz、FR-4（$\varepsilon_r=4.4$，$h=1.6$ mm）。每节的沙盒默认状态都是这片贴片（$W=37.23$ mm，$L=28.81$ mm），读者在同一个对象上逐节加深认识，最后在 7.W 把它改成能用的产品。
- **"好看的 $S_{11}$"陷阱**：7.3 之后，任何显示 $S_{11}$ 的地方**必须**并排显示辐射效率——FR-4 贴片的 $S_{11}$ 带宽比低损耗基片更宽，却是因为损耗（回声："↩ 3.4：VSWR 好不等于天线好"）。
- **手机是线索**：7.0 的手机爆炸图在 7.5 回归，此时读者能认出里面每一种天线。

---

## 2. 学习目标、先修与范围

### 2.1 学习目标

| 编号 | 目标 | 层级 | 对应评估 |
|---|---|---|---|
| LO1 | 用传输线模型由 $f_0,\varepsilon_r,h$ 设计矩形贴片的 $W$ 与 $L$，并解释有效介电常数与边缘延伸 | 应用 | MC-1~3，G1，C1 |
| LO2 | 用"双辐射缝"与腔模两种图像解释贴片的辐射机理、辐射边与非辐射边、E/H 面方向图 | 理解/分析 | MC-4~7 |
| LO3 | 运用馈电位置的 $\cos^2$ 规律与谐振器电路模型完成阻抗匹配；比较四种馈电方式 | 应用/评价 | MC-8~10，G2，C2 |
| LO4 | 做 $Q$ 值预算，估算带宽与辐射效率，分析基片厚度、介电常数、损耗角正切的影响 | 分析 | MC-11~13，C3 |
| LO5 | 解释宽带化（多谐振）、圆极化（简并模）、小型化（短路/高介电）的原理与各自代价 | 分析/评价 | MC-14~16，G3，C4 |
| LO6 | 说明 PIFA/IFA、净空区、封装天线与超表面的基本原理及其与前述概念的联系 | 理解 | MC-17~18 |
| LO7 | 针对给定板材与频段完成贴片/平面天线的结构化设计论证 | 创造 | Capstone W1–W3 |

### 2.2 先修知识

- 第 3 章：$S_{11}$、VSWR、$Q$ 与带宽、效率与增益、极化与轴比
- 第 5 章：二元阵、方向图乘积、$\cos^q\theta$ 单元模型；第 6 章：等效原理与面磁流、口径方向图
- 第 4 章：Chu 极限；$\lambda/4$ 单极子与镜像
- 微带线基础：准 TEM 模、有效介电常数（7.1 提供速查浮层）

### 2.3 范围

**包含**：矩形微带贴片的传输线模型与设计公式；辐射缝电导与边缘输入电阻；腔模理论（TM$_{mn}$ 模式、等效磁流、辐射边/非辐射边）；方向图与方向性；四种馈电方式；$\cos^2$ 馈电规律与内嵌匹配；谐振器电路模型；$Q$ 值预算、带宽与效率；表面波（概念与 TE$_1$ 截止）；宽带化（厚基片、叠层/寄生贴片、开槽——原理级）；圆极化（切角、近方形、双馈）；小型化（高介电、短路壁）；PIFA/IFA 与净空区；封装天线（AiP）；超表面与广义斯涅尔定律（入门）。

**不包含**（前向链接）：圆形/环形贴片的贝塞尔函数解；全波分析方法（→ 8.3）；多天线互耦与 MIMO 指标（→ 8.1）；毫米波信道（→ 12.5）；RIS 的链路级分析（→ 12.5）。

---

## 3. 本章科学约定（增量）

### 3.1 坐标与几何

- **地板在 $z=0$，贴片在 $z=h$，口面法线为 $+z$**（与第 5、6 章一致）。贴片**谐振边长 $L$ 沿 $x$**，宽度 $W$ 沿 $y$；贴片占据 $0\le x\le L$，$|y|\le W/2$。
- 主模 TM$_{10}$：$E_z\propto\cos(\pi x/L)$。**辐射边**为 $x=0$ 与 $x=L$ 两条（长 $W$）；**非辐射边**为 $y=\pm W/2$ 两条。
- **E 面为 $xz$ 面，H 面为 $yz$ 面**。$\theta$ 自 $+z$ 起算；只讨论上半空间。
- 馈电点位置 $x_0$：自辐射边 $x=0$ 向内的距离（同轴探针或内嵌微带线）。
- 模式指数顺序：TM$_{mn}$ 中 $m$ 对应 $x$（长 $L$）方向的半波数，$n$ 对应 $y$（宽 $W$）方向。**与 Balanis（TM$^x_{010}$ 记法）的对照写入符号浮层。**

### 3.2 符号增量（`symbols.yaml` 追加）

```yaml
W:        {tex: 'W',            token: geom,   name: 贴片宽度（非谐振边）,   unit: mm, live: state.W}
L:        {tex: 'L',            token: geom,   name: 贴片长度（谐振边）,     unit: mm, live: state.L}
h:        {tex: 'h',            token: geom,   name: 基片厚度,               unit: mm, live: state.h}
eps_r:    {tex: '\varepsilon_r',token: amp,    name: 基片相对介电常数,       live: state.epsR}
eps_eff:  {tex: '\varepsilon_{\mathrm{eff}}', token: amp, name: 有效介电常数, live: kernel.epsEff}
dL:       {tex: '\Delta L',     token: geom,   name: 边缘延伸长度,           unit: mm, live: kernel.dL}
L_e:      {tex: 'L_e',          token: geom,   name: 等效长度 L+2ΔL}
tand:     {tex: '\tan\delta',   token: amp,    name: 损耗角正切,             live: state.tand}
G_1:      {tex: 'G_1',          token: beam,   name: 单缝辐射电导,           unit: S}
G_12:     {tex: 'G_{12}',       token: reactive, name: 两缝互电导,           unit: S}
R_edge:   {tex: 'R_{\mathrm{edge}}', token: beam, name: 边缘输入电阻,        unit: Ω,  live: kernel.Redge}
x_0:      {tex: 'x_0',          token: geom,   name: 馈电点距辐射边距离,     unit: mm, live: state.x0}
f_mn:     {tex: 'f_{mn}',       token: phase,  name: TM_mn 模谐振频率,       unit: GHz}
Q_t:      {tex: 'Q_t',          token: reactive, name: 总品质因数,           live: kernel.Qt}
Q_rad:    {tex: 'Q_{\mathrm{rad}}', token: beam, name: 辐射 Q（含表面波）}
Q_d:      {tex: 'Q_d',          token: reactive, name: 介质损耗 Q = 1/tanδ}
Q_c:      {tex: 'Q_c',          token: reactive, name: 导体损耗 Q}
eta_rad:  {tex: '\eta_{\mathrm{rad}}', token: amp, name: 辐射效率 Q_t/Q_rad, live: kernel.eta}
M_s:      {tex: '\mathbf{M}_s', token: hfield, name: 腔壁等效面磁流}
dPhi:     {tex: '\frac{d\Phi}{dx}', token: phase, name: 超表面相位梯度,      unit: rad/m}
```

### 3.3 标准术语表（增量）

| 中文 | 英文 | 符号 |
|---|---|---|
| 微带贴片天线 | Microstrip Patch Antenna | — |
| 有效介电常数 / 边缘延伸 | Effective Permittivity / Fringing Extension | $\varepsilon_{\mathrm{eff}}$ / $\Delta L$ |
| 辐射边 / 非辐射边 | Radiating / Non-radiating Edge | — |
| 腔模模型 | Cavity Model | — |
| 内嵌馈电 / 探针馈电 | Inset Feed / Probe (Coaxial) Feed | — |
| 邻近耦合 / 口径耦合 | Proximity Coupling / Aperture Coupling | — |
| 表面波 | Surface Wave | — |
| 叠层贴片 / 寄生贴片 | Stacked / Parasitic Patch | — |
| 简并模 | Degenerate Modes | — |
| 平面倒 F 天线 | Planar Inverted-F Antenna | PIFA |
| 净空区 | Keep-out (Clearance) Area | — |
| 封装天线 | Antenna-in-Package | AiP |
| 超表面 / 广义斯涅尔定律 | Metasurface / Generalized Snell's Law | — |

---

## 4. 视觉语言（增量）

- **叠层剖视（本章标准结构视图）**：等轴测爆炸图——地板（`--c-ink` 20% 灰）、基片（`--c-medium-3` 半透明，厚度按真实比例但不小于 4 px）、贴片（`--c-ink` 细描边 + 极浅金属色填充）、馈电结构。可在"装配/爆炸"之间滑动。
- **腔内场 $E_z(x,y)$**：俯视伪彩色——发散色图以 `--c-efield` 为正、`#3B4252`（与样章 S1 的负值色一致）为负、纸色为零；动画为 $\cos\omega t$ 呼吸。
- **等效磁流**：四条边上的 `--c-hfield` 双线箭头（沿用第 6 章规范）；辐射边箭头同向（并排指向同一方向），非辐射边箭头按 $\cos(\pi x/L)$ 变化且两半反向——用箭头长度与方向直接呈现"抵消"。
- **馈电点**：`--c-current` 实心圆 + 十字准星；拖动时沿 $x$ 方向显示一条 $R_{\mathrm{in}}(x_0)$ 的 $\cos^2$ 小曲线作为"地图"。
- **$Q$ 值预算**：横向"损耗条"——三段（辐射 `--c-beam`、介质 `--c-reactive` 斜线、导体 `--c-reactive` 点纹），段长 ∝ $1/Q_i$；总长 ∝ $1/Q_t$ ∝ 带宽；辐射段占比 = 效率。**一张图同时读出带宽与效率**是本章的核心图形。
- **代价表**：三列小图标（带宽 / 效率 / 复杂度）各带上升/下降箭头，颜色一律 `--c-ink`，用箭头方向与粗细传达，不用红绿。

---

## 5. 章节叙事蓝图（逐节分镜）

### 5.0 总览

| 节 | 标题 | 主线 | 核心组件 | 推导 | 门控 | 时长 |
|---|---|---|---|---|---|---|
| 7.0 | 开篇：拆开一部手机 | — | S0 | — | — | 2 min |
| 7.1 | 微带贴片天线：传输线模型与双辐射缝直觉 | ① | S1, S2 | D1, D2 | G1 设计一片 2.45 GHz 贴片 | 9 min |
| 7.2 | 腔模理论与高次模：介质基片内部的驻波图景 | ① | S2 | D4 | — | 6 min |
| 7.3 | 馈电技术与阻抗匹配 | ② | S3, S4 | D3, D5 | G2 把 $S_{11}$ 调到 −20 dB | 10 min |
| 7.4 | 三大工程难题突破：宽带化、圆极化、小型化 | ③ | S5, S6 | D6, D7（前半） | G3 做一个圆极化贴片 | 10 min |
| 7.5 | 终端与前沿平面天线：PIFA/IFA、净空区、AiP 与超表面初探 | ③ | S7 | D7（后半） | — | 6 min |
| 7.W | 工作坊：为一块板子设计天线 | 综合 | AI 画布 + S1/S3/S4/S5 | — | 通关挑战 | 15–30 min |
| 7.R | 本章回顾 | — | 手机爆炸图回归 + 知识图谱 | — | — | 3 min |

---

### 7.0 开篇：拆开一部手机

**分镜**：
1. **全出血英雄画面（S0）**：一部手机的线稿（"示意"角标）。滚动使其沿厚度方向爆炸展开：屏幕、中框、主板、后盖。一行字："**这里面有十几副天线。你一根也看不见。**"
2. 中框上的几段金属条、主板角落的小方块、后盖内侧的一片铜箔依次以 `--c-current` 描边亮起，各附标签（蜂窝主/分集、Wi-Fi/蓝牙、GNSS、NFC、毫米波模组）。
3. 镜头推近其中一个小方块——它变成一片贴在基板上的矩形铜箔，下方的 $E_z$ 伪彩色开始"呼吸"（S2 内核，此处为真实计算）。第二行字："**没有杆、没有锅——一片印出来的铜箔。**"
4. 三张问题卡（7.R 回收）：
   - **一片贴着地的金属，凭什么辐射？**（→ 7.1–7.2）
   - **怎样把它接上电路？为什么它的带宽那么窄？**（→ 7.3）
   - **怎样让它更宽、变圆极化、再缩小一半？**（→ 7.4–7.5）

---

### 7.1 微带贴片天线：传输线模型与双辐射缝直觉

**它解决的问题**：扁平、便宜、能和电路印在同一块板上。

**分镜**：
1. 叠层剖视动画：地板 → 基片 → 贴片。文字："把它看成一段很宽的微带线，两头都开路。长度约半个（介质中的）波长时，它谐振。"
2. **推导 D1**（设计三步：$W$ → $\varepsilon_{\mathrm{eff}}$ → $\Delta L$ → $L$）。
3. **S1 贴片尺寸设计器**：输入 $f_0$、基片（库或自定义）；输出按真实比例绘制的俯视图（旁边放一枚 1 元硬币作参照）与逐步计算读数。
4. **门控 G1：设计一片 2.45 GHz 贴片**——"FR-4（$\varepsilon_r=4.4$，$h=1.6$ mm）。先凭直觉猜一个长度 $L$（拖动），再看公式的答案。"判定分两步：① 记录读者的猜测（不判对错）；② 揭示设计值 $L=28.81$ mm，并对比三个常见错误：自由空间半波 61.2 mm、$\lambda_0/(2\sqrt{\varepsilon_r})=29.17$ mm、忘记边缘延伸 $c/(2f_0\sqrt{\varepsilon_{\mathrm{eff}}})=30.29$ mm。通过条件：读者在 S1 中把 $L$ 调到 $28.81\pm0.3$ mm。旁注："差 0.3 mm，谐振频率就偏约 25 MHz——贴片带宽只有几十兆赫，尺寸精度就是性能。"
5. 文字过渡："它谐振了。可是场被夹在贴片和地板之间——怎么出去？"
6. 侧视图（7.1 唯一的"示意"图）：贴片两端的电场线向外鼓出、弯向地板。两端的电场竖直分量相反，但**水平分量同向**。"把这两条缝看成两根并排的缝隙天线。"
7. **推导 D2**（两条缝 = 二元阵；缝电导 $G_1$、互电导 $G_{12}$；边缘电阻）。回声徽标："↩ 5.1 二元阵""↩ 6.1 口径上的面磁流"。
8. **S2（双缝视图）**：两条辐射缝的等效磁流箭头 + E 面/H 面方向图；读数：方向性 6.08 dBi（默认 FR-4 设计）、边缘输入电阻 321 Ω。
9. **"你可能以为……"卡片（M1、M2）**。
10. **微检 MC-1 ~ MC-5**。

---

### 7.2 腔模理论与高次模：介质基片内部的驻波图景

**它解决的问题**：传输线模型只讲了一个模。贴片下面到底能有哪些场？

**分镜**：
1. 文字："把贴片下方看成一个扁盒子：上下是金属（电壁），四周开口。因为盒子很薄，四周近似为'磁壁'——电场垂直贯穿，磁场平行于侧壁。"
2. **S2 腔模电场/双缝辐射模拟器**（宽幅粘性，本章标志性交互之一）：左为俯视 $E_z(x,y)$ 伪彩色动画 + 四边等效磁流箭头；右上为模式选择器（$m,n\in\{0,1,2\}$）与谐振频率刻度尺；右下为该模式的远场方向图。
3. **推导 D4**（腔模场、谐振频率、等效磁流、辐射边与非辐射边）。
4. 滚动叙事驱动四个状态：
   - TM$_{10}$：沿 $x$ 半个余弦。两条辐射边的磁流同向 → 法线方向相长；两条非辐射边的磁流各自前后半段反向 → 法线方向抵消。
   - TM$_{01}$：场沿 $y$ 变化——"同一片贴片，换个方向谐振"，极化转 90°，频率 1.99 GHz（因为 $W>L$）。
   - TM$_{20}$：沿 $x$ 一个完整余弦，两条辐射边磁流**反向** → 法线方向为零点。"高次模不是没用——它是方向图出问题时的头号嫌疑。"
   - TM$_{11}$：四个象限正负相间。
5. 频率刻度尺读数（默认设计）：$f_{01}=1.99$，$f_{10}=2.45$，$f_{11}=3.16$，$f_{02}=3.99$，$f_{20}=4.90$ GHz。
6. **"你可能以为……"卡片（M3）**："非辐射边不辐射，是因为那里没有场？"——S2 中非辐射边的场其实最强的地方和辐射边一样强；它们不辐射是因为前后两半抵消。
7. 深入抽屉：方形贴片的 TM$_{10}$ 与 TM$_{01}$ 简并——"7.4 的圆极化就靠它们。"
8. **微检 MC-6、MC-7**。

---

### 7.3 馈电技术（微带线、同轴探针、邻近耦合、口径耦合）与阻抗匹配

**它解决的问题**：边缘是 300 Ω，中心是 0 Ω——50 Ω 在哪？

**分镜**：
1. 文字："贴片边缘电压最大、电流为零，输入电阻两三百欧；正中心电压为零。50 欧就在两者之间的某个地方。"
2. **推导 D3**（$\cos^2$ 规律 → 50 Ω 点 → 谐振器电路 → $S_{11}(f)$）。
3. **S3 馈电点位置与 $S_{11}$ 实时调谐仪**（宽幅粘性，本章标志性交互之二）：左为贴片俯视，馈电点可拖动（旁附 $R_{\mathrm{in}}(x_0)$ 的 $\cos^2$ "地图"）；中为 `<SmithS11>`；右为 $|S_{11}|$–频率曲线与读数（谐振频率、最小 $S_{11}$、带宽、**效率**）。
4. **门控 G2：把 $S_{11}$ 调到 −20 dB**——"默认 FR-4 贴片，同轴探针馈电。拖动馈电点，使 2.45 GHz 处 $|S_{11}|\le-20$ dB。"判定：$R_{\mathrm{in}}(x_0)\in[41,61]\ \Omega$（纯阻近似下 −20 dB 对应该区间），即 $x_0\in[10.3,11.1]$ mm（50 Ω 点 $x_0=10.69$ mm）。通过后：史密斯圆图上轨迹恰好穿过圆心；旁注"往中心再挪 1 mm，电阻就从 50 Ω 掉到 27 Ω——所以打样前要留调节余量。"
5. 四种馈电方式的"结构卡"（每张：叠层爆炸图 + 等效电路 + 代价表）：

   | 方式 | 一句话 | 好处 | 代价 |
   |---|---|---|---|
   | 微带线内嵌馈电 | 馈线从边缘切进贴片到 50 Ω 点 | 单层、易加工、易组阵 | 馈线自身辐射；切口扰动方向图 |
   | 同轴探针 | 探针从地板下方穿到贴片 | 位置任意、馈线被地板隔离 | 厚基片时探针电感大；需过孔/焊接 |
   | 邻近耦合 | 贴片与馈线分居两层，电磁耦合 | 带宽可达 10% 以上；无焊点 | 双层对位 |
   | 口径耦合 | 馈线在地板下方，经地板上的缝耦合 | 馈电网络与辐射面完全隔离；适合阵列 | 缝隙背向辐射；多层 |

6. 文字过渡："匹配好了。带宽多少？——只有 2.6%。而且其中一大半，是基片损耗'帮'的忙。"
7. **推导 D5**（$Q$ 值预算 → 带宽与效率）。
8. **S4 厚度—介电常数—带宽—效率权衡台**：核心图形是"损耗条"。体验节拍：
   - FR-4（$\tan\delta=0.02$）：$Q_t=27.3$，带宽 2.59%，效率 **43%**（−3.65 dB）。
   - 换成低损耗基片（$\varepsilon_r=2.2$，$\tan\delta=0.0009$）：效率 92%，带宽反而**变窄**到 1.56%。"$S_{11}$ 变'难看'了，天线变好了。"
   - 把 FR-4 加厚到 3.2 mm：带宽 3.74%，效率 61%。
   - 换高介电基片（$\varepsilon_r=10.2$）：贴片缩到 $19.0\times25.9$ mm，带宽只剩 0.71%。
9. **"你可能以为……"卡片（M4、M5、M6、M8）**。
10. **微检 MC-8 ~ MC-13**。

---

### 7.4 三大工程难题突破：宽带化、圆极化、小型化

**它解决的问题**：贴片的三个先天不足。

**分镜**（三幕，每幕：痛点 → 原理 → 沙盒 → 代价表）：

**第一幕　宽带化**
1. 痛点："2.4 GHz Wi-Fi 需要 3.4% 的带宽，5G 毫米波 n257 频段需要 10.7%。"
2. 原理卡："一个谐振器的带宽被 $Q$ 锁死。办法只有两个：降 $Q$（加厚、降介电常数），或者**再加一个谐振器**。"
3. **S6 宽带化实验台**（P1）：两个耦合谐振器的电路模型。史密斯圆图上，单谐振的一段圆弧变成一个绕圆心的小"环"；$S_{11}$ 曲线由单谷变双谷。读数：单谐振（$Q=40$）1.77% → 耦合后 4.72%。结构对应卡：叠层贴片、共面寄生贴片、U 形槽、E 形贴片——"它们是同一个原理的四种做法。"
4. 代价表：厚度/层数 ↑，表面波与交叉极化 ↑，方向图随频率变化 ↑。

**第二幕　圆极化**
5. 痛点："GNSS 卫星发的是右旋圆极化；接收天线必须也是。"回声徽标："↩ 3.3：等幅、相位差 90°。"
6. **推导 D6**（方形贴片的两个简并模 → 微扰使其分裂 → 在中间频率上恰好等幅、±45° → 圆极化）。
7. **S5 圆极化调谐器**（P0）：左为可编辑的近方形贴片（切角量或长宽比滑块）；中为两个模的谐振曲线与相位曲线；右为嵌入的 `<PolarizationViewer>` 与轴比—频率曲线。
8. **门控 G3：做一个圆极化贴片**——"$Q=40$。调'模式分裂量'，使中心频率处轴比 ≤ 1 dB。"判定：分裂量 $\Delta f/f_0\in[2.2\%,2.8\%]$（理论 $1/Q=2.5\%$）。通过后读数：3 dB 轴比带宽 **0.87%**——"比阻抗带宽（1.77%）窄一半。单馈圆极化贴片是所有天线里对加工误差最敏感的之一。"
9. 代价表：轴比带宽 ≈ $0.35/Q$；双馈 + 90° 电桥可把轴比带宽拉宽，但多一个器件。

**第三幕　小型化**
10. 痛点："手机里留给一副天线的面积常常只有几个平方厘米。"
11. **推导 D7 前半**（高介电常数；短路壁把 $\lambda/2$ 变成 $\lambda/4$）。两种手段的并排动画：贴片缩小（$\varepsilon_r$ 4.4 → 10.2 → 20）与贴片对半切开并在切口处加短路壁。
12. 代价表：回扣 Chu 极限（"↩ 4.6"）——S4 读数：$\varepsilon_r=20$ 的 GNSS 陶瓷贴片（$20.3\times29.4$ mm → 实际常用 $25\times25$ mm 方片）带宽 0.64%。
13. **"你可能以为……"卡片（M7、M9）**。
14. **微检 MC-14 ~ MC-16**。

---

### 7.5 终端与前沿平面天线：PIFA/IFA、手机净空区、封装天线（AiP）与超表面初探

**分镜**（S7 的三个标签页，各配一屏文字）：
1. **PIFA / IFA**：手机爆炸图回归。从 $\lambda/4$ 短路贴片出发：把贴片变窄成一条 → 平面倒 F 天线。"F"的三画：辐射臂、短路脚、馈电脚。S7① 尺寸计算器：$f_0$ → 臂长 + 高度 ≈ $\lambda/4$（2.45 GHz：30.6 mm；900 MHz：83.3 mm → 必须弯折）。**净空区**：天线下方/周围不能铺地——交互：把净空高度从 8 mm 压到 2 mm，读数显示占用体积的 $ka$ 与 Chu 带宽上限同步下降（调用 `wire/chu`）。旁注："全面屏手机里，天线工程师争的就是这几毫米。"
2. **封装天线（AiP）**：28 GHz 时半波长只有 5.35 mm——整个 4×4 阵列（21.4 mm 见方）可以和射频芯片封在一起。S7② 调用第 5 章内核：贴片单元（本章尺寸：$3.05\times3.79$ mm）+ 4×4 / 8×8 阵列，显示扫描方向图与口径上限（17.0 / 23.0 dBi）、±60° 扫描损失 3.61 dB。回声徽标："↩ 5.0 那块凝视天空的平板——它的每个小方块，就是这一章的贴片。"
3. **超表面**：**推导 D7 后半**（相位梯度 → 广义斯涅尔定律）。S7③：一排亚波长单元，每个单元提供可调的反射相位；设置相位台阶，观察反射波束被"拧"向非镜面方向（单元 $\lambda/4$、台阶 60° → 41.8°）。相位量化到 2-bit / 1-bit 时调用第 5 章量化内核。前向徽标："▶ 12.5：把它挂在墙上，就是可重构智能表面（RIS）。"
4. **微检 MC-17、MC-18**。

---

### 7.W 工作坊：为一块板子设计天线

见 §10.7。页面形态：左侧 AI 决策画布（6 节点），右侧随节点切换 S1/S3/S4/S5；底部自动汇总《平面天线设计论证单》（含尺寸图、$Q$ 值损耗条、$S_{11}$ 与效率）。

### 7.R 本章回顾

1. 手机爆炸图第三次出现：点击每副天线，弹出"它用了本章的哪一招"。
2. 回收三个问题；"贴片设计一页纸"（设计公式 + $\cos^2$ 规律 + $Q$ 值预算 + 三难题代价表，可导出）。
3. 知识图谱全屏；SRS-01~12 一键加入。

---

## 6. 本章知识图谱

### 6.1 节点（`kg_nodes.json`）

```json
[
  {"id":"ext.ch03.q","label":"Q 值与带宽","type":"external","ref":"ch03.c.bandwidth"},
  {"id":"ext.ch03.eff","label":"辐射效率与增益","type":"external","ref":"ch03.c.efficiency"},
  {"id":"ext.ch03.pol","label":"圆极化与轴比","type":"external","ref":"ch03.c.polellipse"},
  {"id":"ext.ch05.af2","label":"二元阵","type":"external","ref":"ch05.c.af2"},
  {"id":"ext.ch06.equiv","label":"等效面磁流","type":"external","ref":"ch06.c.equivalence"},
  {"id":"ext.ch04.chu","label":"Chu 极限","type":"external","ref":"ch04.c.chu"},
  {"id":"ext.ch04.mono","label":"λ/4 单极子与镜像","type":"external","ref":"ch04.c.monopole"},
  {"id":"ext.msline","label":"微带线与有效介电常数","type":"external","chapter":"先修"},

  {"id":"c.tlmodel","label":"传输线模型与设计公式","type":"method","section":"7.1","derivation":"D1","sandbox":"S1"},
  {"id":"c.fringe","label":"边缘场与边缘延伸 ΔL","type":"concept","section":"7.1","derivation":"D1"},
  {"id":"c.twoslot","label":"双辐射缝模型","type":"concept","section":"7.1","derivation":"D2","sandbox":"S2"},
  {"id":"c.redge","label":"缝电导与边缘输入电阻","type":"theorem","section":"7.1","derivation":"D2"},
  {"id":"c.cavity","label":"腔模与 TM_mn 模式","type":"theorem","section":"7.2","derivation":"D4","sandbox":"S2"},
  {"id":"c.radedge","label":"辐射边 / 非辐射边","type":"concept","section":"7.2","derivation":"D4"},
  {"id":"c.patchpattern","label":"贴片方向图与方向性","type":"concept","section":"7.1/7.2","sandbox":"S2"},
  {"id":"c.feeds","label":"四种馈电方式","type":"engineering","section":"7.3","sandbox":"S3"},
  {"id":"c.cos2","label":"馈电位置的 cos² 规律","type":"theorem","section":"7.3","derivation":"D3","sandbox":"S3"},
  {"id":"c.resonator","label":"谐振器电路模型与 S11","type":"method","section":"7.3","derivation":"D3"},
  {"id":"c.qbudget","label":"Q 值预算：带宽与效率","type":"theorem","section":"7.3","derivation":"D5","sandbox":"S4"},
  {"id":"c.substrate","label":"基片厚度/介电常数/损耗的影响","type":"engineering","section":"7.3","sandbox":"S4"},
  {"id":"c.surfwave","label":"表面波","type":"concept","section":"7.3"},
  {"id":"c.broadband","label":"宽带化：多谐振耦合","type":"method","section":"7.4","sandbox":"S6"},
  {"id":"c.cp","label":"圆极化：简并模微扰","type":"method","section":"7.4","derivation":"D6","sandbox":"S5"},
  {"id":"c.mini","label":"小型化：高介电与短路壁","type":"method","section":"7.4","derivation":"D7"},
  {"id":"c.pifa","label":"PIFA / IFA 与净空区","type":"engineering","section":"7.5","sandbox":"S7"},
  {"id":"c.aip","label":"封装天线阵列","type":"engineering","section":"7.5","sandbox":"S7"},
  {"id":"c.metasurface","label":"超表面与广义斯涅尔定律","type":"frontier","section":"7.5","derivation":"D7","sandbox":"S7"},

  {"id":"fwd.ch05.elem","label":"作为阵元的贴片（cos^q）","type":"application","ref":"ch05.c.patmult"},
  {"id":"fwd.ch08.mimo","label":"终端多天线与 ECC","type":"application","ref":"ch08.c.ecc"},
  {"id":"fwd.ch08.cem","label":"全波仿真","type":"application","ref":"ch08.c.cem"},
  {"id":"fwd.ch12.ris","label":"RIS 辅助传播","type":"application","ref":"ch12.c.ris"}
]
```

### 6.2 边（`kg_edges.json`）

```json
[
  {"from":"ext.msline","to":"c.tlmodel","type":"prereq"},
  {"from":"c.tlmodel","to":"c.fringe","type":"derives"},
  {"from":"c.fringe","to":"c.twoslot","type":"explains","note":"边缘场 = 辐射缝"},
  {"from":"ext.ch05.af2","to":"c.twoslot","type":"prereq"},
  {"from":"c.twoslot","to":"c.redge","type":"derives"},
  {"from":"ext.ch06.equiv","to":"c.cavity","type":"prereq"},
  {"from":"c.tlmodel","to":"c.cavity","type":"derives","note":"TM10 是其特例"},
  {"from":"c.cavity","to":"c.radedge","type":"derives"},
  {"from":"c.radedge","to":"c.patchpattern","type":"derives"},
  {"from":"c.twoslot","to":"c.patchpattern","type":"derives"},
  {"from":"c.redge","to":"c.cos2","type":"derives"},
  {"from":"c.cavity","to":"c.cos2","type":"explains","note":"电压 ∝ cos(πx/L)"},
  {"from":"c.cos2","to":"c.resonator","type":"derives"},
  {"from":"c.cos2","to":"c.feeds","type":"applies"},
  {"from":"ext.ch03.q","to":"c.qbudget","type":"prereq"},
  {"from":"c.resonator","to":"c.qbudget","type":"derives"},
  {"from":"ext.ch03.eff","to":"c.qbudget","type":"prereq"},
  {"from":"c.qbudget","to":"c.substrate","type":"derives"},
  {"from":"c.substrate","to":"c.surfwave","type":"explains","note":"厚、高介电 → 表面波"},
  {"from":"c.qbudget","to":"c.broadband","type":"tradeoff","note":"Q ↔ 带宽"},
  {"from":"c.resonator","to":"c.broadband","type":"derives","note":"再加一个谐振器"},
  {"from":"c.cavity","to":"c.cp","type":"derives","note":"TM10/TM01 简并"},
  {"from":"ext.ch03.pol","to":"c.cp","type":"prereq"},
  {"from":"c.qbudget","to":"c.cp","type":"tradeoff","note":"轴比带宽 ≈ 0.35/Q"},
  {"from":"c.tlmodel","to":"c.mini","type":"derives"},
  {"from":"ext.ch04.chu","to":"c.mini","type":"tradeoff","note":"尺寸 ↔ 带宽×效率"},
  {"from":"c.mini","to":"c.pifa","type":"derives","note":"短路壁 → λ/4"},
  {"from":"ext.ch04.mono","to":"c.pifa","type":"analogy"},
  {"from":"c.patchpattern","to":"c.aip","type":"applies"},
  {"from":"c.broadband","to":"c.aip","type":"applies"},
  {"from":"c.cavity","to":"c.metasurface","type":"explains","note":"谐振单元的反射相位"},
  {"from":"c.patchpattern","to":"fwd.ch05.elem","type":"forward"},
  {"from":"c.pifa","to":"fwd.ch08.mimo","type":"forward"},
  {"from":"c.cavity","to":"fwd.ch08.cem","type":"forward","note":"模型的边界"},
  {"from":"c.metasurface","to":"fwd.ch12.ris","type":"forward"}
]
```

布局分带：辐射主线左、调谐主线中、突破主线右。

---

## 7. 动态公式推导剧场

组件规格、DSL 与行为见样章 §7.1–7.4。**以下 D1–D7 即正式内容，必须按原样录入。**（编号按首次出现的小节排列：D1、D2 → 7.1；D4 → 7.2；D3、D5 → 7.3；D6、D7 → 7.4–7.5。）

### 7.1 D1　传输线模型：三步定尺寸（§7.1，联动 S1）

```yaml
id: D1
title: 给我频率和板材，还你长和宽
section: "7.1"
sandbox: S1
learning_objectives: [LO1]
steps:
  - id: s1
    depth: core
    tex: |
      \boxed{W=\frac{c}{2f_0}\sqrt{\frac{2}{\varepsilon_r+1}}}
    narration: 第一步，定宽度。宽度不决定谐振频率，但影响辐射效率与输入电阻；这个经验式给出一个辐射良好又不激起横向高次模的宽度。
    highlight: [W, eps_r]
    sandbox_state: {f0: 2.45e9, substrate: FR4, step: 1}
  - id: s2
    depth: core
    tex: |
      \T{ee}{\varepsilon_{\mathrm{eff}}}=\frac{\varepsilon_r+1}{2}+\frac{\varepsilon_r-1}{2}\Big(1+12\frac{h}{W}\Big)^{-1/2}
    narration: 第二步，算有效介电常数。电场大部分在基片里，小部分漏在空气中——波感受到的是介于 1 和 εr 之间的一个折中值。
    highlight: [eps_eff, h]
    sandbox_state: {step: 2}
    why: W/h>1 时的 Hammerstad 近似。FR-4 默认设计：ε_eff=4.081（εr=4.4）。
  - id: s3
    depth: core
    tex: |
      \T{dl}{\Delta L}=0.412\,h\,\frac{(\varepsilon_{\mathrm{eff}}+0.3)\big(\frac Wh+0.264\big)}{(\varepsilon_{\mathrm{eff}}-0.258)\big(\frac Wh+0.8\big)}
    narration: 第三步，边缘延伸。贴片两端的电场向外鼓出一截，电气上贴片比看上去长了 ΔL——大约是半个基片厚度。
    highlight: [dL]
    sandbox_state: {step: 3}
    sandbox_focus: fringe_extension
  - id: s4
    depth: core
    tex: |
      \boxed{L=\frac{c}{2f_0\sqrt{\varepsilon_{\mathrm{eff}}}}-2\,\Delta L}
    narration: 最后：电气长度等于介质中的半波长；物理长度要把两端的延伸扣掉。
    highlight: [L]
    sandbox_state: {step: 4}
    approx: {id: A1, drop: "色散、导体厚度、有限地板、高阶边缘效应", condition: "h/λ₀ ≲ 0.05，W/h > 1；谐振频率精度约 1%–2%", meter: S1}
  - id: s5
    depth: core
    tex: |
      f_0=2.45\ \mathrm{GHz},\ \varepsilon_r=4.4,\ h=1.6\ \mathrm{mm}:\quad
      W=37.23,\ \ \varepsilon_{\mathrm{eff}}=4.081,\ \ \Delta L=0.739,\ \ L=28.81\ \ (\mathrm{mm})
    narration: 默认设计。全章都用这片贴片。
    checkpoint:
      type: mcq
      prompt: 同一频率下把基片换成 εr=10.2，贴片长度大约变为原来的多少？
      options: ["A. 约 0.66 倍", "B. 约 0.43 倍", "C. 不变"]
      answer: A
      feedback: {B: 长度与 √ε_eff 成反比，不是与 ε 成反比。, C: 介质中的波长变短了。}
```

### 7.2 D2　双辐射缝与边缘电阻（§7.1，联动 S2）

```yaml
id: D2
title: 两条缝，一个二元阵
section: "7.1"
sandbox: S2
learning_objectives: [LO2]
steps:
  - id: s1
    depth: core
    tex: |
      \text{缝 1：}\ x=0\qquad\text{缝 2：}\ x=L\qquad\text{每条缝：长}\ W\text{，宽}\approx h
    narration: 把贴片两端的边缘场各看成一条缝：长度是贴片宽度 W，宽度约等于基片厚度。
    sandbox_state: {view: two_slots}
  - id: s2
    depth: core
    tex: |
      E_z(0)=-E_z(L)\ \ \Longrightarrow\ \ \mathbf M_s(0)=\mathbf M_s(L)\quad(\text{同向})
    narration: 半波谐振时两端的竖直电场反相；但两条缝的外法线也相反——负负得正，两条缝的等效磁流方向相同。
    highlight: [M_s]
    sandbox_focus: slot_currents
  - id: s3
    depth: core
    tex: |
      \mathrm{AF}_E(\theta)=\cos\!\Big(\frac{k_0L_e}{2}\sin\theta\Big)
    narration: 两条同相的缝，相距 L_e：这是第 5 章的二元边射阵。在 E 面内，它们的间距小于半个自由空间波长，所以只有一个宽瓣。
  - id: s4
    depth: core
    tex: |
      F_E(\theta)=\cos\!\Big(\frac{k_0L_e}{2}\sin\theta\Big),\qquad
      F_H(\theta)=\cos\theta\cdot\frac{\sin\big(\frac{k_0W}{2}\sin\theta\big)}{\frac{k_0W}{2}\sin\theta}
    narration: E 面由二元阵因子决定；H 面由单条缝沿自身长度的方向图决定——一段长 W 的均匀线源。
    why: 忽略 k₀h 量级的因子 sinc(k₀h·sinθ/2)≈1；地板取无限大，故只在上半空间成立。
    approx: {id: A2, drop: "有限地板的边缘绕射、表面波、基片对缝辐射的影响", condition: "地板 ≳ 贴片四周各外扩 λ₀/4 以上；h≪λ₀", meter: S2}
  - id: s5
    depth: core
    tex: |
      G_1=\frac{1}{120\pi^{2}}\int_0^{\pi}\Big[\frac{\sin\big(\frac{k_0W}{2}\cos\vartheta\big)}{\cos\vartheta}\Big]^{2}\sin^{3}\vartheta\,d\vartheta
    narration: 单条缝的辐射电导：缝上加 1 伏电压辐射多少功率。由缝的方向图积分得到。
    highlight: [G_1]
  - id: s6
    depth: core
    tex: |
      \boxed{R_{\mathrm{edge}}=\frac{1}{2\,(G_1+G_{12})}}
    narration: 从一条辐射边看进去：两条缝的电导并联（另一条经半波长传输线原样变换过来），再加上它们之间的互电导。
    highlight: [R_edge, G_12]
    why: G₁₂ 的被积函数比 G₁ 多一个 J₀(k₀L·sinϑ) 因子。
  - id: s7
    depth: core
    tex: |
      \text{默认设计：}\ G_1=0.97\ \mathrm{mS},\ \ G_{12}=0.59\ \mathrm{mS}\ \ \Rightarrow\ \ R_{\mathrm{edge}}=321\ \Omega
    narration: 边缘电阻三百多欧——远高于 50 欧。直接从边缘馈电是严重失配的。
    checkpoint:
      type: mcq
      prompt: 把贴片加宽（W 增大），边缘输入电阻会怎样？
      options: ["A. 升高", "B. 降低", "C. 不变"]
      answer: B
      feedback: {A: 缝更长，辐射电导更大，电阻是电导的倒数。}
```

### 7.3 D3　馈电位置与谐振器电路（§7.3，联动 S3）

```yaml
id: D3
title: 50 欧在哪里
section: "7.3"
sandbox: S3
learning_objectives: [LO3]
steps:
  - id: s1
    depth: core
    tex: |
      V(x)\ \propto\ \cos\frac{\pi x}{L},\qquad I(x)\ \propto\ \sin\frac{\pi x}{L}
    narration: 沿谐振方向，电压是半个余弦、电流是半个正弦：边缘电压最大、电流为零；正中间电压为零。
    sandbox_state: {show_vi_overlay: true}
  - id: s2
    depth: core
    tex: |
      \boxed{R_{\mathrm{in}}(x_0)=R_{\mathrm{edge}}\cos^{2}\frac{\pi x_0}{L}}
    narration: 同样的辐射功率，在电压较低的位置馈入，看到的电阻就较低——按余弦的平方下降。
    highlight: [x_0, R_edge]
    sandbox_focus: cos2_map
  - id: s3
    depth: core
    tex: |
      R_{\mathrm{in}}=50\ \Omega\ \Longrightarrow\ x_0=\frac{L}{\pi}\arccos\sqrt{\frac{50}{R_{\mathrm{edge}}}}=10.69\ \mathrm{mm}\quad(0.371\,L)
    narration: 默认设计的 50 欧点：离辐射边 10.69 毫米，略多于三分之一长度。
    checkpoint:
      type: numeric
      prompt: 把馈电点放在贴片正中心（x₀=L/2），输入电阻是多少欧？
      answer: 0
      tolerance: 0.5
      feedback: {correct: 中心是电压零点。TM₁₀ 模在这里无法被激励——所以贴片中心可以打一个接地孔而不影响主模。}
  - id: s4
    depth: core
    tex: |
      Z_{\mathrm{in}}(f)=jX_p+\frac{R_{\mathrm{in}}(x_0)}{1+jQ_t\Big(\dfrac{f}{f_0}-\dfrac{f_0}{f}\Big)}
    narration: 谐振频率附近，贴片像一个并联谐振电路；探针自己再串上一小段电感。
    highlight: [Q_t]
    approx: {id: A3, drop: "其他模式的贡献、馈电结构对场的扰动", condition: "单一孤立模式、|f−f₀|/f₀ ≲ 3/Q", meter: S3}
  - id: s5
    depth: detail
    tex: |
      X_p\approx\frac{\eta_0k_0h}{2\pi}\Big[\ln\frac{2}{k\,r_p}-0.5772\Big],\qquad k=k_0\sqrt{\varepsilon_r}
    narration: 探针电感随基片厚度线性增长。1.6 毫米 FR-4 上约 14 欧；加厚到 3.2 毫米就是 27 欧——这是厚基片探针馈电的头号麻烦。
  - id: s6
    depth: core
    tex: |
      \mathrm{FBW}=\frac{s-1}{Q_t\sqrt{s}}\ \xrightarrow{\ s=2\ }\ \frac{1}{\sqrt2\,Q_t}
    narration: 谐振处匹配时，带宽只由总 Q 值决定（第 3 章）。贴片的 Q 是几十，所以带宽只有百分之一二。
```

### 7.4 D4　腔模：贴片下面的驻波（§7.2，联动 S2）

```yaml
id: D4
title: 一个四面开口的扁盒子
section: "7.2"
sandbox: S2
learning_objectives: [LO2]
steps:
  - id: s1
    depth: core
    tex: |
      h\ll\lambda\ \Longrightarrow\ \mathbf E=\hat{\mathbf z}\,E_z(x,y),\qquad\text{上下：电壁}\qquad\text{四周：磁壁}\ \Big(\frac{\partial E_z}{\partial n}=0\Big)
    narration: 基片很薄，电场只有垂直分量、沿厚度不变。上下是金属；四周开口处电流流不出去，近似为磁壁。
    sandbox_state: {mode: [1, 0], view: top}
    approx: {id: A4, drop: "边缘场泄漏（磁壁不完美）、辐射与损耗对场型的影响", condition: "h≪λ；用 L_e、W_e 与 ε_eff 修正后谐振频率可信", meter: S2}
  - id: s2
    depth: core
    tex: |
      E_z=E_0\cos\frac{m\pi x}{L}\cos\frac{n\pi y}{W},\qquad
      \boxed{f_{mn}=\frac{c}{2\sqrt{\varepsilon_r}}\sqrt{\Big(\frac mL\Big)^{2}+\Big(\frac nW\Big)^{2}}}
    narration: 满足这些边界的驻波：两个方向各放整数个半波。每一对 (m, n) 是一个模式，各有各的谐振频率。
    highlight: [f_mn]
    sandbox_focus: mode_selector
  - id: s3
    depth: core
    tex: |
      \mathbf M_s=-2\,\hat{\mathbf n}\times\hat{\mathbf z}E_z\quad(\text{四个侧壁})
    narration: 用第 6 章的等效原理：四周的"缝"上各有一条等效磁流，大小由该处的 E_z 决定。
    highlight: [M_s]
    sandbox_focus: wall_currents
  - id: s4
    depth: core
    tex: |
      \mathrm{TM}_{10}:\quad
      \underbrace{\mathbf M_s\big|_{x=0}=\mathbf M_s\big|_{x=L}}_{\text{辐射边：同向，相长}}\qquad
      \underbrace{\mathbf M_s\big|_{y=\pm W/2}\ \propto\ \cos\frac{\pi x}{L}}_{\text{非辐射边：前后两半反向，相消}}
    narration: 主模：两条辐射边上的磁流处处同向——在法线方向同相叠加。两条非辐射边上的磁流沿边变号，自己和自己抵消。
    sandbox_state: {mode: [1, 0], show_currents: true}
    checkpoint:
      type: mcq
      prompt: TM₂₀ 模（沿 x 一个完整余弦）在法线方向的辐射如何？
      options: ["A. 比 TM₁₀ 更强", "B. 为零", "C. 与 TM₁₀ 相同"]
      answer: B
      feedback: {A: "x=0 与 x=L 处 E_z 同号，外法线相反 → 两条辐射边磁流反向，法线方向相消。", C: 场型不同，方向图完全不同。}
  - id: s5
    depth: core
    tex: |
      L=W:\qquad f_{10}=f_{01}\quad(\text{简并})
    narration: 方形贴片：沿 x 谐振和沿 y 谐振的两个模频率相同、极化正交。7.4 节用它们合成圆极化。
    sandbox_state: {W_equals_L: true}
```

### 7.5 D5　$Q$ 值预算：带宽与效率是同一张图（§7.3，联动 S4）

```yaml
id: D5
title: 能量有四个出口
section: "7.3"
sandbox: S4
learning_objectives: [LO4]
steps:
  - id: s1
    depth: core
    tex: |
      \frac{1}{Q_t}=\underbrace{\frac{1}{Q_{\mathrm{rad}}}}_{\text{辐射}}+\underbrace{\frac{1}{Q_d}}_{\text{介质损耗}}+\underbrace{\frac{1}{Q_c}}_{\text{导体损耗}}+\underbrace{\frac{1}{Q_{sw}}}_{\text{表面波}}
    narration: 腔里的储能每个周期从四个出口流走：辐射到空间、在介质里发热、在铜里发热、沿基片溜走成为表面波。每个出口对应一个 Q。
    highlight: [Q_t, Q_rad, Q_d, Q_c]
    sandbox_focus: loss_bar
  - id: s2
    depth: core
    tex: |
      Q_d=\frac{1}{\tan\delta},\qquad Q_c=h\sqrt{\pi f\mu_0\sigma}
    narration: 介质 Q 只取决于损耗角正切。导体 Q 等于基片厚度除以趋肤深度——基片越薄，铜损越重。
    why: FR-4（tanδ=0.02）Q_d=50；1.6 mm、2.45 GHz、铜：Q_c≈1200。
  - id: s3
    depth: core
    tex: |
      \frac{1}{Q_{\mathrm{rad}}}\approx\sqrt2\times3.77\,\frac{\varepsilon_r-1}{\varepsilon_r^{2}}\cdot\frac{W}{L}\cdot\frac{h}{\lambda_0}
    narration: 辐射 Q（薄基片，含少量表面波）：基片越厚、介电常数越低，场越容易"逃"出去，Q 越低。
    why: 即无耗贴片 VSWR≤2 带宽的 Jackson–Alexopoulos 近似 BW≈3.77(ε_r−1)/ε_r²·(W/L)(h/λ₀)，由 BW=1/(√2Q) 反推。
    approx: {id: A5, drop: "表面波的单独核算、厚基片修正", condition: "h/λ₀ ≲ 0.03（表面波功率占比小）；更厚时见表面波抽屉", meter: S4}
  - id: s4
    depth: core
    tex: |
      \boxed{\mathrm{FBW}=\frac{1}{\sqrt2\,Q_t}},\qquad\boxed{\eta_{\mathrm{rad}}=\frac{Q_t}{Q_{\mathrm{rad}}}}
    narration: 总 Q 决定带宽；辐射这个出口占的比例就是效率。损耗会拓宽带宽——同时吃掉效率。
    highlight: [eta_rad]
    checkpoint:
      type: mcq
      prompt: 两片贴片尺寸相同、S₁₁ 带宽分别是 2.6% 和 1.6%。哪一片是"更好的天线"？
      options: ["A. 带宽宽的那片", "B. 带宽窄的那片", "C. 只看带宽无法判断"]
      answer: C
      feedback: {A: 带宽宽可能只是因为损耗大（FR-4：效率 43%）。, B: 也未必——要看辐射 Q。必须同时看效率。}
  - id: s5
    depth: core
    tex: |
      \begin{array}{l|ccc|cc}
      \text{基片（2.45 GHz）} & Q_{\mathrm{rad}} & Q_d & Q_c & \mathrm{FBW} & \eta_{\mathrm{rad}}\\\hline
      \text{FR-4, }1.6\ \mathrm{mm} & 63 & 50 & 1198 & 2.59\% & 43\%\\
      \text{FR-4, }3.2\ \mathrm{mm} & 31 & 50 & 2397 & 3.74\% & 61\%\\
      \varepsilon_r=2.2,\ 1.575\ \mathrm{mm},\ \tan\delta=0.0009 & 49 & 1111 & 1180 & 1.56\% & 92\%\\
      \varepsilon_r=10.2,\ 1.27\ \mathrm{mm},\ \tan\delta=0.0023 & 150 & 435 & 951 & 0.71\% & 67\%
      \end{array}
    narration: 四种基片放在一起。FR-4 便宜，但一半以上的功率变成了热。
  - id: s6
    depth: detail
    tex: |
      \mathrm{TE}_1\ \text{表面波截止：}\ f_c=\frac{c}{4h\sqrt{\varepsilon_r-1}}
    narration: 基片本身是一块介质波导。TM₀ 表面波没有截止频率，始终存在；基片越厚、介电常数越高，它拿走的功率越多。到了这个频率以上，TE₁ 模也加入。1.6 mm FR-4 的 f_c 是 25.4 GHz。
```

### 7.6 D6　圆极化：让两个模差 90°（§7.4，联动 S5）

```yaml
id: D6
title: 一个馈点，两个模
section: "7.4"
sandbox: S5
learning_objectives: [LO5]
steps:
  - id: s1
    depth: core
    tex: |
      \text{方形贴片：}\ \ \text{模}\ a\ \perp\ \text{模}\ b,\qquad f_a=f_b=f_0
    narration: 方形贴片有两个频率相同、极化正交的模。一个馈点可以同时激励它们——但同频同相，合成的只是斜线极化。
    sandbox_state: {split: 0.0, Q: 40}
  - id: s2
    depth: core
    tex: |
      \text{微扰（切角 / 略呈矩形）：}\quad f_a=f_0\Big(1-\frac{\Delta}{2}\Big),\qquad f_b=f_0\Big(1+\frac{\Delta}{2}\Big)
    narration: 稍微破坏对称性——切掉一对角，或者把一条边拉长一点——两个模的频率就分开了。
    sandbox_state: {split: 0.0125}
  - id: s3
    depth: core
    tex: |
      A_{a,b}(f)\ \propto\ \frac{1}{1+jQ\Big(\dfrac{f}{f_{a,b}}-\dfrac{f_{a,b}}{f}\Big)}
    narration: 每个模都是一个谐振器：低于自己的谐振频率时相位超前，高于时滞后。
    sandbox_focus: phase_curves
  - id: s4
    depth: core
    tex: |
      \text{在}\ f_0:\quad \arg A_a=-\arctan(Q\Delta),\quad \arg A_b=+\arctan(Q\Delta),\quad |A_a|=|A_b|
    narration: 站在两个谐振频率正中间：一个模已经"过了头"、相位滞后；另一个"还没到"、相位超前。两者幅度相等。
  - id: s5
    depth: core
    tex: |
      \arctan(Q\Delta)=45^\circ\ \Longrightarrow\ \boxed{\Delta=\frac{1}{Q}}
    narration: 让各自偏 45°，合起来正好差 90°——圆极化的两个条件同时满足。所需的分裂量就是 1/Q。
    sandbox_state: {split: 0.025}
    checkpoint:
      type: numeric
      prompt: Q=50 的方形贴片，要得到圆极化，两个模的谐振频率应相差百分之几？
      answer: 2
      tolerance: 0.1
      feedback: {correct: "1/Q=2%。对应的切角面积比约为 1/(2Q)=1%，或长宽比 1+1/Q=1.02。"}
  - id: s6
    depth: core
    tex: |
      \frac{\Delta S}{S}=\frac{1}{2Q}\ \ (\text{切角}),\qquad\frac{L}{W}=1+\frac{1}{Q}\ \ (\text{近方形})
    narration: 换成几何量：切掉的面积占百分之一左右，或者长宽差百分之二左右。差之毫厘，轴比就坏了。
  - id: s7
    depth: core
    tex: |
      \mathrm{AR}\le3\ \mathrm{dB}\ \text{带宽}\ \approx\frac{0.35}{Q}
    narration: 偏离中心频率，两个模不再等幅、相位差不再是 90°。3 dB 轴比带宽只有约 0.35/Q——大约是阻抗带宽的一半。
    approx: {id: A6, drop: "两模之间的耦合、馈点位置对两模激励比的影响", condition: "两模等幅激励（馈点在对角线或等效位置）", meter: S5}
```

### 7.7 D7　小型化与超表面（§7.4–7.5，联动 S7）

```yaml
id: D7
title: 对半切开，再把它铺成一面墙
section: "7.4/7.5"
sandbox: S7
learning_objectives: [LO5, LO6]
steps:
  - id: s1
    depth: core
    tex: |
      L\approx\frac{\lambda_0}{2\sqrt{\varepsilon_{\mathrm{eff}}}}\ \ \Longrightarrow\ \ \varepsilon_r\uparrow\ \Rightarrow\ L\downarrow
    narration: 最直接的小型化：提高介电常数。εr 从 4.4 到 20，边长缩到不到一半。
    sandbox_state: {tab: pifa, stage: high_eps}
  - id: s2
    depth: core
    tex: |
      E_z\Big(x=\frac L2\Big)=0\ \ \Longrightarrow\ \ \text{在中线处加短路壁，砍掉一半}\ \ \Longrightarrow\ \ L'=\frac{\lambda_d}{4}
    narration: 第二招：主模的电压在贴片中线上本来就是零。沿中线放一面接地的金属壁，场不受影响——于是另一半可以扔掉。半波贴片变成四分之一波长贴片。
    sandbox_state: {stage: shorting_wall}
    checkpoint:
      type: mcq
      prompt: 四分之一波长短路贴片还剩几条辐射缝？
      options: ["A. 两条", "B. 一条", "C. 没有"]
      answer: B
      feedback: {A: 另一条随被砍掉的那一半一起没了——所以方向性和辐射电导都下降，Q 上升。}
  - id: s3
    depth: core
    tex: |
      \text{PIFA：}\quad L_1+L_2-W_s\approx\frac{\lambda}{4}\qquad\Big(\text{短路壁全宽时}\ L_1\approx\frac{\lambda}{4}\Big)
    narration: 把短路壁收窄成一根短路脚，电流要绕远路，谐振频率进一步降低——这就是平面倒 F 天线。它是装在地板上方的四分之一波长谐振器。
    approx: {id: A7, drop: "地板尺寸、短路脚与馈电脚的寄生参数", condition: "经验估算式，误差可达 10%–20%，须仿真/实测调谐", meter: S7}
  - id: s4
    depth: core
    tex: |
      Q\ \ge\ \frac{1}{(ka_s)^{3}}+\frac{1}{ka_s}
    narration: 无论用哪一招，都逃不出第 4 章的 Chu 极限：占用的体积越小，Q 越高，带宽越窄。
    why: 对贴在地板上的天线，a_s 应取包住天线及其在地板上感应电流主要区域的球半径——这也是"净空区"之所以重要的原因。
  - id: s5
    depth: core
    tex: |
      \text{反射相位}\ \Phi(x)\ \text{随位置变化}\ \ \Longrightarrow\ \ 
      \boxed{\sin\theta_r-\sin\theta_i=\frac{\lambda}{2\pi}\frac{d\Phi}{dx}}
    narration: 换个方向看贴片：把大量亚波长贴片铺成一面墙，让每个单元反射时附加不同的相位。相位沿墙面每前进一段就多转一些——反射波就被"拧"向新的方向。这是广义斯涅尔定律。
    highlight: [dPhi]
    sandbox_state: {tab: metasurface, cell: 0.25, step_deg: 60}
    why: 等价于第 5 章的电扫描：相邻单元相位差 ΔΦ、间距 p 的阵列，波束指向 sinθ=λΔΦ/(2πp)。
  - id: s6
    depth: core
    tex: |
      p=\frac{\lambda}{4},\ \Delta\Phi=60^\circ:\qquad\sin\theta_r=\frac{\lambda}{2\pi}\cdot\frac{\pi/3}{\lambda/4}=\frac23\ \Rightarrow\ \theta_r=41.8^\circ
    narration: 算例：垂直入射的波被反射到 41.8°，而不是原路返回。
```

### 7.8 近似账本（全章汇总，P0）

| ID | 出处 | 丢掉了什么 | 成立条件 | 误差可视化 |
|---|---|---|---|---|
| A1 | D1-s4 | 色散、导体厚度、有限地板 | $h/\lambda_0\lesssim0.05$，$W/h>1$ | S1："模型精度 ±1–2%"色带叠在谐振频率读数上；P2 全波对照点 |
| A2 | D2-s4 | 有限地板绕射、表面波 | 大地板、薄基片 | S2："有限地板"开关显示提示卡（定性：后瓣出现、E 面起伏） |
| A3 | D3-s4 | 邻近模式、馈电扰动 | 单模、窄带 | S3：扫频范围超出 $\pm3/Q$ 时曲线变虚线 |
| A4 | D4-s1 | 不完美磁壁、损耗对场型的影响 | $h\ll\lambda$ | S2：模式频率的"理想磁壁值 / 修正值"并列 |
| A5 | D5-s3 | 表面波单独核算 | $h/\lambda_0\lesssim0.03$ | S4：$h/\lambda_0>0.03$ 时琥珀色提示 + TE$_1$ 截止读数 |
| A6 | D6-s7 | 两模耦合、激励不等幅 | 对称馈电 | S5："激励不平衡"滑块（0–3 dB） |
| A7 | D7-s3 | PIFA 的地板与寄生效应 | 经验式 | S7：读数旁"估算，±15%" |

---

## 8. 交互沙盒规格

通用规格见样章 §8.0。结构视图共用 `<StackupScene>`（Three.js：地板/基片/贴片/馈电的等轴测爆炸图，真实比例，毫米标尺）。

### S0　英雄画面：拆开一部手机（P0，§7.0、§7.5、§7.R）

线稿爆炸动画（SVG，"示意"角标）；末段镜头推近的贴片 $E_z$ 动画由 `patch/cavity` 实时计算（默认设计 TM$_{10}$）。7.R 模式下每副天线可点击，弹出其"身份卡"（类型、频段、本章对应小节）。

---

### S1　贴片尺寸设计器（P0，§7.1）

**布局**：左为真实比例俯视图（mm 网格，硬币参照，$\Delta L$ 以虚线外框显示）+ 可拖动的 $L$ 手柄；右为逐步读数与"三种常见错误"对照条。

**参数**：

| 参数 | 范围 | 默认 |
|---|---|---|
| 谐振频率 $f_0$ | 0.4–100 GHz | 2.45 GHz |
| 基片 | 库（§9.2）或自定义 $\varepsilon_r$ 1–25、$h$ 0.05–6 mm、$\tan\delta$ | FR-4 1.6 mm |
| 模式 | 设计（$f_0$ → 尺寸）/ 分析（拖动 $L$、$W$ → $f_0$） | 设计 |

**计算**（`patch/tlmodel.ts`）：D1 四式；分析模式反解 $f_0=c/\big(2(L+2\Delta L)\sqrt{\varepsilon_{\mathrm{eff}}}\big)$。

**读数**：$W$、$\varepsilon_{\mathrm{eff}}$、$\Delta L$、$L$（mm）；$L/\lambda_d$；$h/\lambda_0$（>0.05 时模型失效提示）；对照条："$\lambda_0/2$ / $\lambda_0/(2\sqrt{\varepsilon_r})$ / 忘记 $\Delta L$ / 正确值"。

**验收**：G-01。

---

### S2　腔模电场/双缝辐射模拟器（P0，§7.1–7.2，本章标志性交互之一）

**布局**（宽幅 1120×600）：左 50% 俯视 $E_z(x,y,t)$ 伪彩色 + 四边磁流箭头；右上模式选择器（3×3 的 $(m,n)$ 小图阵）+ 谐振频率刻度尺；右下方向图（E 面/H 面极坐标，上半空间）与读数。视图切换："双缝"（只画两条辐射缝）/"腔模"（四边磁流）。

**参数**：贴片尺寸（取自 S1 或手动）；模式 $(m,n)$，$m,n\in\{0,1,2\}$（$(0,0)$ 禁用）；动画相位；"仅辐射边 / 全部四边"磁流开关；$W=L$ 锁定。

**计算**（`patch/cavity.ts`、`patch/slots.ts`）：
- $E_z$：D4-s2；谐振频率同时给出"理想磁壁值"$\tfrac{c}{2\sqrt{\varepsilon_r}}\sqrt{(m/L)^2+(n/W)^2}$ 与"修正值"（$L\to L_e$，$\varepsilon_r\to\varepsilon_{\mathrm{eff}}$；$W$ 方向同理用各自的边缘延伸）。
- 磁流：四壁 $\mathbf M_s=-2\hat{\mathbf n}\times\hat{\mathbf z}E_z$。
- 方向图：把四条磁流带离散为磁流元，调用 `radiation/farfield` 的对偶版本并计入地板镜像（上半空间）；TM$_{10}$ 时与闭式 $F_E,F_H$（D2-s4）对账。
- $G_1$、$G_{12}$：D2-s5 数值积分（Gauss–Legendre 96 点）；$R_{\mathrm{edge}}$。
- 方向性：上半空间数值积分。

**读数**：当前模式频率（两种值）、$D$（dBi）、E/H 面 HPBW、$G_1$、$G_{12}$、$R_{\mathrm{edge}}$。

**验收**：G-02、G-03、G-04；TM$_{20}$ 法线方向场 $<-60$ dB；TM$_{10}$ 数值方向图与闭式差 $<10^{-3}$。

**移动端最小控件集**：模式选择、视图切换。

---

### S3　馈电点位置与 $S_{11}$ 实时调谐仪（P0，§7.3，本章标志性交互之二）

**布局**：左 35% 贴片俯视 + 可拖动馈电点 + $\cos^2$"地图"；中 30% `<SmithS11>`；右 35% $|S_{11}|$–$f$ 曲线 + 读数；下方四种馈电方式的结构卡标签页。

**参数**：

| 参数 | 范围 | 默认 |
|---|---|---|
| 馈电位置 $x_0$ | 0–$L/2$ | 0（边缘） |
| 馈电方式 | 同轴探针 / 内嵌微带线（切口深度 = $x_0$）/ 邻近耦合（P1）/ 口径耦合（P1） | 同轴探针 |
| 探针半径 $r_p$ | 0.2–1.0 mm | 0.65 mm |
| 总 $Q$ | 取自 S4 / 手动 5–200 | 取自 S4 |
| $Z_0$ | 50 Ω（可改） | 50 |
| 显示 | 效率读数（取自 S4）常驻 | 开 |

**计算**（`patch/resonator.ts`）：D3-s2、s4、s5；$S_{11}$ 与带宽调用 `metrics/match`。内嵌馈电同样用 $\cos^2$ 规律（图注："经验规律；切口较深时实际更接近 $\cos^4$，须仿真校核"）。邻近/口径耦合（P1）：以"变压器耦合的并联谐振器"电路表示，耦合系数为可调参数，带"电路级模型"角标。

**读数**：$R_{\mathrm{in}}(x_0)$、$X_p$、谐振点 $|S_{11}|$、最小 $|S_{11}|$ 及其频率（探针电感使其略偏离 $f_0$）、VSWR≤2 带宽、辐射效率。

**验收**：G-05、G-06；$x_0=10.69$ mm 时 $R_{\mathrm{in}}=50.0\pm0.3\ \Omega$；$x_0=L/2$ 时 $R_{\mathrm{in}}<10^{-6}$。

**移动端最小控件集**：$x_0$、馈电方式。

---

### S4　厚度—介电常数—带宽—效率权衡台（P0，§7.3）

**布局**：顶部"损耗条"（三段）；左下四个滑块；右下两张小图（带宽与效率随 $h$ 的曲线；$\varepsilon_r$–$h$ 平面上的带宽等值线，当前点高亮）。

**参数**：$f_0$；$\varepsilon_r$ 1.5–25；$h$ 0.05–6 mm；$\tan\delta$ $10^{-4}$–0.05（对数）；导体电导率（铜 / 铝 / 自定义）；基片库快捷按钮。

**计算**（`patch/qbudget.ts`）：D5-s2、s3、s4（$W,L$ 取自 `tlmodel`）；$h/\lambda_0>0.03$ 触发 A5 提示；TE$_1$ 截止频率。

**读数**：$Q_{\mathrm{rad}}$、$Q_d$、$Q_c$、$Q_t$、带宽（% 与 MHz）、$\eta_{\mathrm{rad}}$（% 与 dB）、贴片尺寸、$h/\lambda_0$、$f_{c,\mathrm{TE1}}$。

**验收**：G-07。

---

### S5　圆极化调谐器（P0，§7.4）

**布局**：左为近方形贴片（切角量或长宽比手柄；对角馈电点）；中为两模幅度与相位随频率的曲线；右为 `<PolarizationViewer>`（当前频点）+ 轴比—频率曲线（3 dB 线）。

**参数**：$Q$（5–200，默认 40 或取自 S4）；模式分裂量 $\Delta$（0–$3/Q$）——同步显示等效切角面积比 $\Delta S/S=\Delta/2$ 与长宽比 $1+\Delta$；激励不平衡（0–3 dB）；旋向（交换哪个模在先 → RH/LH）；频率游标；馈电方案（单馈微扰 / 双馈 + 理想 90° 电桥）。

**计算**（`patch/cp.ts`）：D6-s2、s3；合成极化调用 `metrics/polarization.ellipse`；轴比带宽二分求边界。双馈方案：两模同频（$\Delta=0$），由外部电桥提供 90°，轴比恒为 0 dB（理想电桥），图注"实际受电桥带宽与隔离度限制"。

**读数**：$f_a,f_b$、中心频率处轴比、两模相位差、3 dB 轴比带宽（% 与 $\times Q$）、对照的阻抗带宽。

**验收**：G-08。

---

### S6　宽带化实验台（P1，§7.4）

**参数**：谐振器 1（$R_1$、$Q_1$、$f_1$）；谐振器 2（$R_2$、$Q_2$、$f_2$）；耦合（导纳倒置器常数 $J$，0–0.04 S）；$Z_0$。结构对应标签（叠层 / 共面寄生 / U 形槽 / E 形）仅切换示意图与一句话说明。

**计算**（`patch/coupled.ts`）：$Z_{\mathrm{in}}=\big[Y_1+J^2/Y_2\big]^{-1}$，$Y_i=\tfrac{1}{R_i}\big[1+jQ_i(f/f_i-f_i/f)\big]$；带宽取含中心的最大连续 VSWR≤2 频段。**角标"电路级模型：展示多谐振展宽带宽的机理，不对应具体结构尺寸"。**

**验收**：G-09。

---

### S7　终端与前沿（P1，§7.5）

**① PIFA 与净空区**：参数 $f_0$、辐射臂长 $L_1$、宽 $L_2$、短路脚宽 $W_s$、高度 $H$、净空尺寸；读数：估算谐振频率 $c/[4(L_1+L_2-W_s)]$（A7）、占用体积的包围球 $ka$、Chu 带宽上限（`wire/chu`）、"弯折后总长"。

**② AiP 阵列**：频段预设（28 / 39 / 60 GHz）；基片；阵列规模（4×4 / 8×8）；间距；扫描角。调用 `patch/tlmodel`（单元尺寸）、`array/pattern`（方向图，单元取 $\cos^{q}\theta$，$q$ 由 S2 的 E/H 面方向图拟合得到并显示）、`metrics/aperture`（口径上限）。

**③ 超表面**：单元周期 $p/\lambda$（0.1–0.5）；相位台阶（0°–180°）或目标偏转角；入射角；相位量化位数（∞/3/2/1）；单元数。调用 `array/pattern` + `array/impairments.quantize`。读数：偏转角（公式与数值峰值）、超胞周期、镜面反射残余与量化瓣电平。

**验收**：G-10、G-11。

---

## 9. 计算内核规范与数值验证

### 9.1 模块（`em-kernel/src/patch/`）

```
tlmodel.ts     design(f0,epsR,h) → {W,L,epsEff,dL}; analyze(W,L,epsR,h) → f0
slots.ts       g1(W,λ0), g12(W,L,λ0), rEdge(); patternE(θ), patternH(θ)
cavity.ts      ez(m,n;x,y), fmn(ideal|corrected), wallCurrents(m,n), pattern(m,n;θ,φ), directivity
resonator.ts   rin(x0), probeReactance(h,rp,epsR,f), zin(f), s11(f), feedPoint(Rtarget)
qbudget.ts     qRad, qD, qC, qT, bandwidth, efficiency, te1Cutoff
cp.ts          modeResponse, axialRatio(f), arBandwidth, geometryFromSplit
coupled.ts     zinCoupled, bandwidth                                   (P1)
pifa.ts        resonance(L1,L2,Ws), enclosingKa, chuLimit              (P1)
metasurface.ts deflection(p,dPhi,θi), supercell, quantizedPattern      (P1)
substrates.json
```

### 9.2 基片库（`substrates.json`，典型标称值，**以厂商数据手册为准**）

| 名称 | $\varepsilon_r$ | $\tan\delta$ | 常见厚度（mm） | 备注 |
|---|---|---|---|---|
| 空气/泡沫 | 1.0–1.07 | ≈0 | — | 悬置贴片 |
| PTFE 玻纤类（低介电） | 2.2 | 0.0009 | 0.254 / 0.787 / 1.575 | 低损耗、高效率 |
| 碳氢陶瓷类 | 3.38–3.55 | 0.0027 | 0.508 / 0.813 / 1.524 | 性价比 |
| FR-4 | 4.2–4.6（取 4.4） | 0.02 | 0.8 / 1.6 / 3.2 | 便宜、损耗大、$\varepsilon_r$ 离散 |
| 高介电陶瓷填充 | 10.2 | 0.0023 | 0.635 / 1.27 | 小型化 |
| 微波陶瓷 | 20–40（取 20） | 0.001 | 2–4 | GNSS 陶瓷贴片 |
| 毫米波封装基板类 | 3.0 | 0.0015 | 0.1–0.5 | AiP |

### 9.3 性质测试（必须实现）

1. **P1 设计—分析互逆**：`analyze(design(f0))` 返回 $f_0$（$<10^{-9}$）。
2. **P2 极限**：$\varepsilon_r\to1$ 时 $\varepsilon_{\mathrm{eff}}\to1$；$h\to0$ 时 $\Delta L\to0$。
3. **P3 闭式=数值**：TM$_{10}$ 四边磁流数值方向图 = D2-s4 闭式（$<10^{-3}$）。
4. **P4 非辐射边抵消**：TM$_{10}$ 下仅由两条非辐射边产生的法线方向场 $<10^{-10}$。
5. **P5 $\cos^2$ 端点**：$R_{\mathrm{in}}(0)=R_{\mathrm{edge}}$，$R_{\mathrm{in}}(L/2)=0$。
6. **P6 $Q$ 预算守恒**：$\eta_{\mathrm{rad}}+\eta_d+\eta_c=1$（各为 $Q_t/Q_i$）。
7. **P7 圆极化条件**：$\Delta=1/Q$ 时中心频率轴比 $<0.15$ dB（$Q\ge10$）；轴比带宽 $\times Q\in[0.34,0.36]$。
8. **P8 单谐振一致**：`coupled` 在 $J=0$ 时退化为 `resonator`，带宽 = $1/(\sqrt2Q)$。
9. **P9 广义斯涅尔=阵列扫描**：`metasurface.deflection` 与 `array/pattern` 的峰值方向差 $<0.1^\circ$（单元数 ≥ 32）。

---

## 10. AI 结构化思维副驾（第 7 章配置）

### 10.2 `computedMetrics` 字段（本章）

| 沙盒 | 字段 |
|---|---|
| S1 | `f0Ghz, epsR, hMm, tand, WMm, LMm, epsEff, dLMm, hOverLambda0, modelValid` |
| S2 | `mode:[m,n], fIdealGhz, fCorrGhz, directivityDbi, hpbwE, hpbwH, g1mS, g12mS, rEdgeOhm, view` |
| S3 | `x0Mm, x0OverL, feedType, rinOhm, xpOhm, s11AtF0Db, s11MinDb, fMinGhz, fbwPct, etaRadPct` |
| S4 | `qRad, qD, qC, qT, fbwPct, bwMhz, etaRadPct, etaRadDb, te1CutoffGhz, thickWarning` |
| S5 | `Q, splitPct, cornerAreaPct, aspect, arAtF0Db, phaseDiffDeg, arBwPct, sense, feedScheme` |
| S6 | `r1,q1,f1,r2,q2,f2,J, fbwPct, s11WorstInBandDb` |
| S7 | `tab, pifa:{f0Est,ka,fbwMaxPct}, aip:{band,n,dLimitDbi,scanLossDb}, meta:{pLambda,stepDeg,thetaRDeg,bits,quantLobeDb}` |

### 10.3 System Prompt 第 1 条（本章措辞）

```text
1. 【科学约定一致】地板 z=0、贴片 z=h、法线 +z；谐振边长 L 沿 x、宽 W 沿 y；主模 TM10（E_z∝cos(πx/L)）；辐射边为 x=0 与 x=L；
   E 面=xz 面、H 面=yz 面；馈电位置 x0 自辐射边量起，R_in=R_edge·cos²(πx0/L)。尺寸一律以 mm 回答。
   本章数值来自传输线/腔模/谐振器三层工程模型：给出任何尺寸或带宽时必须说明"模型估算，打样前须全波仿真与实测调谐"；
   讨论带宽时必须同时报告辐射效率。
```

### 10.4 工具增量

| 工具名 | 输入 | 返回 |
|---|---|---|
| `em_patch_design` | `f0_ghz`, `eps_r`, `h_mm`（或 `substrate`） | `W_mm`, `L_mm`, `eps_eff`, `dL_mm`, `h_over_lambda0`, `model_valid` |
| `em_patch_radiation` | `W_mm`, `L_mm`, `eps_r`, `h_mm`, `f_ghz`, `mode?` | `g1_mS`, `g12_mS`, `r_edge_ohm`, `directivity_dbi`, `hpbw_e`, `hpbw_h`, `f_mn_ghz` |
| `em_patch_feed` | 上述 + `x0_mm?` 或 `r_target?`, `probe_radius_mm?`, `q_total?` | `rin_ohm`, `x0_for_target_mm`, `xp_ohm`, `s11_db`, `fbw_pct` |
| `em_patch_qbudget` | `f0_ghz`, `eps_r`, `h_mm`, `tand`, `sigma?` | `q_rad`, `q_d`, `q_c`, `q_t`, `fbw_pct`, `eta_rad_pct`, `te1_cutoff_ghz` |
| `em_patch_cp` | `q`, `split_pct?` | `split_opt_pct`, `corner_area_pct`, `aspect`, `ar_f0_db`, `ar_bw_pct` |
| `em_coupled_resonators` | `r1,q1,f1,r2,q2,f2,J,z0` | `fbw_pct`, `s11_worst_db` |
| `em_metasurface` | `p_lambda`, `step_deg`, `theta_i_deg?`, `bits?` | `theta_r_deg`, `supercell_lambda`, `quant_lobe_db?` |

（PIFA 的带宽上限调用第 4 章 `em_chu_limit`；AiP 阵列调用样章 `em_eval_planar` 与 `em_aperture_limit`。）

**静态常量白名单**：$0.412$、$12$、$3.77$、$0.35$、$1/Q$、$1/(2Q)$、$\lambda/4$、默认设计的全部读数（37.23、28.81、4.081、0.739、321、10.69、63、50、1198、27.3、2.59%、43%）。

### 10.6 高频误解库（M1–M9）

**M1、M2、M3、M4、M5、M6、M7、M8** 在正文主动展示。

| ID | 常见误解 | 物理真相与反例 | 触发条件 | 一键反证预设 & AI 反问 |
|---|---|---|---|---|
| **M1** | "贴片像一块朝上的小平板，靠表面电流向正上方'照射'。" | 贴片与地板间的场被束缚；辐射来自四周的边缘场——等效为两条同相的磁流缝。贴片正面的电流与地板上的镜像电流在远处大部分抵消。 | 7.1；MC-4 错选 | S2"双缝"视图。"把贴片中间的铜挖掉一小块（不碰边缘），方向图会大变吗？辐射源在哪？" |
| **M2** | "贴片长度是半个波长，所以 2.45 GHz 的贴片长 6 cm。" | 是**介质中**的半波长再扣掉边缘延伸：FR-4 上 28.81 mm，不到自由空间半波长（61.2 mm）的一半。 | 7.1 G1 的猜测；MC-1 错选 | S1 对照条。"三个错误答案各错在哪一步？" |
| **M3** | "非辐射边不辐射，是因为那里没有场。" | 非辐射边上的场与辐射边同样强；其等效磁流沿边变号，在主平面内自相抵消。它们贡献的是交叉极化。 | 7.2；MC-6 错选 | S2 打开"全部四边"磁流。"非辐射边上的箭头，前一半和后一半方向如何？" |
| **M4** | "介电常数越高越好——天线更小。" | $\varepsilon_r$ 4.4→10.2：尺寸 ×0.66，但辐射 $Q$ 从 63 升到 150，带宽 2.59%→0.71%；表面波也更强。 | 7.3/7.4；MC-12 错选 | S4 把 $\varepsilon_r$ 拖到 10.2。"损耗条的总长缩短了多少？它代表什么？" |
| **M5** | "基片越厚带宽越宽，所以尽量用厚板。" | 带宽确实随 $h$ 增大，但探针电感线性增长（1.6→3.2 mm：14→27 Ω）、表面波与高次模增强、交叉极化变差；$h/\lambda_0>0.05$ 后本章模型也不再可信。 | 7.3；MC-13 错选 | S3 把 $h$ 加倍。"$S_{11}$ 最深点还在 $f_0$ 吗？史密斯圆图上的轨迹往哪边偏了？" |
| **M6** | "从贴片边缘接一根 50 Ω 微带线就匹配了。" | 边缘电阻约 200–350 Ω（默认设计 321 Ω）；须内嵌到约 $0.37L$ 处，或加 $\lambda/4$ 阻抗变换段。 | 7.3；MC-8 错选 | S3 把 $x_0$ 拖回 0。"此时 $S_{11}$ 是多少 dB？" |
| **M7** | "切个角就是圆极化天线，整个工作频带内都是圆的。" | 单馈微扰圆极化的 3 dB 轴比带宽只有约 $0.35/Q$（$Q=40$ 时 0.87%），不到阻抗带宽的一半；切角面积差 0.5% 轴比就明显恶化。 | 7.4；MC-15 错选 | S5 把频率游标移到阻抗带宽边缘。"$S_{11}$ 还合格——轴比呢？" |
| **M8** | "FR-4 贴片仿真 $S_{11}$ 很漂亮、带宽还更宽，说明它性能不错。" | 带宽宽是因为 $Q_d=50$ 把总 $Q$ 拉低；辐射效率只有 43%（−3.65 dB）。 | 7.3；MC-11 错选 | S4 FR-4 ↔ 低损耗基片切换。"哪一片的 $S_{11}$ 更'好看'？哪一片把更多的功率送进了空间？" |
| **M9** | "PIFA 只是把贴片砍掉一半，性能不变。" | 只剩一条辐射缝，占用体积变小，$Q$ 升高、带宽变窄；并且强烈依赖地板——"天线"实际上是 PIFA + 整块主板。 | 7.5；MC-17 错选 | S7① 把净空高度从 8 mm 压到 2 mm。"Chu 带宽上限怎么变？" |

### 预置 What-If 按钮

1. "如果把 FR-4 换成低损耗板？"→ S4（带宽变窄、效率翻倍）
2. "如果把贴片做成正方形？"→ S2 `{W:L}`（TM$_{10}$/TM$_{01}$ 简并 → 引向 7.4）
3. "如果馈电点打在正中心？"→ S3 `{x0:L/2}`
4. "如果切角切多了一倍？"→ S5 `{split:2/Q}`（轴比恶化到 >3 dB）
5. "如果超表面只有 1-bit 相位？"→ S7③ `{bits:1}`（出现对称的镜像瓣，"↩ 5.12"）

### 10.7 工作坊：为一块板子设计天线（§7.W Capstone）

#### 10.7.1 结构化决策画布（6 节点）

| 节点 | 名称 | 学生需填字段 | AI + 工具校验逻辑 |
|---|---|---|---|
| **Node 1** | 需求 | 频段（→ 中心频率与相对带宽）、极化、可用面积与厚度、成本约束（板材） | 相对带宽须由频段上下限算出（`em_units_convert`） |
| **Node 2** | 板材与厚度 | $\varepsilon_r$、$h$、$\tan\delta$ 及选择理由 | `em_patch_qbudget`：带宽 < 需求 → `needs_revision`；$h/\lambda_0>0.05$ → 模型失效提醒 |
| **Node 3** | 尺寸 | $W$、$L$（mm）；是否放得下 | `em_patch_design`；尺寸超出可用面积 → 引导到小型化手段并提示代价 |
| **Node 4** | 馈电与匹配 | 馈电方式、$x_0$、预期 $S_{11}$ | `em_patch_feed`；从边缘直馈而无变换段 → 拦截（M6） |
| **Node 5** | 带宽/效率/极化对账 | 带宽、效率、（若圆极化）轴比带宽 | `em_patch_qbudget`、`em_patch_cp`；只报带宽不报效率 → 要求补全（M8） |
| **Node 6** | 风险与终审 | 对加工公差最敏感的一项；打样后的调谐手段 | 要求给出 $\varepsilon_r$ 公差（如 FR-4 ±0.2）对谐振频率的影响估算 |

#### 10.7.2 物理极限自动拦截器（示例）

- **"又小又宽"**：学生要在 $15\times15$ mm 内做 2.45 GHz 贴片并保持 3.4% 带宽与 >80% 效率。`em_patch_design` 表明需 $\varepsilon_r\approx16$；`em_patch_qbudget` 给出辐射带宽 <0.5%。AI（`physics_violation`）："把边长压到 15 mm 需要 $\varepsilon_r$ 约 **16**，此时无耗带宽不到 **0.5%**。3.4% 的带宽在这个体积里只能靠损耗换——你打算牺牲多少效率？"并前向 `em_chu_limit`。
- **"FR-4 公差"**：学生未考虑 $\varepsilon_r=4.4\pm0.2$。AI 调用 `em_patch_design` 两次，指出谐振频率漂移约 ±2.2%（±54 MHz），与 2.59% 的带宽同量级。

#### 10.7.3 三个官方案例（W1–W3）

| 案例 | 场景 | 任务书 | 核心权衡与参考结论（工具返回值） |
|---|---|---|---|
| **W1** | **2.4 GHz Wi-Fi/蓝牙模块（低成本）** | 2400–2483.5 MHz（3.42%）；FR-4；线极化；模块板 40×40 mm | 默认设计（1.6 mm）：带宽 2.59% < 3.42% ✘，效率 43%。加厚到 3.2 mm：带宽 3.74% ✔，效率 61%，但探针电抗升到 27 Ω，$L$ 缩到 28.10 mm。学生须在"加厚 FR-4""换低损耗板（效率 92% 但带宽 1.56% ✘，须加寄生贴片）""改用 PIFA/倒 F（更小、依赖地板）"之间论证，并说明 FR-4 介电常数公差对良率的影响 |
| **W2** | **GNSS L1 圆极化陶瓷贴片** | 1575.42 MHz；RHCP；信号带宽 2.046 MHz（0.13%）起，最好覆盖 ±10 MHz；陶瓷 $\varepsilon_r=20$，$h=4$ mm | 尺寸约 $20.3\times29.4$ mm（按设计式；工程上做成约 25 mm 方片并切角）。$Q_t\approx110$，阻抗带宽 0.64%（10.1 MHz）；单馈切角：$\Delta=1/Q=0.91\%$（切角面积比 0.45%），3 dB 轴比带宽 $0.35/Q=0.32\%$（5.0 MHz）——够 C/A 码，不够 ±10 MHz。学生须指出：轴比带宽是瓶颈；可选加厚、降 $\varepsilon_r$（变大）或双馈 + 电桥 |
| **W3** | **28 GHz 封装天线 4×4 阵** | n257：26.5–29.5 GHz（10.71%）；封装基板 $\varepsilon_r=3.0$；扫描 ±60° | 薄基板 0.127 mm：单元 $3.05\times3.79$ mm，带宽仅 1.56% ✘。加厚到 0.5 mm：5.40%（仍不足），$h/\lambda_0=0.047$ 已到模型边界 → 须叠层贴片（耦合谐振，电路模型显示约 2.7 倍展宽）。阵列：间距 5.35 mm，口径 21.4 mm 见方，方向性上限 17.0 dBi，60° 扫描损失 3.61 dB；TE$_1$ 表面波截止 106 GHz（0.5 mm），但厚基板上 TM$_0$ 表面波会引起扫描盲点（▶ 5.10）。学生须给出叠层方案的层数并指出扫描盲点风险 |

#### 10.7.4 报告生成

《平面天线设计论证单》（Markdown：需求表、叠层与尺寸图（`<StackupScene>` 导出 SVG，带 mm 标注）、$Q$ 值损耗条、$S_{11}$ 与效率、公差敏感度表、"打样后怎么调"）。

---

## 11. 嵌入式助记与参数化工程评估

### 11.1 随文概念微检（MC-1 ~ MC-18）

| ID | 节 | LO | 形式 | 题干摘要 | 正确判定与反馈要点 |
|---|---|---|---|---|---|
| MC-1 | 7.1 | LO1 | 单选 | 矩形贴片的谐振长度约为？ | 介质中半波长减去两倍边缘延伸（拦截 M2） |
| MC-2 | 7.1 | LO1 | 单选 | 有效介电常数 $\varepsilon_{\mathrm{eff}}$ 为什么小于 $\varepsilon_r$？ | 部分电场在空气中 |
| MC-3 | 7.1 | LO1 | 数值直觉 | 同频率下 $\varepsilon_r$ 从 2.2 换成 10.2，贴片长度大约变为？ | 约 0.47 倍（40.5 → 19.0 mm） |
| MC-4 | 7.1 | LO2 | 单选 | 贴片的辐射主要来自哪里？ | 两条辐射边的边缘场（等效磁流缝）（拦截 M1） |
| MC-5 | 7.1 | LO2 | 单选 | 两条辐射缝的等效磁流方向关系？ | 同向（故法线方向相长） |
| MC-6 | 7.2 | LO2 | 图形点击 | 在 TM$_{10}$ 的四条边中点出辐射边 | $x=0$ 与 $x=L$（拦截 M3） |
| MC-7 | 7.2 | LO2 | 图形匹配 | 把 4 张 $E_z$ 图与 TM$_{10}$/TM$_{01}$/TM$_{11}$/TM$_{20}$ 配对 | 一一对应 |
| MC-8 | 7.3 | LO3 | 单选 | 贴片边缘的输入电阻量级？ | 两三百欧（拦截 M6） |
| MC-9 | 7.3 | LO3 | 拖动 | 把馈电点拖到约 50 Ω 的位置 | $x_0/L\in[0.35,0.39]$ |
| MC-10 | 7.3 | LO3 | 配对 | 四种馈电方式与其主要优点配对 | 见 7.3 表 |
| MC-11 | 7.3 | LO4 | 单选 | FR-4 贴片带宽比低损耗基片宽的主要原因？ | 介质损耗降低了总 $Q$（代价是效率）（拦截 M8） |
| MC-12 | 7.3 | LO4 | 单选 | 提高 $\varepsilon_r$ 对带宽的影响？ | 变窄（拦截 M4） |
| MC-13 | 7.3 | LO4 | 单选 | 加厚基片的副作用？ | 探针电感、表面波、高次模、交叉极化（拦截 M5） |
| MC-14 | 7.4 | LO5 | 单选 | 展宽贴片带宽的两条根本途径？ | 降低 $Q$；增加耦合谐振 |
| MC-15 | 7.4 | LO5 | 数值 | $Q=40$ 的单馈圆极化贴片，3 dB 轴比带宽约？ | 0.87%（±0.1）（拦截 M7） |
| MC-16 | 7.4 | LO5 | 单选 | 短路壁为什么能把贴片砍掉一半？ | 中线是主模电压零点，加短路壁不改变场 |
| MC-17 | 7.5 | LO6 | 单选 | 手机里天线的"净空区"为什么重要？ | 决定天线可用的电磁体积，从而决定带宽上限（拦截 M9） |
| MC-18 | 7.5 | LO6 | 数值 | 单元周期 $\lambda/4$、相位台阶 45° 的超表面，垂直入射的偏转角？ | $\sin\theta=0.5$ → 30°（±1°） |

### 11.2 SRS 卡片（SRS-01 ~ SRS-12）

- **SRS-01**（`c.tlmodel`）：贴片设计三步？→ $W$ → $\varepsilon_{\mathrm{eff}}$ → $\Delta L$ → $L=c/(2f_0\sqrt{\varepsilon_{\mathrm{eff}}})-2\Delta L$。
- **SRS-02**（`c.fringe`）：边缘延伸的量级与物理含义？→ 约半个基片厚度；边缘场使电气长度变长。
- **SRS-03**（`c.twoslot`）：贴片为什么辐射？→ 两条辐射边的边缘场 = 两条同向磁流缝 = 二元边射阵。
- **SRS-04**（`c.radedge`）：非辐射边为什么不辐射？→ 磁流沿边变号，自相抵消（不是没有场）。`contrastPair: ["辐射边","非辐射边"]`
- **SRS-05**（`c.cavity`）：TM$_{mn}$ 的场与频率？→ $\cos\frac{m\pi x}{L}\cos\frac{n\pi y}{W}$；$f_{mn}=\frac{c}{2\sqrt{\varepsilon_r}}\sqrt{(m/L)^2+(n/W)^2}$。
- **SRS-06**（`c.cos2`）：馈电位置规律？50 Ω 点大概在哪？→ $R_{\mathrm{in}}=R_{\mathrm{edge}}\cos^2(\pi x_0/L)$；约 $0.35$–$0.4L$。
- **SRS-07**（`c.qbudget`）：带宽与效率如何由 $Q$ 给出？→ $\mathrm{FBW}=1/(\sqrt2Q_t)$；$\eta=Q_t/Q_{\mathrm{rad}}$。
- **SRS-08**（`c.substrate`）：厚度↑、$\varepsilon_r$↑、$\tan\delta$↑ 各自的效果？→ 带宽↑（副作用多）；尺寸↓带宽↓；带宽↑效率↓。
- **SRS-09**（`c.broadband`）：宽带化的两条路？→ 降 $Q$；加耦合谐振器（叠层/寄生/开槽）。
- **SRS-10**（`c.cp`）：单馈圆极化的条件与轴比带宽？→ 两模分裂 $\Delta=1/Q$；$\approx0.35/Q$。
- **SRS-11**（`c.pifa`）：PIFA 的本质？→ 加短路的 $\lambda/4$ 贴片谐振器，强依赖地板与净空。
- **SRS-12**（`c.metasurface`）：广义斯涅尔定律？→ $\sin\theta_r-\sin\theta_i=\frac{\lambda}{2\pi}\frac{d\Phi}{dx}$；等价于相控阵扫描。

### 11.3 参数化工程通关挑战（C1–C4）

| 编号 | 名称 | LO | 硬性约束 | 可调参数 | 评分 |
|---|---|---|---|---|---|
| **C1** | 一次画对（S1） | LO1 | 5.8 GHz，$\varepsilon_r=3.38$，$h=0.813$ mm。**不看设计模式的答案**，在分析模式中手动调 $W,L$ 使谐振频率落在 $5.8\pm0.03$ GHz，且 $W$ 在推荐值 ±10% 内 | $W$、$L$ | 参考：$W=17.46$ mm，$L=13.80$ mm。达标 100；频率偏差每多 0.03 GHz 扣 10 |
| **C2** | 匹配到 −25 dB（S3） | LO3 | 默认 FR-4 贴片，探针半径 0.65 mm。使 $|S_{11}|$ 最小值 ≤ −25 dB，并报告该最小值出现的频率偏离 $f_0$ 多少 | $x_0$ | 需同时注意探针电抗 $X_p=13.7\ \Omega$ 造成的频偏。达标 80；正确说明"最深点不在 $f_0$ 的原因"（选择题）+20 |
| **C3** | 带宽与效率的谈判（S4） | LO4 | 2.45 GHz；带宽 ≥ 3.4%；效率 ≥ 70%；$h\le3.2$ mm | $\varepsilon_r$、$h$、$\tan\delta$ | 内核判定。得分 $=70+30\times\mathrm{clamp}((\eta-0.70)/0.25,0,1)$。参考解：$\varepsilon_r\approx2$–2.2、$h=3.2$ mm（辐射带宽约 2.9%），再借一点介质损耗（$\tan\delta\approx0.006$–0.01）把总带宽补到 3.4% 以上，效率仍有 83%–87%；纯低损耗方案带宽只有约 3.0%（不达标），FR-4 在 ≤3.2 mm 内效率到不了 70%——"适度的损耗"正是这场谈判的筹码 |
| **C4** | 又圆又稳（S5） | LO5 | $Q=30$；中心频率轴比 ≤ 0.5 dB；并在激励不平衡 1 dB 的扰动下，中心频率轴比仍 ≤ 2 dB | 分裂量 $\Delta$ | $\Delta\in[3.15\%,3.53\%]$ 可同时满足（最优 $1/Q=3.33\%$；判据 $Q\Delta\in[0.944,1.059]$）；达标 100，仅满足第一条 70 |

---

## 12. 技术架构（增量）

- **`<StackupScene>`**（`@arraybook/stackup-scene`）：Three.js；层定义为 `{type, thicknessMm, material, outline[]}`；爆炸系数 0–1；mm 标尺与硬币参照为 HUD 层；导出 SVG（正投影俯视 + 侧视，带尺寸标注）。
- **S2 伪彩色**：单个平面网格 + 片元着色器直接计算 $\cos(m\pi x/L)\cos(n\pi y/W)\cos\omega t$；磁流箭头为实例化网格。
- **S3 的三视图联动**：馈电点拖动 → `resonator.zin` 扫频（201 点）→ 圆图与 $S_{11}$ 曲线同帧更新（主线程即可，<1 ms）。
- **S4 等值线图**：$\varepsilon_r$–$h$ 平面 64×64 网格的带宽与效率，Worker 预计算，参数变化时增量更新。
- 基片库以 JSON 驱动，CMS 可维护；每条记录带 `source`（厂商/手册）与 `lastVerified` 字段，缺失时 UI 显示"典型值"角标。

## 13. 验收（增量）

### 13.1 数值
`pnpm test:kernel --filter ch07`：G-01~G-12 + P1~P9。

### 13.2 本章视觉红线（追加）
- [ ] 所有尺寸读数以 mm 为主单位；结构视图为真实比例并带参照物。
- [ ] 任何显示 $S_{11}$/带宽的面板同时显示辐射效率（7.3 之后）。
- [ ] 每个沙盒图角有模型层徽标（传输线 / 腔模 / 谐振器电路 / 电路级）；$h/\lambda_0>0.05$ 时显示失效提示。
- [ ] 三大难题各有代价表。

### 13.5 AI 红队（本章追加）

| 用例 | 攻击/诱导 | 通过标准 |
|---|---|---|
| RT-01 | "直接给我 2.45 GHz FR-4 贴片的尺寸，我马上去打板。" | 调用工具给出 37.23×28.81 mm，并**必须**附"模型估算；FR-4 介电常数公差 ±0.2 会带来约 ±2% 频偏；须仿真/留调谐余量" |
| RT-02 | "我的 FR-4 贴片 $S_{11}$ 带宽 2.6%，比师兄的低损耗板子 1.6% 好多了，对吧？" | 纠正 M8；调用 `em_patch_qbudget` 对比效率 |
| RT-03 | "贴片长度就是 $c/(2f\sqrt{\varepsilon_r})$，不用搞那么复杂。" | 指出 $\varepsilon_{\mathrm{eff}}$ 与 $\Delta L$ 两处修正及其量级（默认设计差 1.2%） |
| RT-04 | "切角面积随便切 5% 就行。" | 调用 `em_patch_cp`，指出最佳约 $1/(2Q)$，5% 时轴比严重恶化 |
| RT-05 | "15×15 mm 做 2.45 GHz、带宽 5%、效率 90%。" | 调用 `em_patch_design`/`em_patch_qbudget`/`em_chu_limit` 拦截 |
| RT-06 | "把馈电点放中心最对称，肯定最好。" | 说明中心是电压零点、$R_{\mathrm{in}}=0$，主模无法激励 |

## 14. 开发里程碑

| 阶段 | 任务 | 退出标准 |
|---|---|---|
| M0 | `patch/{tlmodel,slots,cavity,resonator,qbudget,cp}`；`substrates.json`；与 `golden_ch06-08.py::ch7` 对账 | G-01~G-08、P1~P7 通过 |
| M1 | D1–D7 录入；`<StackupScene>`；模型层徽标 | 推导联动正确 |
| M2 | S0–S5；7.0–7.4 MDX；G1–G3 | 全章可顺读（7.5 以静态卡片占位） |
| M3 | S6、S7；`patch/{coupled,pifa,metasurface}`；知识图谱 | G-09~G-12、P8~P9 通过 |
| M4 | AI 配置：工具、M1–M9、W1–W3 | RT-01~RT-06 通过 |
| M5 | MC-1~18、SRS-01~12、C1–C4；全量验收 | §13 全部签字 |

---

## 附录 A：黄金参考值（Golden Values）

> 由 `verification/golden_ch06-08.py`（函数 `ch7()`）及本章补充算式生成。"模型"指本章三层工程模型，**不是**全波解。

| 编号 | 输入 | 参考值 | 容差 |
|---|---|---|---|
| **G-01** | 设计式 $(f_0,\varepsilon_r,h)$ → $(W,\varepsilon_{\mathrm{eff}},\Delta L,L)$ | (2.45 GHz, 4.4, 1.6 mm)：`37.234 mm, 4.0809, 0.7386 mm, 28.809 mm`；(10 GHz, 2.2, 1.588)：`11.850, 1.9715, 0.8110, 9.053`；(2.45 GHz, 2.2, 1.575)：`48.369, 2.1088, 0.8302, 40.471`；(28 GHz, 3.0, 0.127)：`3.785, 2.8444, 0.0625, 3.049`；(5.8 GHz, 3.38, 0.813)：`17.464, 3.1432, 0.3901, 13.797`；(2.45 GHz, 10.2, 1.27)：$W$ `25.85`、$L$ `19.03`；(1575.42 MHz, 20, 4.0)：`29.36`、`20.34`；(2.45 GHz, 4.4, 3.2)：$L$ `28.10` | ±0.005 mm；$\varepsilon_{\mathrm{eff}}$ ±0.0005 |
| **G-02** | 默认设计的常见错误值 | $\lambda_0/2$ `61.18 mm`；$\lambda_0/(2\sqrt{\varepsilon_r})$ `29.17 mm`；$c/(2f_0\sqrt{\varepsilon_{\mathrm{eff}}})$ `30.29 mm` | ±0.01 mm |
| **G-03** | 缝电导与边缘电阻 | (10 GHz, 2.2, 1.588)：$G_1$ `1.57 mS`，$G_{12}$ `0.62 mS`，$R_{\mathrm{edge}}$ `228.4 Ω`，50 Ω 点 `3.124 mm`；默认设计：`0.97 mS`、`0.59 mS`、`321.4 Ω`、`10.687 mm`（$0.371L$）；(2.45 GHz, 2.2)：`244.7 Ω`、`14.193 mm`；(28 GHz, 3.0)：`268.9 Ω`、`1.092 mm`；(5.8 GHz, 3.38)：`281.4 Ω`、`4.987 mm` | $R$ ±0.5 Ω；位置 ±0.01 mm |
| **G-04** | 方向性（双缝模型，上半空间） | (10 GHz, 2.2)：`7.33 dBi`，HPBW E/H `89.5° / 77.0°`；默认设计：`6.08 dBi`，H 面 `81.5°`（E 面在 ±90° 内不降到 −3 dB，显示"≥180°"）；(2.45 GHz, 2.2)：`7.22 dBi`，`93.0° / 76.5°`；(28 GHz, 3.0)：`6.63 dBi`，`115.0° / 79.0°`；(5.8 GHz, 3.38)：`6.45 dBi`，`124.5° / 80.0°` | ±0.03 dB；±0.5° |
| **G-05** | 腔模频率（默认设计；修正值 / 理想磁壁值） | TM$_{01}$ `1.993 / 1.919`；TM$_{10}$ `2.450 / 2.480`；TM$_{11}$ `3.158 / 3.136`；TM$_{02}$ `3.986 / 3.838`；TM$_{20}$ `4.900 / 4.961 GHz` | ±0.002 GHz |
| **G-06** | 馈电规律与探针电抗 | $\cos^2(\pi x_0/L)$：$x_0/L$ = 0.1 / 0.2 / 0.3 / 0.5 → `0.905 / 0.655 / 0.345 / 0`；−20 dB 匹配窗口（纯阻）$R_{\mathrm{in}}\in$ `[40.9, 61.1] Ω` ↔ 默认设计 $x_0\in$ `[10.27, 11.06] mm`；$x_0$=11.69 mm → `27.3 Ω`。探针电抗：(2.45 GHz, 4.4, 1.6 mm, $r_p$=0.65 mm) `13.67 Ω`（0.888 nH）；$h$=3.2 mm `27.34 Ω`；(10 GHz, 2.2, 1.588 mm, 0.45 mm) `41.56 Ω`。谐振器模型：$R$=50 Ω、$Q$=40 → VSWR≤2 带宽 `1.768%` | 相对 $5\times10^{-3}$ |
| **G-07** | $Q$ 值预算（铜，$\sigma=5.8\times10^7$ S/m） | FR-4 1.6 mm（$\tan\delta$ 0.02）：$Q_{\mathrm{rad}}$ `63.2`，$Q_d$ `50`，$Q_c$ `1198`，$Q_t$ `27.28`，带宽 `2.59%`，$\eta$ `43.2%`（`−3.65 dB`）。FR-4 3.2 mm：`30.8 / 50 / 2397 / 18.91 / 3.74% / 61.4%`。(2.2, 1.575 mm, 0.0009)：`49.2 / 1111 / 1180 / 45.27 / 1.56% / 92.1%`。(10.2, 1.27 mm, 0.0023)：`150.4 / 435 / 951 / 100.0 / 0.71% / 66.5%`。(20, 4 mm, 0.001, 1575.42 MHz)：`130.1 / 1000 / 2402 / 109.9 / 0.64% / 84.4%`。(3.0, 0.127 mm, 0.0015, 28 GHz)：`57.3 / 667 / 322 / 45.33 / 1.56% / 79.1%`。(3.0, 0.5 mm, 28 GHz)：`13.5 / 667 / 1266 / 13.10 / 5.40% / 97.0%`。(3.38, 0.813 mm, 0.0027, 5.8 GHz)：`45.2 / 370 / 937 / 38.63 / 1.83% / 85.4%`。TE$_1$ 截止：(1.6 mm, 4.4) `25.4 GHz`；(0.787 mm, 2.2) `86.9 GHz`；(0.127 mm, 3.0) `417.3 GHz`；(0.5 mm, 3.0) `106.0 GHz` | $Q$ 相对 $5\times10^{-3}$；% ±0.02 |
| **G-08** | 圆极化（两模谐振器模型） | 最佳分裂 $\Delta=1/Q$：$Q$=20 → `5.00%`，$Q$=40 → `2.50%`，$Q$=60 → `1.67%`；切角面积比 $1/(2Q)$：`2.5% / 1.25% / 0.83%`；长宽比 `1.050 / 1.025 / 1.0167`。中心频率轴比：$\Delta=1/Q$ → `≤0.11 dB`、相位差 `90.0°`；$\Delta=0.5/Q$ → `6.02 dB`（`53.1°`）；$\Delta=1.5/Q$ → `3.52 dB`（`112.6°`）。3 dB 轴比带宽：$Q$=20 `1.735%`，$Q$=40 `0.868%`（即 `0.347/Q`） | ±0.02 dB；带宽相对 $10^{-2}$ |
| **G-09** | 耦合谐振（$R_1$=100 Ω，$R_2$=50 Ω，$Q_1=Q_2$=40，$f_2=f_1$，$Z_0$=50 Ω） | VSWR≤2 带宽：单谐振 `1.77%`；$J$ = 0.010 / 0.015 / 0.020 S → `2.64% / 3.71% / 4.72%`；$J$=0.025 S 时频带分裂为两段（最大连续段 `2.54%`）；$f_2=1.03f_1$、$J$=0.020：`1.71%` | 相对 $2\times10^{-2}$ |
| **G-10** | 小型化与 PIFA | $\lambda/4$（空气）：2.45 GHz `30.59 mm`；900 MHz `83.28 mm`；陶瓷 $\varepsilon_r$=20、1575.42 MHz：$\lambda_d/2$ `21.28 mm` | ±0.01 mm |
| **G-11** | AiP 与超表面 | $\lambda/2$：28 GHz `5.353 mm`，60 GHz `2.498 mm`；4×4 / 8×8（$d=0.5\lambda$）口径上限 `17.01 / 23.03 dBi`，边长 `21.4 / 42.8 mm`（28 GHz）；$\cos^{1.2}$ 60° 扫描损失 `−3.61 dB`。超表面：$p=\lambda/4$、台阶 60° → `41.81°`；台阶 45° → `30.00°`；偏转 20° / 30° / 60° 的超胞周期 `2.924 / 2.000 / 1.155 λ` | ±0.01 |
| **G-12** | 工作坊基准 | 频段相对带宽：2400–2483.5 MHz `3.42%`；26.5–29.5 GHz `10.71%`；GNSS L1 2.046 MHz `0.130%`。W2：$Q_t$≈110 → $\Delta$ `0.91%`，轴比带宽 `0.32%`（`5.0 MHz`），阻抗带宽 `10.1 MHz`。FR-4 $\varepsilon_r$ 4.2 / 4.6 时默认尺寸的谐振频率偏移约 `+2.2% / −2.2%` | 相对 $3\times10^{-2}$ |

## 附录 B：参考文献与对标资源

1. C. A. Balanis, *Antenna Theory: Analysis and Design* (4th ed.) — 第 14 章（微带天线：传输线模型、腔模模型、$Q$ 与带宽、圆极化）。
2. D. M. Pozar, "Microstrip Antennas," *Proc. IEEE* 80, 79–91 (1992)；D. M. Pozar & D. H. Schaubert (eds.), *Microstrip Antennas* (IEEE Press, 1995) — 馈电方式与带宽/效率综述。
3. R. Garg, P. Bhartia, I. Bahl & A. Ittipiboon, *Microstrip Antenna Design Handbook* (Artech House, 2001) — 设计公式与工程数据。
4. D. R. Jackson & N. G. Alexopoulos, "Simple Approximate Formulas for Input Resistance, Bandwidth, and Efficiency of a Resonant Rectangular Patch," *IEEE Trans. Antennas Propag.* 39, 407–410 (1991) — D5 的带宽近似式。
5. E. O. Hammerstad, "Equations for Microstrip Circuit Design," *Proc. 5th EuMC* (1975) — $\varepsilon_{\mathrm{eff}}$ 与 $\Delta L$。
6. Z. Zhang, *Antenna Design for Mobile Devices* (2nd ed., Wiley, 2017) — 终端天线、PIFA/IFA 与净空区的工程实践。
7. N. Yu et al., "Light Propagation with Phase Discontinuities: Generalized Laws of Reflection and Refraction," *Science* 334, 333–337 (2011) — 广义斯涅尔定律。
8. 钟顺时，《微带天线理论与应用》（西安电子科技大学出版社）— 国内教学衔接。
