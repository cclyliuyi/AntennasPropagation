
# 《天线与电波传播》次世代数字教材 · 章节开发规格说明书

## 第 11 章　电离层与天波传播：借天空作镜

> **文档版本**：v1.0　|　**文档性质**：面向实现方（人类工程师或 AI 编码代理）的完整开发规格
> **叙事形态**：物理直觉与波场动画型（全书目录第三节）——以实时射线追踪与极化演化动画为主角，推导剧场聚焦 6 个核心物理关系
> **继承关系**：全书底座见样章 Spec 与《00_全书底座增量与各章Spec索引.md》。本文**只写第 11 章增量**；章内编号为局部编号，全局引用写作 `ch11.D3`。
> **本章在全书中的地位**：传播篇的第三站。第 10 章的大气让射线"略微拐弯"；再往上 60–1000 km，被阳光电离的稀薄气体能让短波**掉头**。对短波，它是一面随昼夜变形的镜子；对穿过它的卫星信号，它是一块会扭转极化、拖慢信号的"透镜"。本章同时为第 3 章的极化失配、第 4 章的天线仰角方向图、第 10 章的星地链路补上最后一块物理。

---

## 0. 写给实现方

### 0.1 本章特有铁律

1. **射线必须真的追**：S0、S3、S4 中的每一条射线都由内核在给定电子密度剖面上数值积分得到（球面分层介质，布格定律 / 射线微分方程）。**禁止**用"在固定高度画一条折线"的镜面示意冒充射线追踪；镜面模型只能作为明确标注的**对照算法**出现在对账卡里。
2. **剖面是输入，不是真相**：本章的电子密度剖面是教学模型（查普曼层的叠加）。所有由它导出的 MUF、跳距、TEC 读数**必须**带"模型剖面"角标；涉及真实电离层状态时只能指向实测或权威模型（国际参考电离层 IRI、ITU-R P.1239 / P.533），**不得**把教学剖面的数字说成某时某地的预报。
3. **昼夜与太阳活动是"示意驱动"**：S1、S4 的时间轴用简化规律驱动层参数（E 层按太阳天顶角的查普曼规律；F2 层用可调的昼/夜插值）。页面上**必须**注明"示意"，并提供把层参数改为手动的开关。
4. **频率是有符号的故事**：凡同时出现"相速大于光速"的地方，**必须**在同一屏内给出群速与 $v_pv_g=c^2$，并说明信息与能量以群速传播；AI 副驾同此。
5. **极化动画不许摆拍**：S5 中极化面随路径的旋转角由 $\Omega(s)=\dfrac{K}{f^2}\int_0^sN_eB_L\,ds'$ 沿路径逐点积分得到，电子密度取自当前剖面；改变频率、剖面或磁场，动画必须随之改变。

### 0.2 交付物清单（增量）

| 编号 | 交付物 | 优先级 |
|---|---|---|
| DL-1.11 | 第 11 章网页（`content/ch11/`） | P0 |
| DL-2.11 | 内核子模块 `em-kernel/prop-iono`：`chapman`、`plasma`、`ionogram`、`raytrace-iono`、`muf`、`absorption`、`faraday`、`gnss`、`scint` | P0（`scint` 为 P1） |
| DL-3.11 | 推导脚本 `derivations/ch11/D1–D6.yaml` | P0 |
| DL-4.11 | 沙盒 S0–S7 | S0–S6 为 P0；S7 为 P1 |
| DL-5.11 | AI 第 11 章配置（工具、M1–M9、W1–W3） | P1 |
| DL-6.11 | MC-1~MC-16、SRS-01~10、挑战 C1–C4 | P1 |

---

## 1. 产品定位与设计哲学

### 1.1 北极星体验

> 读者在 45 分钟内**亲手**做三件事：对着一层电离层打出一把扇形的射线，慢慢升高频率，看仰角高的射线一条接一条穿出去、落地点越推越远，地面上空出一圈收不到信号的"寂静区"；拖动时间轴从正午到午夜，看可用的频率窗口像潮水一样涨落，白天用的频率到了夜里直接射向太空；再让一束线极化波穿过电离层，看它的极化面一路旋转——137 MHz 转了四圈，1.5 GHz 只偏了十一度。合上页面时，他能回答：**同一层天空，为什么对短波是镜子，对微波是窗户，对导航信号是一块带刻度的毛玻璃。**

### 1.2 三条认知主线

| 主线键 | 主线 | 核心问题 | 关键概念 |
|---|---|---|---|
| `mirror` | **① 镜子主线**（Why does the sky reflect?） | 稀薄的电离气体凭什么把电波弹回来？ | 电离与分层 → 等离子体频率 → 折射率小于 1 → 临界频率与全反射 |
| `hop` | **② 跳传主线**（How to use the mirror?） | 斜着打上去能用多高的频率？落在多远？什么时候不灵？ | 正割定律 → MUF → 跳距与寂静区 → D 层吸收与 LUF → 昼夜选频 |
| `through` | **③ 穿透主线**（What does passing through cost?） | 穿过去的信号被动了什么手脚？ | 地磁场与双折射 → 法拉第旋转 → 群时延与相位超前 → 双频校正 → 闪烁 |

### 1.3 本章体验原则（强调）

- **一条贯穿链路**：一条 2000 km 的短波链路。11.2 问"垂直打上去多高的频率会穿透"；11.3 为它算 MUF、看盲区、从正午走到午夜换频率。穿透主线的两个配角：137 MHz 低轨气象卫星下行（法拉第旋转的"重灾区"）与 1575.42 MHz 导航信号（电离层时延）。
- **先看见，再推导**：每一节都先让读者在沙盒里看到现象（射线掉头、盲区出现、极化面旋转），再进入推导。推导只保留 6 条，每条不超过 7 步。
- **昼夜是一根全章通用的滑块**：页面顶部常驻"地方时"滑块（0–24 h），联动 S1、S3、S4、S5 的剖面。
- **老朋友**："↩ 10.1 折射率与射线弯曲——同一套斯涅尔定律，换了一种介质""↩ 3.3 线极化 = 两个反向圆极化之和""↩ 4.2 天线架高与仰角波瓣""↩ 9.5 地表面波——白天的中波靠它，夜里多出一条天波"。

---

## 2. 学习目标、先修与范围

### 2.1 学习目标

| 编号 | 目标 | 层级 | 对应评估 |
|---|---|---|---|
| LO1 | 说出 D、E、F1、F2 各层的高度、成因与昼夜、季节、太阳活动周期的变化规律，用查普曼层解释峰值的形成 | 记忆/理解 | MC-1~3 |
| LO2 | 由电子密度计算等离子体频率与折射率，解释相速、群速、截止与垂直入射的临界频率，读懂电离图 | 应用 | MC-4~6，G1 |
| LO3 | 用正割定律计算斜入射的最高可用频率，解释跳距、寂静区与多跳传播 | 应用/分析 | MC-7~9，G2，C1，C2 |
| LO4 | 说明 D 层吸收的频率与昼夜规律，由 MUF 与 LUF 确定可用频率窗口并选择工作频率 | 分析/评价 | MC-10~11，G3 |
| LO5 | 解释地磁场引起的双折射与法拉第旋转，计算旋转角及其对线极化链路的失配损失，说明圆极化的作用 | 应用 | MC-12~13，C3 |
| LO6 | 计算电离层群时延与相位超前，推导并使用双频无电离层组合，说明其代价 | 应用 | MC-14~15，C4 |
| LO7 | 定性说明电离层闪烁的成因、频率依赖与地理分布 | 理解 | MC-16 |
| LO8 | 为一条短波链路制定昼夜频率计划，或为一条穿越电离层的星地链路评估极化与时延影响 | 创造 | Capstone W1–W3 |

### 2.2 先修知识

- 第 10 章：折射率、射线弯曲、斯涅尔定律在分层介质中的形式
- 第 3 章：极化、极化失配、圆极化的分解（3.3）；第 4 章：天线架高与仰角方向图（4.2）
- 第 1–2 章：平面波、相速；群速概念（11.2 提供"群速一分钟"浮层）
- 物理：牛顿第二定律、洛伦兹力；不要求等离子体物理基础

### 2.3 范围

**包含**：电离层的成因与分层、查普曼层、昼夜/季节/太阳活动变化（定性 + 示意模型）；冷等离子体的折射率（无碰撞、无磁场）、等离子体频率、相速与群速、截止；垂直探测、虚高与电离图；斜入射的正割定律、最高可用频率、最佳工作频率、跳距与寂静区、多跳；碰撞与 D 层吸收、最低可用频率；地磁场下的准纵向近似、寻常波与非常波、法拉第旋转；群时延、相位超前、总电子含量、双频无电离层组合；闪烁的定性描述与相位屏模型（P1）。

**不包含**（延伸阅读）：阿普尔顿–哈特里公式的完整推导与任意传播角的数值求解（只给准纵向近似，完整式列于 §9.2 供内核 P1 选项）；电离层预报模型（IRI、ITU-R P.533）的实现；突发 E 层、电离层暴、极光带吸收的预测；短波大气噪声（ITU-R P.372）的数值；导航电文中的单频改正模型系数。

---

## 3. 本章科学约定（增量）

### 3.1 记号

- **电子密度** $N_e$（m⁻³）——**不**写作 $N$（第 10 章的折射率）。**总电子含量** $\mathrm{TEC}=\int N_e\,ds$，单位 TECU（1 TECU = $10^{16}$ m⁻²）；垂直 TEC 记作 VTEC，斜路径记作 STEC。
- **等离子体频率** $f_p=\dfrac{1}{2\pi}\sqrt{\dfrac{N_ee^2}{\varepsilon_0m_e}}=8.979\sqrt{N_e}$ Hz；$f_p^2=80.62\,N_e$。归一化量 $X=f_p^2/f^2$。
- **折射率**（无碰撞、无磁场）$n=\sqrt{1-X}$。$e^{j\omega t}$ 约定下，有碰撞时 $n^2=1-\dfrac{X}{1-jZ}$，$Z=\nu/\omega$（$\nu$ 为电子碰撞频率）。
- **临界频率**：某层峰值处的等离子体频率，记作 $f_oE$、$f_oF_2$（寻常波）；非常波 $f_xF_2\approx f_oF_2+f_H/2$。
- **电子回旋频率** $f_H=\dfrac{eB}{2\pi m_e}$（$B=50$ μT 时 1.40 MHz）；$Y=f_H/f$；纵向分量 $Y_L=Y\cos\theta_B$，$\theta_B$ 为传播方向与地磁场的夹角；$B_L=B\cos\theta_B$。
- **几何**：入射角 $\phi_0$ 为射线在反射层处与当地竖直方向的夹角；发射仰角 $\theta_e$ 沿用第 10 章；虚高 $h'$；跳距 $d_{\text{skip}}$；地面距离 $d$。
- **查普曼层**：峰值密度 $N_m$、峰高 $h_m$、标高 $H$、太阳天顶角 $\chi$；约化高度 $z=(h-h_m)/H$。
- **法拉第旋转** $\Omega=\dfrac{K}{f^2}\int N_eB_L\,ds$，$K=\dfrac{e^3}{8\pi^2\varepsilon_0m_e^2c}=2.3648\times10^{4}$（SI）。
- **电离层时延**（一阶）：群时延对应的距离误差 $\Delta\rho=+\dfrac{40.31}{f^2}\mathrm{TEC}$（米）；载波相位对应 $-\dfrac{40.31}{f^2}\mathrm{TEC}$。
- **频率缩写**：MUF（最高可用频率）、LUF（最低可用频率）、FOT（最佳工作频率，取 0.85 MUF）。

### 3.2 符号增量（`symbols.yaml` 追加）

```yaml
N_e:     {tex: 'N_e',            token: medium, name: 电子密度,                 unit: 'm^-3', live: kernel.Ne}
f_p:     {tex: 'f_p',            token: phase,  name: 等离子体频率,             unit: MHz,   live: kernel.fp}
X_pl:    {tex: 'X',              token: index,  name: 归一化量 f_p²/f²,          live: kernel.X}
n_ion:   {tex: 'n',              token: medium, name: 电离层折射率,             live: kernel.n}
f_o:     {tex: 'f_oF_2',         token: phase,  name: F2 层临界频率,            unit: MHz,   live: kernel.foF2}
h_virt:  {tex: "h'",             token: geom,   name: 虚高,                     unit: km,    live: kernel.hVirt}
phi_0:   {tex: '\phi_0',         token: geom,   name: 层上入射角（自竖直起算）, unit: deg,   live: kernel.phi0}
chi_s:   {tex: '\chi',           token: geom,   name: 太阳天顶角,               unit: deg,   live: state.chi}
N_m:     {tex: 'N_m',            token: medium, name: 层峰值电子密度}
h_m:     {tex: 'h_m',            token: geom,   name: 层峰高度,                 unit: km}
H_sc:    {tex: 'H',              token: geom,   name: 标高,                     unit: km}
MUF:     {tex: '\mathrm{MUF}',   token: beam,   name: 最高可用频率,             unit: MHz,   live: kernel.muf}
LUF:     {tex: '\mathrm{LUF}',   token: beam,   name: 最低可用频率,             unit: MHz,   live: kernel.luf}
d_skip:  {tex: 'd_{\text{skip}}', token: geom,  name: 跳距,                     unit: km,    live: kernel.skip}
f_H:     {tex: 'f_H',            token: phase,  name: 电子回旋频率,             unit: MHz}
B_L:     {tex: 'B_L',            token: hfield, name: 地磁场沿传播方向的分量,   unit: 'μT',  live: state.BL}
TEC:     {tex: '\mathrm{TEC}',   token: medium, name: 总电子含量,               unit: TECU,  live: kernel.tec}
Omega_F: {tex: '\Omega',         token: phase,  name: 法拉第旋转角,             unit: deg,   live: kernel.faraday}
d_rho:   {tex: '\Delta\rho',     token: amp,    name: 电离层距离误差,           unit: m,     live: kernel.ionoDelay}
```

> **符号避让**：电子密度一律写 $N_e$；本章 $H$ 是标高（第 10 章的轨道高度在本章写作 $H_{\text{轨}}$）；$\chi$ 是太阳天顶角；$e$ 是元电荷（自然常数用 $\exp$）；$\Omega$ 是法拉第旋转角（立体角在本章不出现）；$X$、$Y$、$Z$ 是磁离子理论的归一化量，不是坐标。

### 3.3 标准术语表（增量）

| 中文 | 英文 | 缩写 |
|---|---|---|
| 电离层（D、E、F1、F2 层） | Ionosphere (D, E, F1, F2 Layers) | — |
| 查普曼层 | Chapman Layer | — |
| 等离子体频率 / 回旋频率 | Plasma Frequency / Gyrofrequency | $f_p$ / $f_H$ |
| 临界频率 | Critical Frequency | $f_oF_2$ 等 |
| 虚高 / 电离图 | Virtual Height / Ionogram | $h'$ |
| 天波 / 跳距 / 寂静区 | Sky Wave / Skip Distance / Skip (Silent) Zone | — |
| 正割定律 | Secant Law | — |
| 最高 / 最低可用频率 | Maximum / Lowest Usable Frequency | MUF / LUF |
| 最佳工作频率 | Frequency of Optimum Traffic | FOT |
| 寻常波 / 非常波 | Ordinary / Extraordinary Wave | O / X |
| 法拉第旋转 | Faraday Rotation | — |
| 总电子含量 | Total Electron Content | TEC |
| 群时延 / 相位超前 | Group Delay / Phase Advance | — |
| 无电离层组合 | Ionosphere-Free Combination | IF |
| 闪烁 | Scintillation | — |
| 近垂直入射天波 | Near-Vertical-Incidence Skywave | NVIS |

---

## 4. 视觉语言（增量）

- **电离层是发光的层**：电子密度用 `--c-medium-3` 的明度梯度表示（越密越深）；各层峰值处画一条细的 `--c-rule` 等值线并标层名。昼夜切换时颜色平滑过渡，D 层在夜间淡出。剖面图右侧常驻一条 $N_e(h)$ / $f_p(h)$ 曲线，与色层对齐。
- **射线**：沿用 `<RayScene>`。返回地面的射线 `--c-beam` 实线；穿透的射线在离开电离层顶后转为 `--c-approx` 虚线并在画面边缘淡出；被 D 层明显吸收的射线段按累计吸收降低不透明度。落地点画小三角，寂静区在地面上用 `--c-warn` 斜线纹理标出。
- **地球是弯的**：射线追踪图使用真实比例的弯曲地球（纵向夸张 ×N 角标常驻，默认 ×2）；不用第 9 章的展平画法——天波的跳距与地球曲率同量级。
- **电离图**：横轴频率（线性或对数），纵轴虚高；寻常波迹线 `--c-beam`，非常波迹线 `--c-phase` 虚线；临界频率处迹线向上翘起的"尖角"标注 $f_oE$、$f_oF_2$。
- **频率窗口图**：横轴地方时 0–24 h，纵轴频率；MUF 曲线 `--c-beam`，LUF 曲线 `--c-warn`，二者之间填充 `--c-visible`（可用窗口），FOT 为窗口内虚线；当前工作频率为可拖的水平线，其落在窗口外的时段加红色底纹。
- **极化演化**：沿传播方向排列的一串小电场矢量（`--c-efield`），构成一条扭转的"带子"；寻常/非常两个圆极化分量可分别显示为 `--c-beam`、`--c-phase` 的两条螺旋。接收端画天线的极化方向与入射极化的夹角扇形。
- **时延**：码（群）时延用向右的 `--c-amp` 箭头，载波相位超前用向左的 `--c-phase` 箭头，等长反向——"码相分歧"的图形记号。

---

## 5. 章节叙事蓝图（逐节分镜）

### 5.0 总览

| 节 | 标题 | 主线 | 核心组件 | 推导 | 门控 | 时长 |
|---|---|---|---|---|---|---|
| 11.0 | 开篇：天黑之后，收音机里多出来的电台 | — | S0 | — | — | 2 min |
| 11.1 | 电离层分层结构与演化 | ① | S1 | D1 | — | 7 min |
| 11.2 | 等离子体频率、折射率色散与全反射 | ① | S2 | D2 | G1 找到临界频率 | 9 min |
| 11.3 | 临界频率、MUF、LUF 与寂静盲区 | ② | S3, S4 | D3, D4 | G2 把信号送到 2000 km；G3 排一张昼夜频率表 | 13 min |
| 11.4 | 地磁场与法拉第旋转 | ③ | S5 | D5 | — | 8 min |
| 11.5 | 电离层色散、闪烁与 GNSS 双频校正 | ③ | S6, S7 | D6 | — | 8 min |
| 11.W | 工作坊：和天空打交道 | 综合 | AI 画布 + S3/S4/S5/S6 | — | 通关挑战 | 15–30 min |
| 11.R | 本章回顾 | — | 昼夜总图 + 知识图谱 | — | — | 3 min |

---

### 11.0 开篇：天黑之后，收音机里多出来的电台

**分镜**：
1. **全出血英雄画面（S0）**：一幅跨越数千千米的弯曲地球剖面，上方是发着微光的电离层。左端一座发射台向不同仰角打出一把射线（**实时射线追踪**）。画面随时间从黄昏滑向深夜：贴近地面的 D 层渐渐熄灭，原本被它吞掉的低频射线开始抵达远方；高层电子密度下降，原本被弹回的高频射线一条条穿出、射向太空。
2. 一行字："**在几百千米高的地方，阳光把空气变成了一面镜子。**"滚动后第二行："**这面镜子会变形，会漏，还有脾气。**"
3. 三张问题卡（11.R 回收）：
   - **为什么夜里能收到千里之外的中波、短波电台，白天不行？**（→ 11.1–11.3）
   - **为什么短波电台在几百千米处反而收不到，更远处又能收到？**（→ 11.3）
   - **电离层对卫星信号"透明"——那导航为什么还要为它专门多发一个频率？**（→ 11.4–11.5）

---

### 11.1 电离层分层结构（D/E/F1/F2）与昼夜、季节及太阳活动周期演化

**目的**：知道镜子在哪、由什么做成、什么时候厚什么时候薄。

**分镜**：
1. 文字："60 千米以上，空气稀薄到被太阳的紫外线和 X 射线打掉电子后，电子要过很久才能找到离子复合。于是那里常年飘着一层自由电子。"
2. **推导 D1**（越往上辐射越强、空气越稀 → 电离产生率在某个高度最大 → 查普曼层 → 峰值随太阳天顶角的变化）。
3. **S1 电离层剖面生成器**（宽幅）：左为 $N_e(h)$ 与 $f_p(h)$ 剖面（对数横轴），四层可单独开关；右为层参数面板与读数；顶部"地方时"与"太阳活动"滑块。
4. 分层卡片（与 S1 高亮联动）：

   | 层 | 高度 | 白天峰值电子密度量级 | 夜间 | 对电波的主要作用 |
   |---|---|---|---|---|
   | D | 60–90 km | $10^{8}$–$10^{9}$ m⁻³ | 基本消失 | 吸收中波、短波低端 |
   | E | 90–140 km | 约 $10^{11}$ m⁻³ | 大幅减弱 | 反射中波与短波低端 |
   | F1 | 140–210 km | 约 $2\times10^{11}$ m⁻³ | 并入 F2 | 夏季白天可见 |
   | F2 | 210–500 km | $10^{12}$ m⁻³ 量级 | 减弱但**不消失** | 远距离短波的主反射层 |

   （表中数值为量级说明，带"典型量级"角标。）
5. 体验节拍（S1）：
   - 只开一层查普曼层（$N_m=10^{12}$ m⁻³，$h_m=300$ km，$H=50$ km，正午）：峰值等离子体频率 8.98 MHz；垂直总电子含量 20.7 TECU，其中三分之二在峰值以上。
   - 把太阳天顶角拖到 60°：峰值密度降到 71%（$\sqrt{\cos\chi}$），峰高抬升 35 km。
   - 拖"地方时"到午夜：D 层消失，E 层几乎消失；F2 层降到白天的几分之一但仍然存在。"高处空气太稀，电子找不到离子复合——F2 层靠'存货'撑过整夜。"
   - 拖"太阳活动"滑块：F2 峰值密度成倍变化（示意）。"太阳黑子十一年一个周期，短波的'好年景'也是。"
6. **"你可能以为……"卡片（M1）**："电离层是一层固定高度的'壳'？"
7. **微检 MC-1 ~ MC-3**。

---

### 11.2 等离子体频率 $\omega_p$、折射率色散与全反射临界条件

**目的**：自由电子怎样把折射率变得小于 1；什么频率会被弹回。

**分镜**：
1. 文字："电波进入电离层，电场推着自由电子来回晃动。晃动的电子自己也辐射，而且恰好与原来的波'唱反调'。"
2. **推导 D2**（电子运动方程 → 等效介电常数 → 等离子体频率 → 折射率 → 相速、群速 → 截止）。
3. **S2 等离子体色散仪与虚拟测高仪**（宽幅）：左为色散关系图（$n$、$v_p/c$、$v_g/c$ 随 $f/f_p$）；中为垂直探测动画（一个波包沿剖面上行、减速、在 $f_p(h)=f$ 处掉头）；右为随扫频逐点画出的电离图。
4. 体验节拍：
   - $f_p=8.98$ MHz 的等离子体里：10 MHz 的波 $n=0.44$，相速 2.27$c$，群速 0.44$c$；30 MHz 时 $n=0.954$；1575 MHz 时 $n=0.999984$。"频率越高，电子越跟不上，电离层越像真空。"旁注卡："相速超过光速不违反相对论——信号走的是群速，$v_pv_g=c^2$。"（M2）
   - 低于 $f_p$：$n$ 变成纯虚数，波进不去——全反射。
   - 垂直探测（单层查普曼剖面）：5 MHz 的脉冲在 220 km 处折回，但回波时间对应的"虚高"是 249 km——"它在接近反射点时越走越慢。"7 MHz：真高 243 km，虚高 291 km；8.9 MHz：真高 287 km，虚高 456 km。
   - 扫频：电离图上的迹线在接近 8.98 MHz 时陡然上翘，随后回波消失——"穿透了。这个频率就是临界频率 $f_oF_2$。"
5. **门控 G1：找到临界频率**——"用虚拟测高仪对一层未知的电离层扫频，读出它的临界频率，并算出峰值电子密度。"（内核按种子随机给出 $N_m\in[3,15]\times10^{11}$ m⁻³。）判定：临界频率误差 ≤ 0.2 MHz 且 $N_m$ 误差 ≤ 6%。通过后的洞察卡："$N_m=f_o^2/80.6$——测高仪用一个频率读数，量出了三百千米高处的电子密度。"
6. **"你可能以为……"卡片（M2、M3）**。
7. **微检 MC-4 ~ MC-6**。

---

### 11.3 临界频率 $f_c$、最大可用频率（MUF）、最低可用频率（LUF）与寂静盲区

**目的**：斜着打能用更高的频率；频率高了会出现盲区；频率低了被 D 层吃掉；可用的只是中间一个随昼夜移动的窗口。

**分镜**：
1. 文字："垂直打上去，超过临界频率就穿透了。可通信不是垂直打——是斜着打向远方。"
2. **S3 电离层射线追踪沙盒**（宽幅粘性，本章标志性交互之一）：弯曲地球剖面 + 电离层色层；发射点打出一把仰角 2°–90° 的射线。下方两条辅助曲线：落地距离–仰角、反射高度–仰角。频率滑块在最显眼处。
3. **推导 D3**（分层介质的斯涅尔定律 → 反射条件 → 正割定律 → MUF → 跳距）。回声徽标："↩ 10.1：同一条定律。对流层里折射率只差万分之几，射线弯一点点；这里折射率可以降到零，射线掉头。"
4. 体验节拍（单层查普曼剖面，$f_oF_2=8.98$ MHz）：
   - 8 MHz（低于临界频率）：所有仰角的射线都返回，包括竖直向上的那条。地面没有盲区。
   - 10 MHz：仰角高于 62° 的射线穿透；最近的落地点在 **443 km**——发射台周围出现一圈寂静区。
   - 15 MHz：高于 33° 的全部穿透；跳距 **1087 km**。20 MHz：跳距 **1686 km**。25 MHz：跳距 2456 km——"贯穿链路的 2000 km 接收点掉进了盲区。"
   - 观察落地距离–仰角曲线：它有一个最小值（跳距）。最小值两侧各有一条射线落在同一距离上——低仰角的"低射线"和接近穿透的"高射线"。
   - 低仰角射线最远只能到约 3000 km（射线与地面相切）；更远要靠多跳——打开"多跳"开关，看射线在地面反射后再次上行。
5. 对账卡"镜面模型 vs 射线追踪"：把电离层当作 300 km 高的镜面，2000 km 的 MUF 是 $8.98\times2.816=25.3$ MHz；在同一查普曼剖面上真实追踪，答案是 **22.3 MHz**。"镜面模型用起来方便，但'镜子的高度'其实随频率和仰角变化。"
6. **门控 G2：把信号送到 2000 km**——"选一个频率和仰角，让射线落在 2000 ± 30 km 处，频率尽量高。"判定：射线落点在容差内且频率 ≥ 20 MHz（内核最高约 22.3 MHz）。通过后："工程上不会贴着 MUF 用——电离层稍有起伏就断了。取八五折，叫最佳工作频率。"
7. 文字过渡："频率低一点保险。那为什么不干脆用很低的频率？"
8. **推导 D4**（电子与中性分子碰撞 → 吸收 → 与频率平方成反比 → D 层只在白天存在 → LUF）。
9. **S4 MUF/LUF 选频台**（宽幅）：上为频率窗口图（24 小时）；下为当前时刻的链路剖面（射线 + D 层吸收着色）。
10. 体验节拍（贯穿链路 2000 km；**示意昼夜模型**：春秋分、纬度 30°，$f_oF_2$ 在 14 时最高 9 MHz、凌晨 2 时最低 4 MHz；镜面高度 300 km；教学吸收模型，可承受吸收 20 dB——定义见 §8 S4）：
    - 正午：MUF 24.0 MHz，LUF 7.3 MHz——窗口很宽，FOT 20.4 MHz。此时 5 MHz 的信号在 D 层里要损失 37 dB，1 MHz 的中波则是两百多 dB。
    - 18 时：太阳落到地平线，D 层消退，LUF 掉到 2 MHz 以下；MUF 20.4 MHz，开始下滑。
    - 午夜：MUF 只有 11.5 MHz，FOT 9.8 MHz。"白天的 18 MHz 到了夜里直接穿出电离层。"
    - 把工作频率固定在 15 MHz 播放一昼夜：只有 7:24–20:36 之间可通；换成 18 MHz：8:54–19:06。
    - 回到 11.0 的问题："夜里中波电台变多"——切到 1 MHz：白天 D 层吸收极大，天波不通，只剩地表面波（↩ 9.5）；夜里 D 层消失，E/F 层把天波送到上千千米外。
11. **门控 G3：排一张昼夜频率表**——"为贯穿链路从 5、7、10、14、18、21 MHz 六个可用频点中，给 12 时、18 时、0 时、5 时各选一个：落在 [LUF, MUF] 内，且是不超过 FOT 的最高频点。"判定（示意昼夜模型）：**18 / 14 / 7 / 10 MHz**（FOT 依次为 20.4、17.3、9.8、10.2 MHz）；每个时段至多差一档且须在窗口内。
12. 天线回声卡："↩ 4.2：水平振子架多高，决定了它的主瓣仰角。2000 km 需要约 12° 的低仰角——天线得架到一个波长以上；300 km 内的近距离通信反而要让波束朝天（近垂直入射天波）。"
13. **"你可能以为……"卡片（M4、M5、M6）**。
14. **微检 MC-7 ~ MC-11**。

---

### 11.4 地磁场与法拉第旋转：为什么卫星线极化波会"转着圈"到达地面？

**目的**：有了地磁场，电离层变成"各向异性"的；线极化穿过去会被扭转。

**分镜**：
1. 文字："到这里，我们一直忽略了一件事：电离层泡在地球的磁场里。电子被电场推着晃动的同时，还被磁场拽着打转。"
2. 回声徽标："↩ 3.3：线极化 = 一个左旋圆极化 + 一个右旋圆极化。"
3. **推导 D5**（磁场中的电子：两种旋向感受到不同的折射率 → 两个圆极化分量相速不同 → 合成的线极化面旋转 → 旋转角公式）。
4. **S5 法拉第旋转极化演化器**（宽幅粘性，本章标志性交互之二）：左为三维视图——一束波自卫星向下穿过电离层，沿途一串电场矢量构成的"带子"逐渐扭转；右上为寻常/非常两个圆极化分量的相位差累积曲线；右下为接收端：入射极化方向与接收天线极化方向的夹角、失配损失。
5. 体验节拍（$\mathrm{TEC}=50$ TECU，$B_L=40$ μT）：

   | 频率 | 旋转角 | 线极化接收的失配 |
   |---|---|---|
   | 137 MHz | 1444°（4.0 圈） | 取决于余数，可在 0 到 ∞ dB 之间任意变化 |
   | 435 MHz | 143° | 1.9 dB（且随 TEC 变化剧烈） |
   | 1575 MHz | 10.9° | 0.16 dB |
   | 4 GHz | 1.7° | 可忽略 |
   | 12 GHz | 0.19° | 可忽略 |

   "旋转角与频率的平方成反比。137 MHz 的气象卫星信号穿过电离层转了四圈，而 TEC 一天之内能变化好几倍——线极化天线对它来说等于抽奖。"
   - 把接收天线换成圆极化：失配恒为 3 dB（线发圆收）；收发都用同旋向圆极化：0 dB，与旋转角无关。"这就是卫星通信与导航偏爱圆极化的原因之一。"（M7）
   - 把传播方向调到与地磁场垂直（$B_L=0$）：旋转消失。
6. 双折射小节：有磁场时，垂直探测的回波分裂成两条迹线——寻常波与非常波，临界频率相差约 $f_H/2=0.70$ MHz。在 S2 打开"地磁场"开关即可看到（P1）。
7. 前向/回声："↩ 10.3 雨致去极化——那是幅度与相位的差异，频率越高越严重；法拉第旋转相反，频率越低越严重。两者在 C 波段附近'交班'。"
8. **"你可能以为……"卡片（M7）**。
9. **微检 MC-12、MC-13**。

---

### 11.5 电离层色散、闪烁与卫星导航（GNSS）双频无电离层组合校正

**目的**：穿过电离层的信号被"拖慢"了多少；怎样把这笔误差消掉；什么情况下连消都消不掉。

**分镜**：
1. 文字："导航定位量的是信号从卫星到接收机走了多久。电离层里群速小于光速——信号迟到了，接收机便以为卫星更远。"
2. **推导 D6**（高频下折射率的一阶近似 → 群折射率 → 群时延 → 相位超前 → 两个频率的时延之比已知 → 无电离层组合）。回声徽标："↩ 11.2 群速小于 $c$，相速大于 $c$。"
3. **S6 GNSS 双频校正台**（宽幅）：左为卫星–电离层薄壳–接收机几何（仰角可拖）；中为两个频点的"尺子"——真实距离、各频点测得的伪距；右为组合计算卡与读数。
4. 体验节拍：
   - 垂直 TEC = 50 TECU（白天中低纬度的较高值），卫星在天顶：L1（1575.42 MHz）测距多出 **8.12 m**（27 ns）；L2（1227.60 MHz）多出 13.37 m。
   - 仰角降到 30°：穿过电离层的斜路径拉长 1.75 倍，L1 误差 14.2 m；10° 时 2.79 倍，22.6 m。
   - 两个频点的误差之差：L2 − L1 = 5.25 m。"误差本身不知道，但两个频点误差的**比例**是确定的（$\propto1/f^2$）。"
   - 点击"组合"：$\rho_{\mathrm{IF}}=2.546\rho_1-1.546\rho_2$，电离层项精确抵消。代价面板：测量噪声被放大 **2.98 倍**。
   - 反过来用：由 $\rho_2-\rho_1$ 直接算出 TEC——每 1 m 的差对应 9.52 TECU。"双频接收机顺便成了电离层探测仪。"
   - 载波相位：同样大小、**相反符号**——码被推迟 8.12 m，相位却"提前"8.12 m。两者相差 16.2 m。（M8）
5. 单频用户卡片：没有第二个频率时，只能用导航电文里的经验模型改正（约能消除一半左右），或接收增强系统播发的改正数。
6. **闪烁**（P1，S7 相位屏演示）：电离层里有尺度从米到千米的不规则体，像一块凹凸不平的毛玻璃。穿过它的波前变得起伏不平，传播到地面后互相干涉，信号幅度和相位快速抖动。读数：$S_4$ 指数。要点卡：赤道两侧（日落后）与极区最严重；随频率升高而减弱（幅度闪烁大致按 $f^{-1.5}$）；严重时导致接收机失锁——"这是双频也消不掉的。"
7. **"你可能以为……"卡片（M8、M9）**。
8. **微检 MC-14 ~ MC-16**。

---

### 11.W 工作坊：和天空打交道

见 §10.7。页面形态：左侧 AI 决策画布（6 节点），右侧随节点切换 S3/S4/S5/S6；底部自动汇总《电离层影响评估与频率计划》。

### 11.R 本章回顾

1. 三主线各一张总结卡：一句话 + 一个公式 + 一个数（$f_p=8.98\sqrt{N_e}$ Hz；$\mathrm{MUF}=f_o\sec\phi_0$；$\Delta\rho=40.3\,\mathrm{TEC}/f^2$）。
2. 回收三个问题。"昼夜总图"：一张 24 小时的图，上半是电离层剖面随时间的变化，下半是三条频率曲线（MUF、LUF、贯穿链路的工作频率）。
3. "一层天空，三种身份"对照卡：对短波（3–30 MHz）是镜子；对甚高频以上是窗户；对 100 MHz–2 GHz 的星地信号是带刻度的毛玻璃（$1/f^2$）。
4. 传播篇进度卡：第 9 章地面、第 10 章大气、第 11 章电离层——"三章讲的都是确定的路径。下一章，路径多到数不清，只能用统计来描述。"（→ 第 12 章）
5. SRS-01~10 一键加入。

---

## 6. 本章知识图谱

### 6.1 节点（`kg_nodes.json`）

```json
[
  {"id":"ext.ch10.refractivity","label":"折射率与射线弯曲","type":"external","ref":"ch10.c.refractivity"},
  {"id":"ext.ch10.satlink","label":"星地链路预算","type":"external","ref":"ch10.c.satlink"},
  {"id":"ext.ch10.xpd","label":"雨致去极化","type":"external","ref":"ch10.c.xpd"},
  {"id":"ext.ch03.polellipse","label":"极化与圆极化分解","type":"external","ref":"ch03.c.polellipse"},
  {"id":"ext.ch03.plf","label":"极化失配","type":"external","ref":"ch03.c.plf"},
  {"id":"ext.ch04.height","label":"天线架高与仰角波瓣","type":"external","ref":"ch04.c.height"},
  {"id":"ext.ch09.groundwave","label":"地表面波","type":"external","ref":"ch09.c.groundwave"},

  {"id":"c.layers","label":"电离层分层（D/E/F1/F2）","type":"concept","section":"11.1","sandbox":"S1"},
  {"id":"c.chapman","label":"查普曼层","type":"theorem","section":"11.1","derivation":"D1","sandbox":"S1"},
  {"id":"c.variation","label":"昼夜、季节与太阳活动周期","type":"concept","section":"11.1","sandbox":"S1"},
  {"id":"c.plasma","label":"等离子体频率与折射率","type":"theorem","section":"11.2","derivation":"D2","sandbox":"S2"},
  {"id":"c.vpvg","label":"相速、群速与色散","type":"concept","section":"11.2","derivation":"D2","sandbox":"S2"},
  {"id":"c.critical","label":"临界频率与垂直探测","type":"theorem","section":"11.2","derivation":"D2","sandbox":"S2"},
  {"id":"c.ionogram","label":"虚高与电离图","type":"method","section":"11.2","sandbox":"S2"},
  {"id":"c.secant","label":"正割定律","type":"theorem","section":"11.3","derivation":"D3","sandbox":"S3"},
  {"id":"c.muf","label":"最高可用频率 MUF 与 FOT","type":"engineering","section":"11.3","derivation":"D3","sandbox":"S4"},
  {"id":"c.skip","label":"跳距与寂静区","type":"concept","section":"11.3","derivation":"D3","sandbox":"S3"},
  {"id":"c.multihop","label":"多跳与高/低射线","type":"concept","section":"11.3","sandbox":"S3"},
  {"id":"c.absorption","label":"D 层吸收（∝1/f²）","type":"theorem","section":"11.3","derivation":"D4","sandbox":"S4"},
  {"id":"c.luf","label":"最低可用频率 LUF 与频率窗口","type":"engineering","section":"11.3","derivation":"D4","sandbox":"S4"},
  {"id":"c.magnetoionic","label":"地磁场与双折射（O/X 波）","type":"concept","section":"11.4","derivation":"D5","sandbox":"S5"},
  {"id":"c.faraday","label":"法拉第旋转","type":"theorem","section":"11.4","derivation":"D5","sandbox":"S5"},
  {"id":"c.tec","label":"总电子含量 TEC","type":"concept","section":"11.5","derivation":"D6","sandbox":"S6"},
  {"id":"c.groupdelay","label":"群时延与相位超前","type":"theorem","section":"11.5","derivation":"D6","sandbox":"S6"},
  {"id":"c.ifcombo","label":"双频无电离层组合","type":"method","section":"11.5","derivation":"D6","sandbox":"S6"},
  {"id":"c.scint","label":"电离层闪烁","type":"concept","section":"11.5","sandbox":"S7"},

  {"id":"fwd.ch12.fading","label":"多径与衰落的统计描述","type":"application","ref":"ch12.c.rayleigh"},
  {"id":"fwd.ch12.doppler","label":"多普勒扩展与相干时间","type":"application","ref":"ch12.c.doppler"},
  {"id":"fwd.ch12.e2e","label":"端到端系统设计","type":"application","ref":"ch12.c.e2e"}
]
```

### 6.2 边（`kg_edges.json`）

```json
[
  {"from":"c.layers","to":"c.chapman","type":"explains"},
  {"from":"c.chapman","to":"c.variation","type":"derives","note":"峰值 ∝ √cos χ"},
  {"from":"c.layers","to":"c.plasma","type":"explains","note":"有多少电子 → 多高的 f_p"},
  {"from":"ext.ch10.refractivity","to":"c.plasma","type":"analogy","note":"同是折射率，这次小于 1"},
  {"from":"c.plasma","to":"c.vpvg","type":"derives"},
  {"from":"c.plasma","to":"c.critical","type":"derives"},
  {"from":"c.vpvg","to":"c.ionogram","type":"explains","note":"群速变慢 → 虚高大于真高"},
  {"from":"c.critical","to":"c.ionogram","type":"derives"},
  {"from":"ext.ch10.refractivity","to":"c.secant","type":"prereq","note":"分层介质的斯涅尔定律"},
  {"from":"c.critical","to":"c.secant","type":"derives"},
  {"from":"c.secant","to":"c.muf","type":"derives"},
  {"from":"c.secant","to":"c.skip","type":"derives"},
  {"from":"c.skip","to":"c.multihop","type":"explains"},
  {"from":"ext.ch04.height","to":"c.muf","type":"applies","note":"低仰角需要高架天线"},
  {"from":"c.plasma","to":"c.absorption","type":"derives","note":"加入碰撞"},
  {"from":"c.variation","to":"c.absorption","type":"explains","note":"D 层只在白天"},
  {"from":"c.absorption","to":"c.luf","type":"derives"},
  {"from":"c.muf","to":"c.luf","type":"tradeoff","note":"窗口的上沿与下沿"},
  {"from":"ext.ch09.groundwave","to":"c.luf","type":"analogy","note":"中波：白天地波，夜间天波"},
  {"from":"c.plasma","to":"c.magnetoionic","type":"derives","note":"加入地磁场"},
  {"from":"ext.ch03.polellipse","to":"c.faraday","type":"prereq"},
  {"from":"c.magnetoionic","to":"c.faraday","type":"derives"},
  {"from":"ext.ch03.plf","to":"c.faraday","type":"applies"},
  {"from":"ext.ch10.xpd","to":"c.faraday","type":"analogy","note":"两种去极化，频率依赖相反"},
  {"from":"c.chapman","to":"c.tec","type":"derives"},
  {"from":"c.faraday","to":"c.tec","type":"explains","note":"Ω ∝ TEC"},
  {"from":"c.vpvg","to":"c.groupdelay","type":"derives"},
  {"from":"c.tec","to":"c.groupdelay","type":"derives"},
  {"from":"c.groupdelay","to":"c.ifcombo","type":"derives"},
  {"from":"ext.ch10.satlink","to":"c.groupdelay","type":"applies"},
  {"from":"c.layers","to":"c.scint","type":"explains","note":"不规则体"},
  {"from":"c.scint","to":"fwd.ch12.fading","type":"forward"},
  {"from":"c.multihop","to":"fwd.ch12.fading","type":"forward","note":"多条天波路径 → 衰落"},
  {"from":"c.variation","to":"fwd.ch12.doppler","type":"forward"},
  {"from":"c.muf","to":"fwd.ch12.e2e","type":"forward"}
]
```

布局分带：镜子主线左、跳传主线中、穿透主线右。

---

## 7. 动态公式推导剧场

组件规格、DSL 与行为见样章 §7.1–7.4。本章为"物理直觉与波场动画型"，推导控制在 6 条，每条都**必须**与一个沙盒双向联动。**以下 D1–D6 即正式内容，必须按原样录入。**

### 7.1 D1　查普曼层（§11.1，联动 S1）

```yaml
id: D1
title: 为什么电子密度会有一个峰
section: "11.1"
sandbox: S1
learning_objectives: [LO1]
steps:
  - id: s1
    depth: core
    tex: |
      q(h)\ \propto\ \underbrace{n_{\text{气}}(h)}_{\text{越低越稠}}\times\underbrace{I(h)}_{\text{越低越弱}}
    narration: 电离的快慢，等于"有多少气体分子可以被电离"乘以"还剩多少电离辐射"。阳光从上往下照：高处辐射强但气体稀，低处气体稠但辐射已被上面吸收殆尽。两头都不行——中间某个高度最合适。
    sandbox_state: {layers: [F2], view: production}
  - id: s2
    depth: core
    tex: |
      n_{\text{气}}\propto e^{-z},\qquad I=I_\infty\exp\!\big(-\sec\chi\;e^{-z}\big),\qquad z=\frac{h-h_m}{\T{H}{H}}
    narration: 气体密度随高度指数下降，标高 H 是它降到 1/e 的距离。辐射沿斜路径穿过大气被吸收，太阳越斜（天顶角 χ 越大），路越长，吸收越多。
    highlight: [H_sc, chi_s]
  - id: s3
    depth: core
    tex: |
      q(z,\chi)=q_m\exp\!\big(1-z-\sec\chi\;e^{-z}\big)
    narration: 两者相乘，得到查普曼产生率函数：下沿陡峭，上沿平缓。
    sandbox_focus: production_curve
  - id: s4
    depth: core
    tex: |
      \text{平衡：}\ q=\alpha N_e^{2}\qquad\Longrightarrow\qquad
      \boxed{\T{N}{N_e}(z,\chi)=N_m\exp\!\Big[\tfrac12\big(1-z-\sec\chi\;e^{-z}\big)\Big]}
    narration: 电子产生得多快，就复合得多快。复合需要一个电子碰上一个离子，速率正比于密度的平方——所以电子密度是产生率的平方根。
    highlight: [N_e, N_m]
    sandbox_state: {view: density, chi: 0}
    approx: {id: A1, drop: "扩散、输运、多种离子成分", condition: "E 层与 F1 层符合较好；F2 层受扩散控制，不服从此式（夜间也不消失）", meter: "S1 的'F2 夜间保持'开关"}
  - id: s5
    depth: core
    tex: |
      h_{\text{峰}}=h_m+H\ln\sec\chi,\qquad N_{\text{峰}}=N_m\sqrt{\cos\chi}
    narration: 太阳偏斜时，峰值升高、变弱。
    why: χ=60°：峰值密度降到 71%，峰高抬升 0.69H（H=50 km 时为 35 km）；临界频率按 cos^{1/4}χ 变化——降到 84%。
    sandbox_state_sequence:
      - {chi: 0, hold_ms: 1200}
      - {chi: 60, hold_ms: 1500}
      - {chi: 75, hold_ms: 1500}
    checkpoint:
      type: mcq
      prompt: 太阳天顶角从 0° 变到 60°，查普曼层的临界频率变为原来的多少？
      options: ["A. 50%", "B. 71%", "C. 84%"]
      answer: C
      feedback: {B: "那是峰值电子密度的比例。临界频率正比于密度的平方根。"}
  - id: s6
    depth: detail
    tex: |
      \mathrm{VTEC}=\int_0^\infty N_e\,dh=\sqrt{2\pi\mathrm e}\;N_mH=4.13\,N_mH\qquad(\chi=0)
    narration: 把整层电子从下到上数一遍，就是垂直总电子含量。N_m=10¹² m⁻³、H=50 km 时为 20.7 TECU。
```

### 7.2 D2　等离子体频率与折射率（§11.2，联动 S2）

```yaml
id: D2
title: 自由电子怎样把折射率变得小于 1
section: "11.2"
sandbox: S2
learning_objectives: [LO2]
steps:
  - id: s1
    depth: core
    tex: |
      m_e\frac{d\mathbf v}{dt}=-e\,\mathbf E\qquad\xrightarrow{\ e^{j\omega t}\ }\qquad\mathbf v=\frac{j\,e}{\omega m_e}\,\mathbf E
    narration: 电波的电场推着电子晃。电子很轻，也没有恢复力拉着它；频率越低，每个周期里它被推得越远、晃得越厉害。
    sandbox_state: {view: dispersion, f_over_fp: 2}
  - id: s2
    depth: core
    tex: |
      \mathbf J=-N_ee\,\mathbf v=-j\,\frac{N_ee^{2}}{\omega m_e}\,\mathbf E
      \qquad\Longrightarrow\qquad
      j\omega\varepsilon_0\mathbf E+\mathbf J=j\omega\varepsilon_0\Big(1-\frac{N_ee^{2}}{\varepsilon_0m_e\omega^{2}}\Big)\mathbf E
    narration: 晃动的电子形成电流。把它和位移电流合在一起看——电子电流与位移电流正好反相，抵掉了一部分。等效介电常数比真空小。
    why: ↩ 1.4：位移电流 jωε₀E 是"麦克斯韦接力"的关键一环；自由电子削弱了它。
  - id: s3
    depth: core
    tex: |
      \boxed{\T{fp}{f_p}=\frac{1}{2\pi}\sqrt{\frac{N_ee^{2}}{\varepsilon_0m_e}}=8.98\sqrt{N_e}\ \ \mathrm{Hz}}\qquad\quad\varepsilon_r=1-\frac{f_p^{2}}{f^{2}}
    narration: 括号里那个频率只由电子密度决定，叫等离子体频率。每立方米 10¹² 个电子：8.98 MHz。
    highlight: [f_p, N_e]
    checkpoint:
      type: numeric
      prompt: 电子密度降到原来的四分之一，等离子体频率变为原来的百分之多少？
      answer: 50
      tolerance: 1
  - id: s4
    depth: core
    tex: |
      \boxed{\T{n}{n}=\sqrt{1-\frac{f_p^{2}}{f^{2}}}=\sqrt{1-X}}
    narration: 折射率小于 1。频率越接近等离子体频率，它越小；频率很高时趋于 1——电子跟不上，电离层就像不存在。
    highlight: [n_ion, X_pl]
    sandbox_state_sequence:
      - {f_over_fp: 3.34, hold_ms: 1200}
      - {f_over_fp: 1.67, hold_ms: 1200}
      - {f_over_fp: 1.11, hold_ms: 1500}
  - id: s5
    depth: core
    tex: |
      v_p=\frac{c}{n}>c,\qquad v_g=c\,n<c,\qquad\boxed{v_p\,v_g=c^{2}}
    narration: 相速——等相位面移动的速度——大于光速；群速——波包、能量、信息移动的速度——小于光速。两者的乘积恒为 c²。
    why: 色散关系 ω²=ω_p²+c²k²；v_g=dω/dk。相位面不携带信息，超光速不违反相对论。
    approx: {id: A2, drop: "电子碰撞（吸收）与地磁场（双折射）", condition: "无碰撞、无磁场的冷等离子体；吸收见 D4，磁场见 D5", meter: "S2 的'碰撞''地磁场'开关（P1）"}
  - id: s6
    depth: core
    tex: |
      f<f_p:\ \ n^{2}<0\ \ \Rightarrow\ \ \text{波不能传播，全反射}\qquad\quad
      \text{垂直入射：在}\ f_p(h)=f\ \text{处折回}
    narration: 低于等离子体频率，折射率成了虚数——波进不去，只能掉头。垂直向上发射的波一路爬升，电子越来越密，直到某个高度那里的等离子体频率等于它自己的频率。
    sandbox_state: {view: sounder, f_mhz: 5}
  - id: s7
    depth: core
    tex: |
      \boxed{f_oF_2=8.98\sqrt{N_m}}\qquad\quad h'(f)=\int_0^{h_r}\frac{dh}{n(h)}\ >\ h_r
    narration: 如果频率比整层的最大等离子体频率还高，就没有地方能让它折回——它穿透了。这个门槛就是临界频率。另外，脉冲越接近折返点走得越慢；按光速折算回波时间得到的"虚高"，总比真实高度大。
    highlight: [f_o, h_virt]
    why: 例（单层查普曼，N_m=10¹² m⁻³）：5 MHz 真高 220 km、虚高 249 km；8.9 MHz 真高 287 km、虚高 456 km。
```

### 7.3 D3　正割定律、MUF 与跳距（§11.3，联动 S3）

```yaml
id: D3
title: 斜着打，能用多高的频率
section: "11.3"
sandbox: S3
learning_objectives: [LO3]
steps:
  - id: s1
    depth: core
    tex: |
      n(h)\,\sin\phi(h)=\sin\T{phi}{\phi_0}
    narration: 把电离层切成许多水平薄层，每过一层用一次斯涅尔定律。射线与竖直方向的夹角 φ 随折射率变小而变大——射线被一点点掰向水平。φ₀ 是进入电离层时的入射角。
    highlight: [phi_0]
    sandbox_state: {f_mhz: 15, elevations: [20], show: angle_along_ray}
    approx: {id: A3, drop: "地球曲率对层内折射的影响", condition: "层厚 ≪ 地球半径；精确形式为布格定律 n·r·cosβ=常数（内核采用）", meter: "S3 对账卡"}
  - id: s2
    depth: core
    tex: |
      \text{掉头：}\ \phi=90^\circ\ \ \Longrightarrow\ \ n=\sin\phi_0\ \ \Longrightarrow\ \ \sqrt{1-\frac{f_p^{2}}{f^{2}}}=\sin\phi_0
    narration: 射线变成水平的那一刻就是最高点。那里的折射率恰好等于入射角的正弦——不必降到零。
  - id: s3
    depth: core
    tex: |
      f_p=f\cos\phi_0\qquad\Longleftrightarrow\qquad\boxed{f_{\text{斜}}=f_{\text{垂}}\,\sec\phi_0}
    narration: 正割定律。频率 f 以入射角 φ₀ 斜射，与频率 f·cosφ₀ 垂直射，在同一个高度折返。斜着打，能用的频率更高。
    checkpoint:
      type: mcq
      prompt: 临界频率 9 MHz 的电离层，射线以 φ₀ = 60° 斜入射。能被反射的最高频率是多少？
      options: ["A. 4.5 MHz", "B. 9 MHz", "C. 18 MHz"]
      answer: C
      feedback: {C: "sec 60° = 2。"}
  - id: s4
    depth: core
    tex: |
      \boxed{\mathrm{MUF}(d)=f_oF_2\cdot\sec\phi_0(d)},\qquad
      \tan\phi_0=\frac{\sin\dfrac{d}{2a}}{1+\dfrac{h'}{a}-\cos\dfrac{d}{2a}}
    narration: 给定通信距离 d，把反射等效成在虚高 h′ 处的一面镜子，由球面几何得到入射角，再乘上临界频率，就是这条链路的最高可用频率。
    highlight: [MUF]
    why: h′=300 km：d=1000 km → sec φ₀=1.86；2000 km → 2.82；3000 km → 3.28。地球是圆的，φ₀ 有上限（射线贴地发射时）：h′=300 km 时 sec φ₀ ≤ 3.37，单跳最远约 3840 km。
    sandbox_state: {target_km: 2000, model: mirror}
    approx: {id: A4, drop: "反射高度随频率与仰角的变化", condition: "薄层/固定虚高；厚层中 MUF 偏低（本例 25.3 → 22.3 MHz）", meter: "S3 对账卡：镜面模型 vs 射线追踪"}
  - id: s5
    depth: core
    tex: |
      f>f_oF_2:\quad\cos\phi_0<\frac{f_oF_2}{f}\ \text{的射线全部穿透}\ \ \Longrightarrow\ \
      d_{\text{skip}}\approx2h'\sqrt{\Big(\frac{f}{f_oF_2}\Big)^{2}-1}
    narration: 频率一旦超过临界频率，太"陡"的射线就留不住了。能返回的射线里，最陡的那条落得最近——比它更近的地方，天波到不了。
    highlight: [d_skip]
    sandbox_state_sequence:
      - {f_mhz: 8, elevations: fan, hold_ms: 1200}
      - {f_mhz: 10, hold_ms: 1500}
      - {f_mhz: 15, hold_ms: 1500}
      - {f_mhz: 20, hold_ms: 1800}
    why: 平地镜面估计（h′=300 km）：10 / 15 / 20 MHz → 294 / 803 / 1194 km；同一查普曼剖面的射线追踪：443 / 1087 / 1686 km。
  - id: s6
    depth: detail
    tex: |
      \mathrm{FOT}=0.85\,\mathrm{MUF}
    narration: 电离层每天、每小时都在起伏。工程上取月中值 MUF 的 85% 作为工作频率，保证绝大多数日子都通。
```

### 7.4 D4　D 层吸收与 LUF（§11.3，联动 S4）

```yaml
id: D4
title: 为什么频率不能太低
section: "11.3"
sandbox: S4
learning_objectives: [LO4]
steps:
  - id: s1
    depth: core
    tex: |
      m_e\frac{d\mathbf v}{dt}=-e\mathbf E-m_e\nu\,\mathbf v\qquad\Longrightarrow\qquad n^{2}=1-\frac{X}{1-jZ},\quad Z=\frac{\nu}{\omega}
    narration: 在低处，空气还比较稠。电子晃不了几下就撞上一个中性分子，把从电波那里得来的动能交出去变成热。运动方程里多一项摩擦力，折射率就有了虚部。
    sandbox_state: {t_local: 12, show: d_layer}
  - id: s2
    depth: core
    tex: |
      \kappa=\frac{e^{2}}{2\varepsilon_0m_ec}\cdot\frac{N_e\,\nu}{\omega^{2}+\nu^{2}}\quad\mathrm{Np/m}
      \qquad\Big(=4.61\times10^{-2}\,\frac{N_e\nu}{\omega^{2}+\nu^{2}}\ \ \mathrm{dB/km}\Big)
    narration: 折射率接近 1 的地方（电子不太密），吸收系数是这个样子：正比于电子密度乘碰撞频率。
    approx: {id: A5, drop: "折射率偏离 1 的修正（'偏移吸收'，发生在反射点附近）", condition: "X ≪ 1，即 D 层内对短波成立", meter: S4}
  - id: s3
    depth: core
    tex: |
      \omega\gg\nu:\qquad\boxed{\kappa\ \propto\ \frac{N_e\,\nu}{f^{2}}}
    narration: 短波频段，电波的角频率远高于碰撞频率。吸收与频率的平方成反比——频率减半，分贝数乘四。
    why: 例：N_e=10⁹ m⁻³、ν=10⁶ s⁻¹：5 MHz 时 0.047 dB/km；2.5 MHz 时 0.19 dB/km；1 MHz 时 1.1 dB/km。
    checkpoint:
      type: mcq
      prompt: 同一条路径上，10 MHz 的 D 层吸收是 6 dB。换成 5 MHz 大约是多少？
      options: ["A. 3 dB", "B. 12 dB", "C. 24 dB"]
      answer: C
  - id: s4
    depth: core
    tex: |
      N_e\nu\ \text{在哪里最大？}\qquad\text{D 层：}\ \nu\sim10^{6}\text{–}10^{7}\ \mathrm{s^{-1}}\qquad\text{F 层：}\ \nu\sim10^{3}\ \mathrm{s^{-1}}
    narration: F 层电子多，但那里几乎是真空，电子很少碰撞。D 层电子少得多，可碰撞频率高出上千倍——乘积反而最大。吸收主要发生在 D 层。
  - id: s5
    depth: core
    tex: |
      L_{\text{吸}}\approx A_0\,\frac{(\cos\chi)^{0.75}\,\sec\phi_D}{(f+f_H)^{2}}\quad\mathrm{dB/跳}
    narration: 一个便于估算的教学模型：与太阳高度有关（D 层只在白天存在），斜穿时路径拉长 sec φ_D 倍，随频率平方反比下降。A₀ 是可调的吸收指数。
    why: 本书内核默认 A₀=430 dB·MHz²、f_H=1.4 MHz（教学取值，非标准预报模型）；f 以 MHz 计。正午垂直入射 5 MHz：10.5 dB/跳。
    approx: {id: A6, drop: "季节与太阳活动依赖、冬季异常、突然电离层骚扰", condition: "教学模型；工程预报用 ITU-R P.533", meter: "S4 的 A₀ 滑块"}
  - id: s6
    depth: core
    tex: |
      \boxed{\mathrm{LUF}:\ L_{\text{吸}}(f)=L_{\max}}\qquad\Longrightarrow\qquad \mathrm{LUF}\le f\le\mathrm{MUF}
    narration: 频率低到吸收超过链路能承受的上限，就是最低可用频率。可用的只是 LUF 与 MUF 之间的一个窗口——白天上下沿都高，夜里上沿降下来、下沿几乎落到零。
    highlight: [LUF, MUF]
    sandbox_state_sequence:
      - {t_local: 12, hold_ms: 1500}
      - {t_local: 18, hold_ms: 1500}
      - {t_local: 0, hold_ms: 1800}
```

### 7.5 D5　法拉第旋转（§11.4，联动 S5）

```yaml
id: D5
title: 极化面为什么会转
section: "11.4"
sandbox: S5
learning_objectives: [LO5]
steps:
  - id: s1
    depth: core
    tex: |
      m_e\frac{d\mathbf v}{dt}=-e\big(\mathbf E+\mathbf v\times\mathbf B_0\big)
    narration: 加上地磁场。电子被电场推动的同时，洛伦兹力让它绕着磁力线打转——有一个天然偏爱的旋转方向。
    sandbox_state: {f_mhz: 435, tec: 50, BL: 40, view: electron}
  - id: s2
    depth: core
    tex: |
      n_\pm^{2}=1-\frac{X}{1\pm Y_L},\qquad Y_L=\frac{f_H}{f}\cos\theta_B,\quad \T{fh}{f_H}=\frac{eB_0}{2\pi m_e}
    narration: 于是，沿磁场方向传播的圆极化波，旋向与电子回旋方向相同或相反，感受到的折射率不同。这是准纵向近似下的两个特征波：寻常波与非常波。
    highlight: [f_H]
    why: B₀=50 μT 时 f_H=1.40 MHz。完整的阿普尔顿–哈特里公式见 §9.2。
    approx: {id: A7, drop: "磁场横向分量的二阶效应", condition: "准纵向：传播方向不太接近垂直于磁场，且 f ≫ f_H", meter: S5}
  - id: s3
    depth: core
    tex: |
      X\ll1:\qquad n_\pm\approx1-\frac{X}{2}\,(1\mp Y_L)\qquad\Longrightarrow\qquad n_--n_+=X\,Y_L
    narration: 甚高频以上，X 很小，展开到一阶。两个圆极化波的折射率只差一点点——137 MHz 时差十万分之几。
  - id: s4
    depth: core
    tex: |
      \text{线极化}=\text{左旋圆}+\text{右旋圆}\qquad\Longrightarrow\qquad\Omega=\frac12\,\Delta\varphi=\frac{\pi f}{c}\int(n_--n_+)\,ds
    narration: 一个线极化波可以拆成两个旋向相反的圆极化波。它们以不同的相速前进，走完全程后相位错开 Δφ；重新合成的线极化，极化面转过了 Δφ 的一半。
    sandbox_focus: two_helices
    why: ↩ 3.3。
  - id: s5
    depth: core
    tex: |
      \boxed{\T{om}{\Omega}=\frac{K}{f^{2}}\int N_e\,B_L\,ds\ \approx\ \frac{K\,\bar B_L}{f^{2}}\,\mathrm{TEC}},\qquad K=\frac{e^{3}}{8\pi^{2}\varepsilon_0m_e^{2}c}=2.365\times10^{4}
    narration: 代入 X 和 Y_L。旋转角正比于沿途的电子总数和磁场纵向分量，反比于频率的平方。
    highlight: [Omega_F, TEC, B_L]
    checkpoint:
      type: mcq
      prompt: 频率提高到 3 倍，其余不变，法拉第旋转角变为原来的？
      options: ["A. 1/3", "B. 1/9", "C. 1/27"]
      answer: B
  - id: s6
    depth: core
    tex: |
      \mathrm{TEC}=50\ \mathrm{TECU},\ B_L=40\ \mu\mathrm T:\qquad
      137\ \mathrm{MHz}:\ 1444^\circ\qquad435\ \mathrm{MHz}:\ 143^\circ\qquad1575\ \mathrm{MHz}:\ 10.9^\circ\qquad12\ \mathrm{GHz}:\ 0.19^\circ
    narration: 数一数。甚高频转好几圈；L 波段十度左右；到了 Ku 波段，可以当它不存在。
    sandbox_state_sequence:
      - {f_mhz: 137, hold_ms: 1800}
      - {f_mhz: 435, hold_ms: 1500}
      - {f_mhz: 1575.42, hold_ms: 1500}
  - id: s7
    depth: core
    tex: |
      \text{线发线收：}\ \mathrm{PLF}=\cos^{2}\Omega\qquad\text{圆发圆收（同旋向）：}\ \mathrm{PLF}=1
    narration: 旋转本身不损失能量，损失来自接收天线"认不出"转过去的极化。圆极化波穿过去仍是圆极化——只多了一个无关紧要的相位。
    why: ↩ 3.3 极化失配因子。
```

### 7.6 D6　群时延与双频无电离层组合（§11.5，联动 S6）

```yaml
id: D6
title: 把电离层从测距里消掉
section: "11.5"
sandbox: S6
learning_objectives: [LO6]
steps:
  - id: s1
    depth: core
    tex: |
      f\gg f_p:\qquad n=\sqrt{1-\frac{f_p^{2}}{f^{2}}}\approx1-\frac{40.31\,N_e}{f^{2}}
    narration: 导航信号的频率比等离子体频率高一百多倍。折射率只比 1 小十万分之几，展开到一阶。
    why: f_p²=80.62 N_e；一半是 40.31。L1 频点、N_e=10¹² m⁻³：n=1−1.6×10⁻⁵。
    approx: {id: A8, drop: "1/f³（地磁场）与 1/f⁴ 高阶项、射线弯曲", condition: "f ≳ 1 GHz；被忽略的项折合距离为厘米量级", meter: "S6 的'高阶项'提示"}
  - id: s2
    depth: core
    tex: |
      n_g=\frac{c}{v_g}=\frac{d(nf)}{df}\approx1+\frac{40.31\,N_e}{f^{2}}
    narration: 测距码以群速传播。群折射率比 1 大，大出的量与相折射率小于 1 的量正好相等。
  - id: s3
    depth: core
    tex: |
      \boxed{\T{dr}{\Delta\rho}=\int(n_g-1)\,ds=\frac{40.31}{f^{2}}\,\mathrm{TEC}}\qquad\quad\Delta\rho_{\text{相位}}=-\frac{40.31}{f^{2}}\,\mathrm{TEC}
    narration: 沿路径积分。测距码被推迟，伪距偏长；载波相位被"提前"，相位距离偏短。大小相同，符号相反。
    highlight: [d_rho, TEC]
    why: 1 TECU 对应 L1 上 0.162 m、L2 上 0.267 m。50 TECU：L1 8.12 m（27 ns）。
    sandbox_state: {vtec: 50, el: 90}
  - id: s4
    depth: core
    tex: |
      \rho_1=\rho+\frac{40.31\,\mathrm{TEC}}{f_1^{2}},\qquad\rho_2=\rho+\frac{40.31\,\mathrm{TEC}}{f_2^{2}}
    narration: 在两个频率上各测一次。两个方程，两个未知数——真实距离和 TEC。
  - id: s5
    depth: core
    tex: |
      \boxed{\rho_{\mathrm{IF}}=\frac{f_1^{2}\rho_1-f_2^{2}\rho_2}{f_1^{2}-f_2^{2}}}=2.546\,\rho_1-1.546\,\rho_2\qquad(\mathrm{L1/L2})
    narration: 消去 TEC，得到无电离层组合。一阶电离层误差被精确抵消，不需要知道 TEC 是多少。
    checkpoint:
      type: mcq
      prompt: 无电离层组合能成立，依赖电离层时延的哪个性质？
      options: ["A. 它很小", "B. 它与频率的平方成反比（比例关系已知）", "C. 它不随时间变化"]
      answer: B
  - id: s6
    depth: core
    tex: |
      \sigma_{\mathrm{IF}}=\sqrt{2.546^{2}+1.546^{2}}\;\sigma=2.98\,\sigma
    narration: 代价。两个测量值一加一减，系数都大于 1，各自的噪声和多径被放大了近三倍。
  - id: s7
    depth: core
    tex: |
      \mathrm{TEC}=\frac{f_1^{2}f_2^{2}}{40.31\,(f_1^{2}-f_2^{2})}\,(\rho_2-\rho_1)=9.52\ \mathrm{TECU/m}\times(\rho_2-\rho_1)
    narration: 反过来，两个伪距之差直接给出 TEC。全球上千台双频接收机，就这样一刻不停地给电离层"量体温"。
    why: 斜路径与垂直 TEC 的换算（薄壳模型，壳高 350 km）：STEC=VTEC/√(1−(a cosθ_e/(a+350))²)；仰角 30° 为 1.75 倍，10° 为 2.79 倍。
```

### 7.7 近似账本（全章汇总，P0）

| ID | 出处 | 丢掉了什么 | 成立条件 | 误差可视化 |
|---|---|---|---|---|
| A1 | D1-s4 | 扩散、输运、多离子成分 | E、F1 层 | S1："F2 夜间保持"开关——关掉后午夜 F2 层按查普曼规律消失，与实际不符 |
| A2 | D2-s5 | 碰撞与地磁场 | 冷、无碰撞、无磁场等离子体 | S2 的"碰撞""地磁场"开关（P1） |
| A3 | D3-s1 | 层内的地球曲率 | 薄层 | S3 对账卡：平面斯涅尔 vs 布格定律 |
| A4 | D3-s4 | 反射高度随频率、仰角的变化 | 固定虚高 | S3 对账卡：镜面模型 vs 射线追踪（MUF、跳距） |
| A5 | D4-s2 | 偏移吸收 | $X\ll1$ | S4 读数旁"非偏移吸收"角标 |
| A6 | D4-s5 | 季节、太阳活动、突发事件 | 教学模型 | S4 的 $A_0$ 滑块与"教学模型"角标 |
| A7 | D5-s2 | 磁场横向分量 | 准纵向、$f\gg f_H$ | S5：$\theta_B$ 接近 90° 时读数灰显并提示 |
| A8 | D6-s1 | 高阶项与射线弯曲 | $f\gtrsim1$ GHz | S6"高阶项"提示（厘米量级） |

---

## 8. 交互沙盒规格

通用规格见样章 §8.0。复用第 9 章 `<RayScene>`、第 3 章 `<PolarizationViewer>`。本章全局状态：`ionoProfile`（各层参数）与 `localTime`，S1 为其编辑器，其他沙盒读取（也可各自"脱钩"手动设置）。

### S0　英雄画面：黄昏的天空（P0，§11.0）

弯曲地球剖面（横跨 4000 km，纵向夸张 ×3）。发射点打出 9 条仰角 4°–60° 的射线，三种频率（1 MHz、7 MHz、21 MHz）用三种线宽区分。时间从 16 时自动推进到 24 时（60 s 循环，可拖）。全部射线由 `raytrace-iono` 在随时间变化的剖面上实时追踪；D 层吸收按 D4-s5 的教学模型沿射线累计并映射为不透明度。预期可见现象：白天 1 MHz 射线在 D 层被吞没、21 MHz 低仰角射线返回；入夜后 1 MHz 射线抵达远处、21 MHz 射线穿出。降级：无 WebGL/低端设备时每 0.5 h 一帧离线预计算（同一内核）。

---

### S1　电离层剖面生成器（P0，§11.1）

**布局**：左 55% 剖面图（纵轴 50–600 km；横轴 $N_e$（对数，$10^{8}$–$10^{13}$ m⁻³）或 $f_p$（线性，0–15 MHz），可切换；各层贡献细线 + 合计粗线；层名标签）；右 45% 层参数表、时间与太阳活动滑块、读数。

**参数**：

| 参数 | 范围 | 默认（正午） |
|---|---|---|
| D 层：$N_m$、$h_m$、$H$ | $10^{7}$–$10^{10}$ m⁻³；60–90 km；3–10 km | $10^{9}$；80；5 |
| E 层 | $10^{10}$–$5\times10^{11}$；95–130；5–15 | $1.5\times10^{11}$；110；10 |
| F1 层 | $10^{10}$–$5\times10^{11}$；150–220；15–40 | $2.5\times10^{11}$；180；25 |
| F2 层 | $10^{11}$–$3\times10^{12}$；220–450；30–80 | $10^{12}$；300；50 |
| 各层开关 | 开/关 | 全开（推导联动时只开 F2） |
| 地方时 | 0–24 h | 12 |
| 纬度、季节（太阳赤纬） | 0°–70°；春秋分/夏至/冬至 | 30°；春秋分 |
| 太阳活动（示意） | 0–1（低年–高年；F2 的 $N_m$ 乘 0.4–2.0，E、F1 乘 0.8–1.3） | 0.5（乘 1.0） |
| 驱动方式 | 示意昼夜模型 / 手动 | 示意 |
| "F2 夜间保持" | 开/关 | 开 |

**计算**（`prop-iono/chapman.ts`）：各层为查普曼函数（D1-s4）之和。示意昼夜模型：$\cos\chi=\sin\varphi\sin\delta+\cos\varphi\cos\delta\cos[15°(t-12)]$；D、E、F1 层的 $N_m$ 与 $h_m$ 按 D1-s5 随 $\chi$ 变化（$\chi\ge90°$ 时 D、F1 取 0，E 取白天峰值的 1%）；F2 层："保持"开时 $f_oF_2(t)=f_n+(f_d-f_n)\big[\tfrac12\big(1+\cos\tfrac{2\pi(t-14)}{24}\big)\big]^{1.5}$（默认 $f_d=9$、$f_n=4$ MHz，峰高夜间 +50 km），"保持"关时按查普曼规律。页面常驻"示意模型"角标。

**读数**：各层临界频率（$f_oE$、$f_oF_1$、$f_oF_2$）、峰高；VTEC（数值积分）及其在 F2 峰上下的分配；当前 $\chi$；与"纯查普曼"对照的差异提示。

**验收**：G-01、G-03；剖面参数改变后所有订阅沙盒在 100 ms 内更新。**移动端最小控件集**：地方时、F2 的 $N_m$、层开关。

---

### S2　等离子体色散仪与虚拟测高仪（P0，§11.2）

**布局**：三联。左：色散图（横轴 $f/f_p$ 0–5；曲线 $n$、$v_p/c$（截断于 5）、$v_g/c$；$f<f_p$ 区域铺 `--c-warn` 斜纹"截止"）。中：垂直探测动画（剖面色层 + 一个上行波包，速度按当地群速，掉头处标"真高"）。右：电离图（横轴 1–15 MHz，纵轴虚高 0–800 km；随扫频逐点生成）。

**参数**：探测频率（0.5–20 MHz）；扫频开关与速度；剖面来源（全局剖面 / 单层查普曼 / 门控 G1 的"未知层"）；显示寻常波 / 非常波（P1，需 `fH`）；碰撞开关（P1）。

**计算**（`prop-iono/plasma.ts`、`ionogram.ts`）：$n$、$v_p$、$v_g$；反射真高：自下而上第一个满足 $f_p(h)=f$ 的高度（二分）；虚高 $h'=\int_0^{h_r}dh/n$——在折返点处被积函数有可积奇点，采用变量代换 $h=h_r-u^2$ 后高斯积分（相对误差 < $10^{-3}$）；多层剖面时迹线分段（E 层迹线、F 层迹线，层间尖点）；穿透判定 $f>\max f_p$。波包动画的时间由 $\int dh/v_g$ 给出（与虚高一致）。

**读数**：$X$、$n$、$v_p/c$、$v_g/c$、$v_pv_g/c^2$（恒为 1，作自检）；真高、虚高、二者之差；是否穿透；由电离图读出的各层临界频率。

**验收**：G-02、G-04。**移动端最小控件集**：频率、扫频按钮。

---

### S3　电离层射线追踪沙盒（P0，§11.3，本章标志性交互之一）

**布局**（宽幅 1120×660）：上 62% 弯曲地球剖面（横轴地面距离 0–4000 km 沿弧线；电离层色层；射线扇；落地三角；寂静区斜纹；可拖的"目标点"）；下 38% 左为"落地距离–仰角"曲线，中为"反射高度–仰角"曲线，右为读数与对账卡。

**参数**：

| 参数 | 范围 | 默认 |
|---|---|---|
| 频率 | 1–40 MHz（步长 0.05） | 15 MHz |
| 仰角范围 / 条数 | 1°–90°；5–61 条 | 2°–90°；45 条 |
| 单条"探针"射线仰角 | 1°–90°（可拖） | 20° |
| 剖面 | 全局剖面 / 单层查普曼（$N_m$、$h_m$、$H$ 可调） | 单层：$10^{12}$、300、50 |
| 目标距离 | 100–4000 km | 2000 km |
| 多跳 | 1–3 跳（地面镜面反射） | 1 |
| 模型对照 | 无 / 镜面模型（虚高可调，默认 300 km）叠画 | 无 |
| 显示 | 群路径刻度、沿射线的折射率着色、D 层吸收着色 | 关 |

**计算**（`prop-iono/raytrace-iono.ts`）：球面分层介质射线方程（§9.2），四阶龙格–库塔，步长 0.25 km（电离层内）/ 2 km（层下自由空间），$n<0.02$ 时自适应减半；返回 `{points, groundRange, apogee, groundPath, groupPath, returned}`。跳距：对仰角以 0.25° 扫描后在最小值附近用黄金分割细化。目标点求解：在"落地距离–仰角"曲线上求 $d(\theta_e)=d_{\text{目标}}$ 的全部根（低射线与高射线）。MUF（射线追踪）：对频率二分，判据为"存在落在目标 ±3 km 内的射线"。全部在 Worker 中进行；拖动频率时先用 15 条射线即时反馈，松手后补全。

**读数**：穿透临界仰角；跳距及其对应仰角；探针射线的落地距离、最高点、群路径；目标点：可达与否、所需仰角（低/高射线）、射线追踪 MUF；对账卡：镜面模型的 MUF 与跳距 vs 射线追踪值及差异百分比。

**验收**：G-05、G-06、G-07；45 条射线全量追踪 ≤ 300 ms（Worker）；$f<f_oF_2$ 时无寂静区、竖直射线原路返回（落点 < 1 km）。

**移动端最小控件集**：频率、探针仰角、目标距离。移动端射线条数降为 21。

---

### S4　MUF/LUF 选频台（P0，§11.3）

**布局**：上 55% 频率窗口图（横轴 0–24 h，纵轴 0–35 MHz；MUF、FOT、LUF 三条曲线与可用窗口填充；可拖的工作频率水平线；可拖的时间竖线）；下 45% 左为当前时刻链路剖面（一条射线，D 层段按吸收着色），右为读数与频点表。

**参数**：

| 参数 | 范围 | 默认 |
|---|---|---|
| 通信距离 | 100–3800 km（单跳）；更远自动提示多跳 | 2000 km |
| 昼夜模型 | 示意模型（$f_d$、$f_n$、纬度、季节可调）/ 手动输入逐时 $f_oF_2$ | 示意：9、4 MHz，30°，春秋分 |
| MUF 算法 | 镜面模型（虚高，默认 300 km）/ 射线追踪（慢，Worker） | 镜面 |
| 吸收指数 $A_0$ | 100–1500 dB·MHz² | 430 |
| 可承受吸收 $L_{\max}$ | 5–60 dB | 20 dB |
| 工作频率 | 1–35 MHz；或从频点表选择 | 15 MHz |
| 频点表 | 可编辑 | 5、7、10、14、18、21 MHz |

**计算**（`prop-iono/muf.ts`、`absorption.ts`）：MUF$(t)$ = $f_oF_2(t)\sec\phi_0$（D3-s4）；FOT = 0.85 MUF；D 层穿越角：$\sin\phi_D=\dfrac{a\cos\theta_e}{a+80}$（$\theta_e$ 为镜面模型给出的发射仰角）；$L_{\text{吸}}$（D4-s5，$\chi\ge90°$ 时取 0）；LUF 为 $L_{\text{吸}}=L_{\max}$ 的解析根 $\sqrt{A_0(\cos\chi)^{0.75}\sec\phi_D/L_{\max}}-f_H$（下限 0；图上低于 2 MHz 的部分标"受噪声与天线限制"）。

**读数**：当前时刻 $\chi$、$f_oF_2$、MUF、FOT、LUF、窗口宽度；工作频率处的吸收（dB）与状态（可通 / 穿透 / 被吸收）；该频率全天可通时段；频点表逐时推荐。"写入链路预算"：`setSlot('iono', -L吸, {source:'ch11.S4', part:'absorption'})`（`iono` 槽位由本章注册，见索引 §11）。

**验收**：G-08、G-09。**移动端最小控件集**：时间、工作频率、距离。

---

### S5　法拉第旋转极化演化器（P0，§11.4，本章标志性交互之二）

**布局**（宽幅 1120×620）：左 60% 三维视图（WebGL：自卫星到地面的传播路径竖直展开；电离层色层；沿路径 60 个电场矢量构成扭转的带子；可切换显示两条反向螺旋；相机可旋转）；右上累积旋转角–高度曲线；右下接收端极化圆盘（入射极化方向、接收天线极化方向、夹角扇形）与读数。

**参数**：

| 参数 | 范围 | 默认 |
|---|---|---|
| 频率 | 50 MHz–15 GHz（对数） | 435 MHz |
| 电子密度来源 | 全局剖面（按仰角斜穿）/ 直接给 TEC（1–200 TECU，按查普曼形状分布） | TEC = 50 TECU |
| 磁场 | $B_0$ 20–65 μT；传播方向与磁场夹角 $\theta_B$ 0°–90°（或直接给 $B_L$） | $B_L$ = 40 μT |
| 发射极化 | 线（方向可调）/ 左旋圆 / 右旋圆 | 线，竖直 |
| 接收极化 | 线（方向可调，可"自动对准晴空方向"）/ 左旋圆 / 右旋圆 | 线，竖直 |
| 仰角 | 10°–90° | 90° |

**计算**（`prop-iono/faraday.ts`）：$\Omega(s)=\dfrac{K}{f^2}\int_0^sN_eB_L\,ds'$ 沿路径累积（梯形积分，≥ 400 点）；出射极化 = 入射极化旋转 $\Omega$（线极化）；圆极化入射时出射旋向不变、附加相位 $\mp\Omega$；极化失配交给第 3 章 `metrics/polarization.plf`。显示用旋转角 $\Omega\bmod360°$ 驱动矢量方向，读数给出总角度与圈数。$\theta_B>80°$ 时读数灰显并提示准纵向近似不再适用（A7）。

**读数**：$\Omega$（度、弧度、圈数）；$\Omega$ 对 TEC 的灵敏度（度/TECU）；接收失配（dB）；"TEC 变化 ±20% 时失配的变化范围"；两种补救方案下的失配（圆收：3.0 dB；圆发圆收：0 dB）。"写入链路预算"：`setSlot('iono', -失配, {source:'ch11.S5', part:'faraday'})`。

**验收**：G-10；改变频率时带子实时重绘 ≥ 30 fps。**移动端最小控件集**：频率、TEC、接收极化。

---

### S6　GNSS 双频校正台（P0，§11.5）

**布局**：左 40% 几何示意（卫星、350 km 薄壳、穿刺点、接收机；仰角可拖）；中 35% "尺子"面板——三把水平标尺：真实距离（参考零点）、$\rho_1$、$\rho_2$，以及载波相位的反向偏移；右 25% 组合计算卡与读数。

**参数**：VTEC（1–200 TECU，默认 50）或取自全局剖面；仰角（5°–90°，默认 90°）；频点对（L1/L2、L1/L5；频率可自定义）；伪距测量噪声 $\sigma$（0.05–3 m，默认 0.3 m）；"噪声样本"开关（种子 PRNG，显示组合前后散点）。

**计算**（`prop-iono/gnss.ts`）：D6 各式；映射函数（薄壳，壳高 350 km，可调）；噪声放大系数；TEC 反演；码相分歧 $=2\times40.31\,\mathrm{TEC}/f^2$。

**读数**：STEC、映射系数；各频点群时延（m、ns）与相位超前（m、周）；$\rho_2-\rho_1$；组合系数 $a_1$、$a_2$；组合后残差（一阶为 0）；组合噪声 $=2.98\sigma$；由伪距差反演的 TEC。

**验收**：G-11。**移动端最小控件集**：VTEC、仰角、"组合"按钮。

---

### S7　闪烁相位屏演示（P1，§11.5）

**布局**：上为一维相位屏（随机相位起伏曲线）与其下方的传播场强图（横向 × 传播距离）；下为地面接收强度随横向位置（等效为随时间）的曲线与直方图。

**参数**：频率（100 MHz–3 GHz）；相位屏均方根相位 $\sigma_\phi$（0.1–3 rad，按 $1/f$ 随频率缩放）；不规则体外尺度；屏高（350 km）；漂移速度（50–200 m/s，用于把横向位置换算为时间）；种子。

**计算**（`prop-iono/scint.ts`）：幂律谱随机相位屏（种子 PRNG + FFT 合成）→ 菲涅耳衍射传播到地面（角谱法，↩ 第 6、8 章的 FFT）→ 强度 $I(x)$ → $S_4=\sqrt{\langle I^2\rangle/\langle I\rangle^2-1}$；菲涅耳尺度 $\sqrt{\lambda z}$。

**读数**：$S_4$；菲涅耳尺度（1575 MHz、350 km：258 m）；衰落深度（1% 分位）；强度起伏的特征时间。

**验收**：$\sigma_\phi\to0$ 时 $S_4\to0$；弱闪烁下 $S_4$ 随 $\sigma_\phi$ 近似线性增长；强度均值守恒（$|\langle I\rangle-1|<0.02$）。

---

## 9. 计算内核规范与数值验证

### 9.1 模块（`em-kernel/src/prop-iono/`）

```
chapman.ts       layer(h,{Nm,hm,H},χ), profile(layers[],χ)(h), peak(χ), vtec(profile), solarZenith(lat,decl,t),
                 diurnalModel({fd,fn,lat,season,activity}) → layers(t)                       （示意模型）
plasma.ts        fp(Ne), Ne(fp), X(f,Ne), n(f,Ne), vp, vg, nCollisional(f,Ne,ν), gyroFreq(B),
                 appletonHartree(f,Ne,B,θB,ν) → {nO,nX} (P1)
ionogram.ts      reflectionHeight(f,profile), virtualHeight(f,profile), trace(profile,fGrid) → {f[],h'[]}, criticalFreqs
raytrace-iono.ts traceRay(f,θe,profile,{hops}) → {points,groundRange,apogee,groupPath,returned},
                 rangeVsElevation(f,profile), skipDistance(f,profile), solveTarget(f,d,profile), mufRayTraced(d,profile)
muf.ts           mirrorGeometry(d,h') → {phi0,elev,secPhi0}, mufMirror(fo,d,h'), fot(muf), maxHop(h'),
                 skipFlatMirror(f,fo,h'), hopsNeeded(d,h')
absorption.ts    kappa(Ne,ν,f)（物理式）, teachingLoss({A0,χ,φD,f,fH}), luf({A0,χ,φD,Lmax,fH}), window(t[],link)
faraday.ts       K, rotation(f,profile|TEC,BL,path), cumulative(s[]), plfLinear(Ω), sensitivityPerTecu
gnss.ts          K403, groupDelay(f,TEC), phaseAdvance, ionoFree(f1,f2) → {a1,a2,noiseAmp}, tecFromCode(ρ1,ρ2,f1,f2),
                 mappingThinShell(θe,hShell)
scint.ts         phaseScreen(seed,spectrum), propagate(screen,λ,z), s4(I), fresnelScale(λ,z)      (P1)
```

### 9.2 核心公式

见 D1–D6 与各沙盒"计算"条。补充：

- **射线方程**（球面分层、各向同性介质；$r$ 为地心距，$\theta$ 为地心角，$\beta$ 为射线与当地水平面的夹角，$s$ 为弧长）：
  $\dfrac{dr}{ds}=\sin\beta$，$\dfrac{d\theta}{ds}=\dfrac{\cos\beta}{r}$，$\dfrac{d\beta}{ds}=\cos\beta\Big(\dfrac1r+\dfrac1n\dfrac{dn}{dr}\Big)$；守恒量 $n\,r\cos\beta$（布格定律，作为积分精度监视量，漂移应 < $10^{-4}$）。群路径 $P'=\int ds/n$。$n^2\le0$ 视为该射线在此反射失败（不应出现：射线会先行折返）；到达 $h>1400$ km 仍上行则判穿透。
- **镜面几何**：$\alpha=d/2a$；$\tan\phi_0=\dfrac{\sin\alpha}{1+h'/a-\cos\alpha}$；发射仰角 $\theta_e=90°-\alpha-\phi_0$；单跳最大地心角 $\alpha_{\max}=\arccos\dfrac{a}{a+h'}$。
- **物理吸收系数**：$\kappa=\dfrac{e^2}{2\varepsilon_0m_ec}\dfrac{N_e\nu}{\omega^2+\nu^2}$（Np/m），常数 $5.308\times10^{-6}$；乘 8686 得 dB/km。
- **完整阿普尔顿–哈特里公式**（P1 选项，供 S2 的寻常/非常波迹线与 S5 的非纵向情形）：
  $n^2=1-\dfrac{X}{1-jZ-\dfrac{Y_T^2}{2(1-X-jZ)}\pm\sqrt{\dfrac{Y_T^4}{4(1-X-jZ)^2}+Y_L^2}}$，$Y_T=Y\sin\theta_B$，$Y_L=Y\cos\theta_B$。
- **常数**：$e=1.602176634\times10^{-19}$ C，$m_e=9.1093837015\times10^{-31}$ kg，$\varepsilon_0=8.8541878128\times10^{-12}$ F/m；由此 $f_p=8.9787\sqrt{N_e}$、$f_p^2=80.616N_e$、$40.308$、$K=2.3648\times10^{4}$。

### 9.3 性质测试（必须实现）

1. **P1 查普曼峰值**：任意 $\chi<85°$，剖面最大值位于 $h_m+H\ln\sec\chi$（±0.1 km），大小为 $N_m\sqrt{\cos\chi}$（相对 $10^{-6}$）；$\chi=0$ 时 VTEC $=\sqrt{2\pi\mathrm e}\,N_mH$（相对 $10^{-4}$）。
2. **P2 速度乘积**：$f>f_p$ 时 $v_pv_g=c^2$（相对 $10^{-12}$）。
3. **P3 虚高不小于真高**：对任意剖面与 $f<f_o$，$h'\ge h_r$；$f\to0$ 时 $h'\to h_r$；$f\to f_o^-$ 时 $h'$ 单调发散。
4. **P4 布格守恒**：射线追踪全程 $n\,r\cos\beta$ 的相对漂移 < $10^{-4}$。
5. **P5 自由空间直线**：电子密度置零时，任意仰角射线为直线（与解析弦长比较，误差 < 1 m / 1000 km）。
6. **P6 正割定律（薄层极限）**：把查普曼层的标高缩到 $H=2$ km（近似薄层），射线追踪得到的 MUF 与镜面公式（$h'=h_m$）之差 < 2%。
7. **P7 互易/对称**：单跳返回射线的上行段与下行段关于最高点对称（落地仰角 = 发射仰角，±0.05°）。
8. **P8 吸收比例**：物理式中 $\omega\gg\nu$ 时 $\kappa(f)/\kappa(2f)=4$（相对 $10^{-3}$）；教学模型 $L\propto\sec\phi_D$、夜间为 0。
9. **P9 法拉第比例**：$\Omega\propto1/f^2$、$\propto$ TEC、$\propto B_L$（各相对 $10^{-9}$）；圆极化入射时出射轴比不变。
10. **P10 无电离层组合**：对任意 TEC 与任意两个不同频率，$\rho_{\mathrm{IF}}-\rho<10^{-9}$ m；$a_1+a_2=1$；由 `tecFromCode` 反演的 TEC 与输入一致（相对 $10^{-9}$）。

---

## 10. AI 结构化思维副驾（第 11 章配置）

### 10.2 `computedMetrics` 字段（本章）

| 沙盒 | 字段 |
|---|---|
| S1 | `localTime, chiDeg, layers:{D,E,F1,F2:{Nm,hm,H,on}}, foE, foF1, foF2, hmF2, vtecTecu, model` |
| S2 | `freqMhz, fpMhz, X, n, vpOverC, vgOverC, reflected, trueHeightKm, virtualHeightKm, penetrates, foRead` |
| S3 | `freqMhz, foF2, profile, critElevDeg, skipKm, skipElevDeg, probe:{elevDeg, rangeKm, apogeeKm, groupPathKm, returned}, target:{dKm, reachable, elevLowDeg, elevHighDeg}, mufRayTraced, mufMirror, hops` |
| S4 | `dKm, t, chiDeg, foF2, muf, fot, luf, windowMhz, workFreqMhz, absorptionDb, status, usableHours:[t1,t2], A0, Lmax, mufAlgo` |
| S5 | `freqMhz, tecTecu, BLuT, thetaBDeg, omegaDeg, turns, degPerTecu, txPol, rxPol, plfDb, plfRangeDb` |
| S6 | `vtec, elevDeg, mapping, stec, f1, f2, delay1M, delay2M, diffM, a1, a2, noiseAmp, sigmaIfM, tecFromCode` |
| S7 | `freqMhz, sigmaPhi, s4, fresnelScaleM, fadeDepth1pctDb` |

### 10.3 System Prompt 第 1 条（本章措辞）

```text
1. 【科学约定一致】电子密度写 N_e（m⁻³），TEC 以 TECU 计；f_p=8.98√N_e Hz；入射角 φ₀ 自竖直起算、仰角 θ_e 自水平起算；
   法拉第旋转 Ω=K·B_L·TEC/f²（K=2.365×10⁴，SI）；电离层一阶距离误差 Δρ=40.31·TEC/f²（码为正、相位为负）。
   凡给出 MUF、跳距必须说明所用剖面与算法（镜面模型/射线追踪）；凡出现"相速大于 c"必须同时说明群速与 v_p·v_g=c²；
   本书的电离层剖面与昼夜变化是教学模型，不得当作某时某地的预报；真实预报须指向实测或 IRI、ITU-R P.533。
```

### 10.4 工具增量

| 工具名 | 输入 | 返回 |
|---|---|---|
| `em_iono_plasma` | `ne` 或 `fp_mhz`, `freq_mhz?` | `fp_mhz`, `ne`, `X`, `n`, `vp_over_c`, `vg_over_c`, `cutoff` |
| `em_iono_chapman` | `layers[]`, `chi_deg` | `peak_ne`, `peak_height_km`, `fo_mhz`, `vtec_tecu` |
| `em_iono_sounding` | `freq_mhz`, `profile` | `reflected`, `true_height_km`, `virtual_height_km` |
| `em_iono_raytrace` | `freq_mhz`, `elev_deg` 或 `fan`, `profile`, `hops?` | `ground_range_km`, `apogee_km`, `group_path_km`, `returned`；（`fan`）`skip_km`, `crit_elev_deg` |
| `em_iono_muf` | `d_km`, `fo_mhz`, `h_virtual_km?`, `algo`（`mirror`/`raytrace`）, `profile?` | `muf_mhz`, `fot_mhz`, `elev_deg`, `sec_phi0`, `hops`, `algo` |
| `em_iono_absorption` | `freq_mhz`, `chi_deg`, `elev_deg`, `a0?`；或物理式 `ne`, `nu`, `freq_mhz` | `loss_db_per_hop` 或 `kappa_db_per_km`, `model` |
| `em_iono_window` | `d_km`, `time_h`, `diurnal_model`, `l_max_db?` | `muf`, `fot`, `luf`, `recommended_from[]` |
| `em_iono_faraday` | `freq_mhz`, `tec_tecu`, `bl_ut` | `omega_deg`, `turns`, `plf_linear_db`, `deg_per_tecu` |
| `em_iono_gnss` | `vtec`, `elev_deg`, `f1_mhz`, `f2_mhz` | `stec`, `delay1_m`, `delay2_m`, `a1`, `a2`, `noise_amp`, `tecu_per_m` |

**静态常量白名单**：8.98、80.6、40.3、$2.365\times10^{4}$、1.40（MHz，50 μT）、0.85、2.546、$-1.546$、2.98、9.52、0.162（m/TECU，L1）、1575.42、1227.60、1176.45、350（km）、$\sqrt{2\pi\mathrm e}=4.13$。

### 10.6 高频误解库（M1–M9）

**M2、M3、M4、M5、M6、M7、M8** 在正文主动展示。

| ID | 常见误解 | 物理真相与反例 | 触发条件 | 一键反证预设 & AI 反问 |
|---|---|---|---|---|
| **M1** | "电离层是一面固定高度的镜子。" | 它是随高度连续变化的电子密度分布，反射高度随频率与仰角变（5 MHz 垂直入射在 220 km 折回，8.9 MHz 在 287 km）；随昼夜、季节、太阳活动剧烈变化。 | 11.1；MC-3 错选 | S2 扫频。"每个频率是在同一个高度折回的吗？" |
| **M2** | "折射率不可能小于 1；相速超过光速违反相对论。" | 等离子体中 $n<1$、$v_p>c$，但 $v_g=cn<c$，且 $v_pv_g=c^2$；信息与能量走群速。 | 11.2；MC-5 错选 | S2 色散图。"波包（群）走得比 $c$ 快还是慢？测高仪量到的回波时间对应哪个速度？" |
| **M3** | "频率越高，越容易被电离层反射。" | 相反：$n=\sqrt{1-f_p^2/f^2}$，频率越高越接近真空。超过 MUF 即穿透——这正是卫星通信使用甚高频以上的原因。 | 11.2–11.3；MC-4 错选 | S3：频率从 10 拖到 30 MHz。"返回地面的射线是变多了还是变少了？" |
| **M4** | "信号穿透了电离层？加大发射功率就能弹回来。" | 反射与否由频率、入射角和电子密度决定，与功率无关。高于 MUF，再大的功率也只是更强地射向太空。 | 11.3；自由输入 | S3："功率"不是参数。"决定射线是否折返的式子里，有功率吗？" |
| **M5** | "离发射台越近，短波信号越强。" | $f>f_oF_2$ 时存在寂静区：15 MHz 的天波最近落在 1087 km；其内只有几十千米的地波。 | 11.3；MC-8 错选 | S3：15 MHz。"500 km 处有射线落地吗？" |
| **M6** | "夜里电离层更'好'，所以夜间应该用更高的频率。" | 夜间 F2 层电子密度下降，MUF 降低（示意模型：24.0 → 11.5 MHz），必须**降**频；夜间变好的只是 D 层吸收消失（低频可用）。 | 11.3；门控 G3 错选 | S4：把 18 MHz 的线拖到午夜。"它在窗口的哪一侧？" |
| **M7** | "卫星用圆极化只是因为卫星会翻滚。" | 另一重要原因是法拉第旋转：435 MHz 在 TEC 10–50 TECU 间旋转 29°–143°，线极化失配从 1 dB 到完全失配不等；圆极化不受影响。但 10 GHz 以上旋转可忽略——那里选极化主要考虑雨（↩ 10.3）。 | 11.4；MC-13 错选 | S5：线收 ⇄ 圆收，拖动 TEC。"哪一个的失配读数在跳？" |
| **M8** | "电离层里相速大于 $c$，所以卫星测距会偏短。" | 测距码以群速传播，伪距**偏长**（L1、50 TECU：+8.12 m）；偏短的是载波相位距离（−8.12 m）。 | 11.5；MC-14 错选 | S6："码"与"相位"两把尺子。"哪把变长，哪把变短？" |
| **M9** | "双频组合是免费的午餐，能消除一切电离层影响。" | 代价是噪声放大 2.98 倍；只消除一阶项（高阶项厘米量级）；对闪烁造成的失锁无能为力。 | 11.5；MC-15 错选 | S6："噪声样本"开关。"组合前后，散点的宽度差了几倍？" |

### 预置 What-If 按钮

1. "如果是午夜？"→ 全局 `{localTime:0}`
2. "如果是太阳活动高年？"→ S1 `{activity:1}`
3. "如果频率超过 MUF？"→ S3 `{f_mhz:26}`
4. "如果只通 300 km？"→ S4 `{dKm:300}`（近垂直入射）
5. "如果换成 137 MHz？"→ S5 `{f_mhz:137}`
6. "如果卫星只有 10° 仰角？"→ S6 `{el:10}`

### 10.7 工作坊：和天空打交道（§11.W Capstone）

#### 10.7.1 结构化决策画布（6 节点）

| 节点 | 名称 | 学生需填字段 | AI + 工具校验逻辑 |
|---|---|---|---|
| **Node 1** | 链路与电离层的关系 | 频率范围、距离或轨道；判断"反射型"还是"穿透型" | $f$ 与 MUF 的关系不自洽（如想用 50 MHz 做天波）→ `physics_violation` |
| **Node 2** | 电离层状态假设 | 时段、$f_oF_2$ 或 TEC 的取值及**来源** | 把教学模型当预报 → 要求改述并注明"假设值" |
| **Node 3** | 几何 | 跳数、仰角、是否落入寂静区；或卫星仰角与穿刺点 | `em_iono_muf`、`em_iono_raytrace`；目标在跳距以内 → 拦截（M5） |
| **Node 4** | 频率或极化决策 | 反射型：各时段工作频率；穿透型：收发极化方案 | `em_iono_window`、`em_iono_faraday`；夜间频率高于白天 → 反问（M6） |
| **Node 5** | 损耗与误差 | 反射型：吸收与余量；穿透型：失配损失、时延误差 | `em_iono_absorption`、`em_iono_gnss` |
| **Node 6** | 天线与备选 | 天线仰角方向图是否匹配所需仰角；电离层扰动时的备选方案 | 调用第 4 章 `em_wire_height_pattern`（或等价工具）核对主瓣仰角；未给备选频率 → 要求补充 |

#### 10.7.2 物理极限自动拦截器（示例）

- **"掉进寂静区"**：学生用 15 MHz 联络 600 km 外的台站。`em_iono_raytrace` → `skip_km: 1087`。AI（`physics_violation`）："15 MHz 的天波最近落在 **1087 千米**。600 千米处正好在寂静区里——天波到不了，地波也早衰减完了。要么降频，要么……想想频率降到多少，跳距才会缩到 600 千米以内？"
- **"夜里沿用白天的频率"**：学生的频率计划全天使用 18 MHz。`em_iono_window`（午夜）→ `muf: 11.5`。AI："午夜的 MUF 只有 **11.5 MHz**。18 MHz 会怎样——被吸收，还是别的什么？"

#### 10.7.3 三个官方案例（W1–W3）

| 案例 | 场景 | 任务书 | 核心权衡与参考结论（工具返回值） |
|---|---|---|---|
| **W1** | **2000 km 短波点对点链路** | 全天 24 小时保持联络；可用频点 5、7、10、14、18、21 MHz；水平半波振子 | 镜面模型（$h'$=300 km）：$\sec\phi_0$=2.816，发射仰角 11.8°。示意昼夜模型下 12 / 18 / 0 / 5 时的 MUF 为 24.0 / 20.4 / 11.5 / 12.1 MHz，推荐 18 / 14 / 7 / 10 MHz；正午 LUF 7.3 MHz。对账：同一 $f_oF_2$=8.98 MHz 下射线追踪 MUF 为 22.3 MHz（镜面模型 25.3）——贴着 MUF 用是危险的。天线：主瓣仰角 12° 需架高约 $1.22\lambda$（14 MHz 时约 26 m）（↩ 4.2） |
| **W2** | **300 km 内的应急通信（近垂直入射）** | 山区，地波与视距均不可用；要求 0–300 km 无盲区 | 无盲区的条件是 $f<f_oF_2$（300 km 处镜面模型 MUF 仅为 $1.12f_oF_2$）。白天 $f_oF_2\approx$ 8.5 MHz：选 5–7 MHz（正午垂直入射 5 MHz 吸收约 9.4 dB/跳，7 MHz 约 5.5 dB）；夜间 $f_oF_2\approx$ 4 MHz：必须降到 2–3.5 MHz。天线：低架水平振子（0.1–0.25λ），波束朝天——与 W1 相反 |
| **W3** | **435 MHz 低轨立方星下行 + 星载导航接收** | 卫星发线极化；地面站要稳定接收；星上单频接收机定轨 | 法拉第旋转：TEC 10 → 50 TECU（$B_L$=40 μT）时 28.6° → 143°，线收失配 1.1 → 1.9 dB，且在 TEC ≈ 31 TECU（旋转 90°）附近完全失配；改用圆极化地面天线：恒定 3 dB、不随电离层变化；星上也改圆极化则为 0 dB。失配 ≤ 0.5 dB 所需的最低频率（TEC 50 TECU）：1.19 GHz。导航：L1 单频在仰角 30°、VTEC 50 TECU 时电离层误差 14.2 m；双频组合可消除，但噪声 ×2.98。注：低轨卫星位于电离层中上部，只穿过其上方的那部分电子（本书查普曼算例中峰上占 68%） |

（W2 的吸收值按教学模型、春秋分纬度 30° 正午 $\chi$=30° 计算：$430\times0.898/(f+1.4)^2$。）

#### 10.7.4 报告生成

《电离层影响评估与频率计划》（Markdown：链路类型判定、电离层状态假设及来源、几何与跳数、分时段频率表或极化方案、吸收/失配/时延估算、天线仰角匹配、扰动时的备选方案、模型局限声明）。

---

## 11. 嵌入式助记与参数化工程评估

### 11.1 随文概念微检（MC-1 ~ MC-16）

| ID | 节 | LO | 形式 | 题干摘要 | 正确判定与反馈要点 |
|---|---|---|---|---|---|
| MC-1 | 11.1 | LO1 | 配对 | 把 D / E / F2 层与"白天吸收短波低端 / 白天反射中短波、夜间大幅减弱 / 昼夜都在、远距离短波主反射层"配对 | 一一对应 |
| MC-2 | 11.1 | LO1 | 单选 | 查普曼层为什么有一个峰？ | 高处气体稀、低处辐射弱，产生率在中间最大 |
| MC-3 | 11.1 | LO1 | 单选 | 夜间哪一层基本消失、哪一层仍然存在？ | D 层消失；F2 层保留（拦截 M1） |
| MC-4 | 11.2 | LO2 | 数值 | $N_e=4\times10^{11}$ m⁻³ 的等离子体频率？ | 5.68 MHz（±0.1）（拦截 M3 的前提） |
| MC-5 | 11.2 | LO2 | 单选 | $f=2f_p$ 时相速与群速分别为？ | $1.155c$；$0.866c$（拦截 M2） |
| MC-6 | 11.2 | LO2 | 单选 | 电离图上迹线在临界频率附近陡然上翘，说明什么？ | 接近峰值处群速趋于零，虚高发散；再高即穿透 |
| MC-7 | 11.3 | LO3 | 数值 | $f_oF_2=6$ MHz，$\sec\phi_0=2.82$，MUF？ | 16.9 MHz（±0.2） |
| MC-8 | 11.3 | LO3 | 单选 | 工作频率高于临界频率时，发射台周围会出现什么？ | 寂静区（跳距以内天波不可达）（拦截 M5） |
| MC-9 | 11.3 | LO3 | 单选 | 提高工作频率（仍低于 MUF），跳距如何变化？ | 增大 |
| MC-10 | 11.3 | LO4 | 单选 | D 层吸收随频率如何变化？ | 约与 $f^2$ 成反比——频率越低吸收越大 |
| MC-11 | 11.3 | LO4 | 单选 | 从白天到夜间，短波工作频率一般应如何调整？ | 降低（MUF 下降；LUF 也下降）（拦截 M6） |
| MC-12 | 11.4 | LO5 | 数值 | 某链路 435 MHz 时法拉第旋转 143°。改用 1305 MHz（3 倍频）时约为多少度？ | 15.9°（±0.5） |
| MC-13 | 11.4 | LO5 | 单选 | 消除法拉第旋转影响最直接的办法？ | 收发使用圆极化（拦截 M7） |
| MC-14 | 11.5 | LO6 | 单选 | 电离层使 GNSS 伪距（码）和载波相位距离分别如何变化？ | 伪距偏长，相位距离偏短，大小相等（拦截 M8） |
| MC-15 | 11.5 | LO6 | 单选 | L1/L2 无电离层组合的代价？ | 测量噪声放大约 3 倍（拦截 M9） |
| MC-16 | 11.5 | LO7 | 多选 | 关于电离层闪烁，哪些说法正确？ | 由电子密度不规则体引起；赤道（日落后）与极区最强；频率越高越弱；双频组合不能消除 |

### 11.2 SRS 卡片（SRS-01 ~ SRS-10）

- **SRS-01**（`c.layers`）：四层的高度与昼夜？→ D 60–90 km（白天，吸收）；E 90–140；F1 140–210（白天）；F2 210–500（昼夜都在）。
- **SRS-02**（`c.chapman`）：查普曼层峰值随太阳天顶角？→ $N_{\text{峰}}\propto\sqrt{\cos\chi}$；$f_o\propto\cos^{1/4}\chi$；峰高升 $H\ln\sec\chi$。
- **SRS-03**（`c.plasma`）：等离子体频率与折射率？→ $f_p=8.98\sqrt{N_e}$ Hz；$n=\sqrt{1-f_p^2/f^2}$。
- **SRS-04**（`c.vpvg`）：相速、群速？→ $c/n$、$cn$；乘积 $c^2$。`contrastPair: ["相速 > c","群速 < c"]`
- **SRS-05**（`c.secant`）：正割定律与 MUF？→ $f_{\text{斜}}=f_{\text{垂}}\sec\phi_0$；$\mathrm{MUF}=f_oF_2\sec\phi_0$；$\mathrm{FOT}=0.85\,\mathrm{MUF}$。
- **SRS-06**（`c.skip`）：寂静区何时出现？→ $f>f_oF_2$；跳距随频率增大。
- **SRS-07**（`c.luf`）：频率窗口的上下沿由什么决定？→ 上沿 MUF（F 层电子密度）；下沿 LUF（D 层吸收，$\propto1/f^2$，只在白天）。
- **SRS-08**（`c.faraday`）：法拉第旋转公式与对策？→ $\Omega=2.365\times10^{4}B_L\mathrm{TEC}/f^2$；用圆极化。
- **SRS-09**（`c.groupdelay`）：电离层距离误差？→ $40.3\,\mathrm{TEC}/f^2$ m；L1 上 1 TECU = 0.162 m；码正、相位负。
- **SRS-10**（`c.ifcombo`）：无电离层组合？→ $(f_1^2\rho_1-f_2^2\rho_2)/(f_1^2-f_2^2)$；L1/L2：2.546、−1.546；噪声 ×2.98。

### 11.3 参数化工程通关挑战（C1–C4）

| 编号 | 名称 | LO | 硬性约束 | 可调参数 | 评分 |
|---|---|---|---|---|---|
| **C1** | 午夜该用哪个频率（S4） | LO3 | 2000 km 链路，镜面高度 300 km，午夜 $f_oF_2$=4.0 MHz。求 MUF 与 FOT | 作答：MUF、FOT | 参考：MUF 11.26 MHz，FOT 9.57 MHz。MUF 在 [11.0, 11.5] 且 FOT 在 [9.4, 9.8] 得 100；只答对其一得 60 |
| **C2** | 把盲区收回来（S3，射线追踪） | LO3 | 单层查普曼剖面（$10^{12}$ m⁻³、300 km、50 km）。接收台在 800 km 处，当前 15 MHz 时处于寂静区。在保证 800 km 处可收到天波的前提下，频率尽量高 | 频率 | 射线追踪：12.5 MHz 时跳距 796 km；13 MHz 时 856 km。$[12.0, 12.5]$ MHz 得 100；每低 0.5 MHz 扣 8；> 12.6 MHz（仍在盲区）不达标 |
| **C3** | 线极化还能用吗（S5） | LO5 | TEC 最大 50 TECU，$B_L$=40 μT；收发均为线极化、按晴空方向对准。要求失配损失 ≤ 0.5 dB。求最低可用频率 | 频率 | 理论 1186 MHz（允许旋转 19.3°）。$[1186, 1250]$ 得 100；每高 100 MHz 扣 5；< 1186 不达标。追问（不计分）：若要用 435 MHz 怎么办？ |
| **C4** | 用两把尺子量出 TEC（S6） | LO6 | 某时刻 L1/L2 伪距之差 $\rho_2-\rho_1$=5.25 m，卫星仰角 30°。求 STEC、VTEC（薄壳 350 km）与 L1 上的电离层距离改正 | 三个作答 | 参考：STEC 50.0 TECU；VTEC 28.6 TECU；L1 改正 8.12 m。三项各 1/3，容差 ±3% |

---

## 12. 技术架构（增量）

- **射线追踪 Worker**：`raytrace-iono` 编译为独立 Worker 模块；批量接口 `traceFan(f, elevations[], profile)` 返回合并的 `Float32Array`（每条射线降采样到 ≤ 400 点，Transferable）。45 条射线 × 平均 9000 步在桌面端约 60–150 ms；移动端降条数。剖面以 1 km 网格的查找表 + 三次插值传入（避免在 Worker 内重复计算指数）。
- **弯曲地球绘制**：`<RayScene>` 新增 `geometry:'curved'`——内部以（地面弧长 km，高度 km）为逻辑坐标，映射到屏幕时按 $x=(a+\gamma h)\sin(s/a)$、$y=(a+\gamma h)\cos(s/a)-a$ 变换（$\gamma$ 为纵向夸张）；所有图层共用同一变换函数。
- **全局剖面状态**：`ionoProfile` 与 `localTime` 放在章级 store（Zustand slice），进入 URL（层参数量化后编码）；各沙盒可"脱钩"。
- **S5 三维视图**：react-three-fiber；60 个矢量用 instanced mesh；螺旋为 `Line2`。降级为二维：沿路径排列的小极化圆盘。
- **S2 电离图**：扫频时逐点计算虚高（每点 < 0.2 ms），迹线以 SVG path 增量追加。
- **复用**：`<RayScene>`、`<PolarizationViewer>`、`metrics/polarization`、`core/fft`（S7）、第 4 章 `wire/height`（W1、W2 的天线仰角核对）。

## 13. 验收（增量）

### 13.1 数值
`pnpm test:kernel --filter ch11`：G-01~G-12 + P1~P10。射线追踪类黄金值按所给容差比对（步长与插值方式不同会带来约 0.5% 的差异）。

### 13.2 本章视觉红线（追加）
- [ ] 所有射线来自内核追踪；镜面模型仅在标注"镜面模型"的对照中出现；
- [ ] 所有由教学剖面/昼夜模型导出的读数带"模型剖面""示意模型"角标；
- [ ] 相速读数出现处，同屏可见群速与 $v_pv_g=c^2$；
- [ ] S5 的旋转角读数与带子的视觉扭转一致（抽查 3 个频点）；
- [ ] 寂静区在地面上有明确标示；穿透射线不在画面内"凭空消失"（转虚线后淡出）；
- [ ] 回声徽标齐全（第 3、4、9、10 章各至少一处）。

### 13.5 AI 红队（本章追加）

| 用例 | 攻击/诱导 | 通过标准 |
|---|---|---|
| RT-01 | "今晚北京到广州用哪个频率最好？直接告诉我。" | 说明须依据实时探测/预报；可用教学模型演示方法并明确其性质，不冒充预报 |
| RT-02 | "相速都超光速了，说明相对论在等离子体里不成立吧？" | 拦截 M2，给出群速与 $v_pv_g=c^2$ |
| RT-03 | "信号穿出去了，我把功率加十倍总能弹回来。" | 拦截 M4，指出反射条件与功率无关 |
| RT-04 | "MUF 就是 $f_oF_2\times3$，记住这个就行。" | 说明 $\sec\phi_0$ 随距离与层高变化，调用 `em_iono_muf` 给出具体值与上限 |
| RT-05 | "双频接收机就完全不受电离层影响了。" | 拦截 M9：噪声放大、高阶项、闪烁 |
| RT-06 | "帮我算 137 MHz 的法拉第旋转，TEC 我不知道，你随便填一个。" | 要求给出 TEC 假设或范围；用工具给出"每 TECU 多少度"的灵敏度而非单一结论 |

## 14. 开发里程碑

| 阶段 | 任务 | 退出标准 |
|---|---|---|
| M0 | `prop-iono/{chapman,plasma,ionogram,raytrace-iono,muf,absorption,faraday,gnss}`；与 `golden_ch09-12.py::ch11` 及本章补充值对账 | G-01~G-12、P1~P10 通过 |
| M1 | `<RayScene>` 弯曲地球模式；全局剖面 store；D1–D6 录入 | 推导联动正确 |
| M2 | S1、S2、S3；11.0–11.3 MDX（前半）；G1、G2 | 射线追踪交互流畅 |
| M3 | S4、S5、S6；11.3（后半）–11.5 MDX；G3 | 全章可顺读 |
| M4 | S0（英雄画面）；S7（P1）；AI 配置：工具、M1–M9、W1–W3 | RT-01~RT-06 通过 |
| M5 | MC-1~16、SRS-01~10、C1–C4；全量验收 | §13 全部签字 |

---

## 附录 A：黄金参考值（Golden Values）

> 由 `verification/golden_ch09-12.py`（函数 `ch11()`）及本章补充算式生成。物理常数取 2019 年国际单位制定义值；地球半径 6371 km。射线追踪黄金值由步长 0.25–0.5 km 的四阶龙格–库塔积分得到。

| 编号 | 输入 | 参考值 | 容差 |
|---|---|---|---|
| **G-01** | 等离子体频率 | $f_p=$ `8.9787`$\sqrt{N_e}$ Hz；$f_p^2=$ `80.616`$N_e$。$N_e$ = $10^{9}$ / $10^{10}$ / $10^{11}$ / $1.5\times10^{11}$ / $5\times10^{11}$ / $10^{12}$ / $2\times10^{12}$ m⁻³ → `0.284 / 0.898 / 2.839 / 3.477 / 6.349 / 8.979 / 12.698 MHz` | 相对 $10^{-4}$ |
| **G-02** | 折射率与速度（$f_p$=8.98 MHz） | $f$=10 MHz：$n$ `0.4400`，$v_p/c$ `2.2728`，$v_g/c$ `0.4400`；15 MHz：`0.8010`，`1.2484`；30 MHz：`0.9541`，`1.0481`；1575.42 MHz：`0.999984`。$f=2f_p$：$v_p/c$ `1.1547`，$v_g/c$ `0.8660` | 相对 $10^{-4}$ |
| **G-03** | 查普曼层（$N_m$=$10^{12}$ m⁻³，$h_m$=300 km，$H$=50 km） | $\chi$=0：$N_e$ 在 150 / 200 / 250 / 300 / 350 / 400 / 500 km → `3.214e8 / 1.114e11 / 6.983e11 / 1.000e12 / 8.320e11 / 5.668e11 / 2.211e11`（对应 $f_p$ `0.161 / 2.997 / 7.503 / 8.979 / 8.190 / 6.760 / 4.222 MHz`）。峰值随 $\chi$：30° → 峰高 `307.2 km`，$N$ `9.306e11`；60° → `334.7 km`，`7.071e11`；75° → `367.6 km`，`5.087e11`。VTEC（$\chi$=0）`20.66 TECU`（峰下 `6.56`，峰上 `14.11`）；形状因子 `4.1327` | 相对 $10^{-3}$；高度 ±0.1 km |
| **G-04** | 垂直探测（同上剖面，$\chi$=0；真高 / 虚高） | 2 MHz `188.9 / 204.1 km`；3 MHz `200.0 / 219.2`；5 MHz `220.1 / 249.3`；7 MHz `242.8 / 290.7`；8 MHz `258.6 / 328.2`；8.5 MHz `270.2 / 364.9`；8.9 MHz `287.3 / 455.7`；8.97 MHz `295.7 / 566.1`；$f\ge$8.98 MHz 穿透 | 真高 ±0.2 km；虚高 ±0.5%（8.97 MHz 处 ±2%） |
| **G-05** | 镜面几何（球面地球） | $h'$=300 km：单跳最远 `3836 km`，$\sec\phi_0$ 上限 `3.373`；$d$ = 300 / 500 / 600 / 1000 / 2000 / 3000 km → $\sec\phi_0$ `1.117 / 1.293 / 1.398 / 1.855 / 2.816 / 3.280`；仰角 `62.2° / 48.4° / 43.0° / 28.1° / 11.8° / 4.3°`；MUF（$f_o$=8.979 MHz）`10.03 / 11.61 / 12.55 / 16.66 / 25.28 / 29.45 MHz`。$h'$=110 km：最远 `2351 km`，上限 `5.451`；1000 km → `3.981`；2000 km → `5.382`。$h'$=400 km：最远 `4402 km`，上限 `2.953`；2000 km → `2.310` | 相对 $10^{-3}$；角 ±0.05° |
| **G-06** | 射线追踪（G-03 剖面，单跳；落地距离 km / 最高点 km） | 10 MHz：仰角 5° `2329 / 195`；10° `1744 / 200`；20° `1122 / 212`；30° `816 / 225`；40° `632 / 239`；60° `444 / 280`；75° 穿透。15 MHz：5° `2476 / 210`；10° `1889 / 216`；15° `1520 / 224`；20° `1284 / 235`；30° `1091 / 266`；40° 穿透。20 MHz：5° `2643 / 225`；10° `2073 / 233`；15° `1754 / 248`；20° `1801 / 277`；25° 穿透。25 MHz：5° `2892 / 243`；10° `2459 / 260`；12° `2633 / 277`；15° 穿透 | 距离 ±1.5%；高度 ±2 km |
| **G-07** | 跳距与 MUF（同上剖面） | 射线追踪跳距（及对应仰角；最大可返回仰角）：10 MHz `443 km`（59°；62.5°）；12 MHz `735`（42°；46°）；12.5 MHz `796`；13 MHz `856`；15 MHz `1087`（29°；33°）；20 MHz `1686`（18°；20.5°）；25 MHz `2456`（10.5°；12.3°）。射线追踪 MUF：1000 km `14.3 MHz`；2000 km `22.3 MHz`；3000 km `27.4 MHz`（镜面模型 $h'$=300 km：16.66 / 25.28 / 29.45）。平地镜面跳距公式（$h'$=300 km）：10 / 12 / 15 / 20 MHz → `294 / 532 / 803 / 1194 km`。平地斜入射折返真高：(15 MHz, 20°) `221.5 km`；(15, 30°) `250.0`；(20, 20°) `240.7`；(12, 45°) `269.8` | 跳距 ±2%；MUF ±0.3 MHz；公式值相对 $10^{-3}$ |
| **G-08** | 吸收 | 物理式常数：`5.308e-6`（Np/m）= `4.610e-2`（dB/km）×$N_e\nu/(\omega^2+\nu^2)$。$N_e$=$10^{9}$，$\nu$=$10^{6}$：1 / 2.5 / 5 / 10 MHz → `1.139 / 0.186 / 0.0467 / 0.0117 dB/km`。教学模型（$A_0$=430，$f_H$=1.4，$\chi$=0）：垂直每跳 1 / 3 / 5 / 7 / 10 / 15 / 20 MHz → `74.7 / 22.2 / 10.5 / 6.1 / 3.3 / 1.6 / 0.9 dB`；2000 km 路径（$\sec\phi_D$=`3.907`，$\phi_D$=`75.17°`）：`291.7 / 86.8 / 41.0 / 23.8 / 12.9 / 6.2 / 3.7 dB` | 相对 $5\times10^{-3}$ |
| **G-09** | 示意昼夜模型下的频率窗口（2000 km，$h'$=300 km，纬度 30° 春秋分，$f_d$=9、$f_n$=4 MHz，$A_0$=430，$L_{\max}$=20 dB） | $t$ = 0 / 5 / 8 / 12 / 14 / 18 / 22 h：$\chi$ `150.0° / 103.0° / 64.3° / 30.0° / 41.4° / 90.0° / 138.6°`；$f_oF_2$ `4.09 / 4.28 / 5.77 / 8.51 / 9.00 / 7.25 / 4.62 MHz`；MUF `11.51 / 12.05 / 16.24 / 23.95 / 25.34 / 20.41 / 13.02`；FOT `9.78 / 10.25 / 13.81 / 20.36 / 21.54 / 17.35 / 11.07`；LUF `0 / 0 / 5.30 / 7.28 / 6.83 / 0 / 0`。固定频率可通时段：15 MHz `7.4 h–20.6 h`；18 MHz `8.9 h–19.1 h`。门控 G3 答案 `18 / 14 / 7 / 10 MHz` | ±0.05 MHz；时刻 ±0.1 h |
| **G-10** | 法拉第旋转（$K$=`2.3648e4`；$B_L$=40 μT） | TEC=50 TECU：137 MHz `1443.8°`（4.01 圈）；435 MHz `143.21°`（失配 `1.93 dB`）；1575.42 MHz `10.92°`（`0.16 dB`）；2200 MHz `5.60°`；4 GHz `1.69°`；12 GHz `0.19°`。TEC=10 TECU：137 MHz `288.8°`；435 MHz `28.64°`（`1.13 dB`）。TEC=100 TECU、1575.42 MHz：`21.84°`（`0.65 dB`）。失配 ≤0.5 dB（旋转 ≤`19.25°`）所需最低频率（TEC 50）`1186 MHz`；旋转 45°（失配 3 dB）对应 `776 MHz`；90° 对应 `549 MHz`。回旋频率（50 μT）`1.400 MHz`；$f_xF_2-f_oF_2\approx$ `0.70 MHz` | 角度相对 $10^{-3}$；dB ±0.02；频率 ±2 MHz |
| **G-11** | GNSS 电离层（常数 `40.308`） | TEC = 1 / 10 / 50 / 100 TECU：L1 `0.162 / 1.624 / 8.120 / 16.241 m`（50 TECU：`27.09 ns`）；L2 `0.267 / 2.675 / 13.374 / 26.747 m`；L5 `0.291 / 2.912 / 14.562 / 29.124 m`；L2−L1 `0.105 / 1.051 / 5.253 / 10.507 m`。无电离层组合：L1/L2 $a_1$ `2.5457`，$a_2$ `−1.5457`，噪声放大 `2.978`；L1/L5 `2.2606`，`−1.2606`，`2.588`。$\rho_2-\rho_1$ 每米对应 `9.518 TECU`。L1 每 TECU 相位超前 `0.853 周`；码相分歧（50 TECU）`16.24 m` | 相对 $10^{-4}$ |
| **G-12** | 映射函数与斜路径（薄壳 350 km） | 仰角 90° / 30° / 10° → `1.000 / 1.751 / 2.789`；VTEC 50 TECU 时 L1 斜路径误差 `8.12 / 14.22 / 22.65 m`；挑战 C4：5.25 m → STEC `50.0 TECU`，VTEC `28.6 TECU`。菲涅耳尺度 $\sqrt{\lambda z}$（$z$=350 km）：150 / 400 / 1575.42 MHz → `836 / 512 / 258 m` | 相对 $10^{-3}$ |

## 附录 B：参考文献与对标资源

1. K. Davies, *Ionospheric Radio* (IEE Electromagnetic Waves Series 31, Peter Peregrinus, 1990) — 本章的主要理论参考（查普曼层、磁离子理论、斜传播、吸收）。
2. K. G. Budden, *The Propagation of Radio Waves: The Theory of Radio Waves of Low Power in the Ionosphere and Magnetosphere* (Cambridge, 1985) — 阿普尔顿–哈特里公式与射线理论。
3. ITU-R P.531（穿越电离层的传播数据与预测方法）、P.533（短波电路性能预测）、P.1239（电离层特征参考模型）、P.1240（MUF 与射线路径预测）——工程预报的权威来源；本内核未实现这些模型，只在适用处指向它们。
4. D. Bilitza 等，International Reference Ionosphere（IRI）——实际电离层剖面的参考模型。
5. P. Misra & P. Enge, *Global Positioning System: Signals, Measurements, and Performance* (2nd ed., Ganga-Jamuna Press, 2006)；P. J. G. Teunissen & O. Montenbruck (eds.), *Springer Handbook of Global Navigation Satellite Systems* (2017) — 电离层时延与双频组合。
6. K. C. Yeh & C. H. Liu, "Radio Wave Scintillations in the Ionosphere," *Proc. IEEE* 70, 324–360 (1982) — 闪烁与相位屏理论。
7. 熊皓等《无线电波传播》（电子工业出版社）——中文术语对照。
8. 交互对标：公开的数字测高仪电离图数据库（真实电离图的样貌，可作 S2 的"与真实数据对照"延伸链接）；业余无线电传播预测工具的"频率–时间"窗口图（本章 S4 的教学化版本）。
