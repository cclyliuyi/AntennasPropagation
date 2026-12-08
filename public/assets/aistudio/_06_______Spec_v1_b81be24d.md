# 《天线与电波传播》次世代数字教材 · 章节开发规格说明书

## 第 6 章　口径天线：从离散阵列到连续波前

> **文档版本**：v1.0　|　**文档性质**：面向实现方（人类工程师或 AI 编码代理）的完整开发规格
> **叙事形态**：强推演与干涉综合型（全书目录第三节）——`<DerivationPlayer>` 步进变形 + 近似账本 + 解析/FFT 对偶校验
> **继承关系**：全书底座见样章 Spec 与《00_全书底座增量与各章Spec索引.md》。本文**只写第 6 章增量**；章内编号为局部编号，全局引用写作 `ch06.D2`。
> **本章在全书中的地位**：第 5 章的自然延续——把"求和"换成"积分"。本章的傅里叶对偶实验室（S2）是第 7 章贴片辐射、第 8 章近场测量、第 12 章 RIS 的共同底座。

---

## 0. 写给实现方

### 0.1 本章特有铁律

1. **FFT 与解析解必须对账**：S2（口径场 ↔ 远场 FFT 实验室）对每一个带解析解的预设（均匀矩形、均匀圆、余弦锥削、$(1-\rho^2)^n$），**必须**在读数卡中并列显示"FFT 数值 / 解析值 / 偏差"，HPBW 偏差 ≤ 0.5%、SLL 偏差 ≤ 0.1 dB。这是"解析/FFT 对偶校验"的硬指标。
2. **与第 5 章是同一套语言**：$u,v$、可见区单位圆、锥削效率 $\eta_t$、HPBW/SLL 的定义与算法**必须**直接复用 `array/*` 与 `metrics/*`。S0 的"阵列 → 口径"连续过渡**必须**调用第 5 章阵因子内核，而不是另写。
3. **效率是一条连乘链，每一环都要可单独开关**：口径效率 = 照射（锥削）× 溢漏 × 相位 × 遮挡 × 表面公差 ×（欧姆）。S4/S5 中每一环**必须**有独立读数与独立开关，乘积与总效率逐位一致。
4. **射线是算出来的**：S4、S6 中的射线**必须**由几何光学反射定律逐条计算（并数值验证等光程），**禁止**手绘"看起来平行"的射线。

### 0.2 交付物清单（增量）

| 编号 | 交付物 | 优先级 |
|---|---|---|
| DL-1.6 | 第 6 章网页（`content/ch06/`） | P0 |
| DL-2.6 | 内核子模块 `em-kernel/aperture`：`ft2d`、`line`、`circular`、`taper`、`efficiency`、`horn`、`reflector`、`ruze`、`blockage`、`dual`、`slotwg`；`core/fft`、`core/special`（Fresnel $C,S$；$J_n$） | P0（`dual`、`slotwg` 为 P1） |
| DL-3.6 | 推导脚本 `derivations/ch06/D1–D8.yaml` | P0 |
| DL-4.6 | 沙盒 S0–S7 | S0–S5 为 P0；S6、S7 为 P1 |
| DL-5.6 | AI 第 6 章配置（工具、M1–M9、W1–W3） | P1 |
| DL-6.6 | MC-1~MC-18、SRS-01~12、挑战 C1–C4 | P1 |

---

## 1. 产品定位与设计哲学

### 1.1 北极星体验

> 读者在 45 分钟内，**亲手**在一块"口径画布"上涂抹幅度与相位，看着远场方向图实时变形——并最终能对着任何一面锅、一只喇叭说出：**它的波束有多窄由什么决定，副瓣由什么决定，离理论上限 $4\pi A/\lambda^2$ 差的那几个 dB 又分别丢在了哪里**。

### 1.2 三条认知主线

| 主线键 | 主线 | 核心问题 | 关键概念 |
|---|---|---|---|
| `equivalence` | **① 等效主线**（What radiates） | 没有导线的"开口"凭什么辐射？ | 惠更斯原理 → 等效面电流/面磁流 → 口径场 |
| `fourier` | **② 傅里叶主线**（Shape ↔ pattern） | 口径场与方向图是什么关系？ | 阵因子的连续极限 → 二维傅里叶变换 → 尺寸/锥削/线性相位/二次相位 |
| `efficiency` | **③ 效率主线**（How close to the limit） | 离 $4\pi A/\lambda^2$ 还差多少？差在哪？ | 口径效率 → 照射与溢漏的博弈 → 相位误差 → 遮挡 → 表面公差 |

### 1.3 本章体验原则（强调）

- **先画，后推**：6.2 **必须**先让读者在 S2 上自由涂抹 2 分钟（引导语："试试把口径加宽 / 把边缘涂暗 / 让相位从左到右倾斜"），再进入推导。读者带着"我看到了但不知道为什么"进入 D2。
- **每个傅里叶性质配一个手势**：加宽 ↔ 变窄（拖边）；锥削 ↔ 压副瓣（涂暗边缘）；线性相位 ↔ 偏转（倾斜手柄）；二次相位 ↔ 散焦（弯曲手柄）；遮挡 ↔ 抬副瓣（放一个黑盘）。
- **第 5 章的回声**：凡第 5 章出现过的结论（−13.26 dB、$0.886\lambda/L$、锥削效率、扫描 = 线性相位）在本章重现时**必须**带回声徽标。

---

## 2. 学习目标、先修与范围

### 2.1 学习目标

| 编号 | 目标 | 层级 | 对应评估 |
|---|---|---|---|
| LO1 | 陈述惠更斯原理与等效原理，对给定口径场写出等效面流，并说明为何可以"忘掉"口径背后的结构 | 理解 | MC-1~3 |
| LO2 | 说明远场方向图是口径场的二维傅里叶变换，并运用变换性质定性预测尺寸、锥削、线性相位、二次相位、遮挡的效果 | 分析 | MC-4~7，G1，C1 |
| LO3 | 计算均匀矩形与圆形口径的波束宽度、第一零点、副瓣电平与方向性系数 | 应用 | MC-8~10，D3/D4 检查点 |
| LO4 | 定义并计算口径（锥削）效率，比较不同锥削的副瓣—波束宽度—效率权衡 | 评价 | MC-11，C1 |
| LO5 | 解释喇叭口径上的二次相位误差，推导最佳喇叭条件并完成一只角锥喇叭的设计 | 应用 | MC-12~13，G2，C2 |
| LO6 | 由抛物面几何导出等光程性质与边缘张角，分析馈源照射—溢漏的折衷并估算口面效率 | 分析/评价 | MC-14~16，G3，C3 |
| LO7 | 估算表面公差（Ruze）、遮挡对增益与副瓣的影响；说明卡塞格伦、偏置馈电与波导缝隙阵的原理与取舍 | 应用/评价 | MC-17~18，C4 |
| LO8 | 针对给定增益/波束/频段指标完成口径天线的结构化设计论证 | 创造 | Capstone W1–W3 |

### 2.2 先修知识

- 第 5 章：阵因子、$u$-$v$ 空间、可见区、锥削效率、扫描 = 线性相位
- 第 2 章：远场配方、对偶原理（2.4）、$2D_a^2/\lambda$
- 第 3 章：方向性系数、有效口径 $A_e=\lambda^2G/4\pi$
- 傅里叶变换的基本性质（本章 6.2 提供一页速查浮层）；矩形波导 TE$_{10}$ 模的场分布（6.3 提供速查）

### 2.3 范围

**包含**：惠更斯原理；Love 等效原理与三种等效形式；口径场积分；二维傅里叶变换关系及其性质；均匀矩形口径；TE$_{10}$ 口径；圆口径与 $(1-\rho^2)^n$、带基座锥削；口径效率；E 面/H 面扇形喇叭与角锥喇叭的二次相位误差、最佳喇叭；抛物面几何、馈源照射、溢漏与锥削效率、$F/D$ 权衡；Ruze 公式；口径遮挡；卡塞格伦与格里高利双反射面、等效抛物面；偏置馈电；波导缝隙阵（原理级）。

**不包含**（前向链接）：馈源喇叭的模式设计（波纹喇叭、多模喇叭）；赋形反射面综合；物理光学/几何绕射理论的系统推导；反射阵与透射阵（→ 7.5 超表面）；紧缩场与近场扫描（→ 8.4，复用本章 FFT 内核）。

---

## 3. 本章科学约定（增量）

### 3.1 坐标

- **口径位于 $xy$ 平面，$z$ 为口面法线**（与第 5 章一致）。口径上的点 $(x',y')$；方向余弦 $u=\sin\theta\cos\varphi$，$v=\sin\theta\sin\varphi$。
- 矩形口径 $a\times b$（$a$ 沿 $x$，$b$ 沿 $y$）；圆口径直径 $D_a$、半径 $a_r=D_a/2$，归一化半径 $\rho=r'/a_r$。
- **喇叭**：波导宽边 $a$ 沿 $x$、窄边 $b$ 沿 $y$，TE$_{10}$ 电场沿 $\hat{\mathbf y}$ → **E 面为 $yz$ 面，H 面为 $xz$ 面**。口径尺寸 $a_1\times b_1$；E 面/H 面斜长 $\rho_e,\rho_h$；轴向长度 $p$。
- **抛物面**：顶点在原点，焦点 $F$ 在 $+z$ 轴上（坐标 $(0,0,F)$），口面直径 $D_a$。自焦点量起的角度 $\theta'$（自 $-z$ 方向即指向顶点的方向起算），边缘半张角 $\theta_0$。

### 3.2 口径场—远场约定

$$
f(u,v)=\iint_{\text{口径}}E_a(x',y')\,e^{\,jk(x'u+y'v)}\,dx'\,dy'
$$

- 对"无限大导电屏上的口径"（$\hat{\mathbf y}$ 极化）：$E_\theta=\dfrac{jk\,e^{-jkr}}{2\pi r}\sin\varphi\,f$，$E_\varphi=\dfrac{jk\,e^{-jkr}}{2\pi r}\cos\theta\cos\varphi\,f$。
- 对"自由空间中的惠更斯源口径"：标量倾斜因子 $\tfrac12(1+\cos\theta)$。
- **本章沙盒默认显示 $|f(u,v)|$（标量口径积分），倾斜因子作为可开关的修正**；电大口径主瓣附近二者差别可忽略（近似账本 A2）。
- **二次相位约定**：口径边缘相对中心的相位**滞后**为正；归一化最大相位误差 $s$（E 面）、$t$（H 面）以"波长数"计，即边缘相位误差 $=2\pi s$。

### 3.3 符号增量（`symbols.yaml` 追加）

```yaml
E_a:     {tex: 'E_a',         token: efield,  name: 口径场分布}
M_s:     {tex: '\mathbf{M}_s',token: hfield,  name: 等效面磁流,          unit: V/m}
J_s:     {tex: '\mathbf{J}_s',token: current, name: 等效面电流,          unit: A/m}
f_uv:    {tex: 'f(u,v)',      token: beam,    name: 口径积分（方向图函数）}
a_ap:    {tex: 'a',           token: geom,    name: 矩形口径 x 向尺寸,   unit: λ,  live: state.a}
b_ap:    {tex: 'b',           token: geom,    name: 矩形口径 y 向尺寸,   unit: λ,  live: state.b}
D_a:     {tex: 'D_a',         token: geom,    name: 圆口径直径,          unit: λ,  live: state.Da}
rho:     {tex: '\rho',        token: geom,    name: 归一化口径半径 r′/a_r}
A_p:     {tex: 'A',           token: geom,    name: 口径物理面积,        unit: m²}
eta_ap:  {tex: '\eta_{ap}',   token: amp,     name: 口径效率（总）,      live: kernel.etaAp}
eta_t:   {tex: '\eta_t',      token: amp,     name: 锥削（照射）效率,    live: kernel.etaT}
eta_s:   {tex: '\eta_s',      token: amp,     name: 溢漏效率,            live: kernel.etaS}
eta_ph:  {tex: '\eta_{ph}',   token: amp,     name: 相位效率}
eta_b:   {tex: '\eta_b',      token: amp,     name: 遮挡效率}
s_ph:    {tex: 's',           token: phase,   name: E 面最大相位误差（波长数）, live: kernel.s}
t_ph:    {tex: 't',           token: phase,   name: H 面最大相位误差（波长数）, live: kernel.t}
a1:      {tex: 'a_1',         token: geom,    name: 喇叭口径 H 面尺寸,   unit: m,  live: state.a1}
b1:      {tex: 'b_1',         token: geom,    name: 喇叭口径 E 面尺寸,   unit: m,  live: state.b1}
rho_e:   {tex: '\rho_e',      token: geom,    name: E 面斜长}
rho_h:   {tex: '\rho_h',      token: geom,    name: H 面斜长}
F:       {tex: 'F',           token: geom,    name: 焦距,                unit: m,  live: state.F}
FD:      {tex: 'F/D_a',       token: geom,    name: 焦径比,              live: state.FD}
theta0:  {tex: '\theta_0',    token: geom,    name: 抛物面边缘半张角,    unit: deg, live: kernel.theta0}
G_f:     {tex: 'G_f',         token: amp,     name: 馈源方向图（增益函数）}
n_f:     {tex: 'n',           token: amp,     name: 馈源方向图指数 cos^n, live: state.n}
eps:     {tex: '\varepsilon', token: geom,    name: 表面均方根误差,      unit: mm, live: state.eps}
M_c:     {tex: 'M',           token: geom,    name: 卡塞格伦放大率}
```

> **符号避让**：本章 $\varepsilon$ 指表面均方根误差（Ruze），介电常数在本章不出现；口径效率各分项一律带下标。

### 3.4 标准术语表（增量）

| 中文 | 英文 | 符号 |
|---|---|---|
| 惠更斯原理 / 等效原理 | Huygens' Principle / Equivalence Principle | — |
| 口径场 / 口径分布 | Aperture Field / Aperture Distribution | $E_a$ |
| 口径（口面）效率 | Aperture Efficiency | $\eta_{ap}$ |
| 照射（锥削）效率 / 溢漏效率 | Illumination (Taper) / Spillover Efficiency | $\eta_t$ / $\eta_s$ |
| 边缘照射电平（边缘锥削） | Edge Taper | ET（dB） |
| 扇形喇叭 / 角锥喇叭 | Sectoral Horn / Pyramidal Horn | — |
| 最佳喇叭 | Optimum(-Gain) Horn | — |
| 焦径比 | Focal-Length-to-Diameter Ratio | $F/D_a$ |
| 空间衰减（路径锥削） | Space Attenuation | — |
| 表面公差效率 | Surface-Tolerance (Ruze) Efficiency | — |
| 卡塞格伦 / 格里高利 | Cassegrain / Gregorian | — |
| 等效抛物面 | Equivalent Parabola | — |
| 偏置馈电 | Offset Feed | — |

---

## 4. 视觉语言（增量）

- **口径画布（S2 的主角）**：幅度层用 `--c-amp` 的单色明度（0 → 纸色，1 → 满饱和）；相位层用循环色相环（与样章 S5 阵列几何视图同一色环与图例）；两层可切换或并排。口径边界 1.5 px `--c-ink`；口径外为 `--c-rule` 斜线纹理（"导电屏/无场"）。
- **$u$-$v$ 方向图**：与样章 S5 的 $u$-$v$ 热图同规格（单位圆内 dB 色图，圆外浅灰网格显示"不可见区"的变换值）。
- **等效面流**：面磁流 $\mathbf M_s$ 用 `--c-hfield` 的双线箭头（区别于真实电流的实心三角箭头），面电流 $\mathbf J_s$ 用 `--c-current` 空心箭头；图注必须写"等效源，非真实电流"。
- **射线（S4、S6）**：馈源发出的射线 `--c-beam` 1 px；被反射面截获的为实线，溢漏的为 `--c-warn` 虚线并在末端渐隐；反射后平行射线末端画等相位面（细虚线）。馈源方向图以半透明 `--c-amp` 极坐标瓣叠在焦点处。
- **效率链条**：横向堆叠条（每环一段，长度 ∝ $-10\log_{10}\eta_i$），总长 = 相对 $4\pi A/\lambda^2$ 的总损失；每段可点击高亮对应的物理来源。
- **二次相位**：喇叭剖面图上画出球面波前与平面口径之间的"月牙"间隙（`--c-phase` 填充），间隙最大处标注 $s\lambda$。

---

## 5. 章节叙事蓝图（逐节分镜）

### 5.0 总览

| 节 | 标题 | 主线 | 核心组件 | 推导 | 门控 | 时长 |
|---|---|---|---|---|---|---|
| 6.0 | 开篇：把阵元越排越密 | — | S0 | — | — | 2 min |
| 6.1 | 惠更斯原理与等效原理（面电流与等效面磁流） | ① | S1 | D1 | — | 6 min |
| 6.2 | 口径场与远场方向图的傅里叶变换对偶（矩形与圆形口径） | ② | S2 | D2, D3, D4 | G1 压副瓣不丢效率 | 12 min |
| 6.3 | 喇叭天线：H 面扇形、E 面扇形与角锥最佳喇叭权衡 | ②③ | S3 | D5 | G2 找到最佳口径 | 8 min |
| 6.4 | 抛物面反射面天线：焦径比、溢漏效率与口面效率博弈 | ③ | S4, S5 | D6, D7, D8 | G3 把馈源对准边缘 | 10 min |
| 6.5 | 卡塞格伦双反射面、偏置馈电与波导缝隙天线 | ③ | S6, S7 | D8（后半） | — | 6 min |
| 6.W | 工作坊：设计一面锅 | 综合 | AI 画布 + S2/S3/S4/S5 | — | 通关挑战 | 15–30 min |
| 6.R | 本章回顾 | — | 效率链 + 知识图谱 | — | — | 3 min |

---

### 6.0 开篇：把阵元越排越密

**目的**：从第 5 章平滑过渡——口径是阵列的连续极限。

**分镜**：
1. **全出血英雄画面（S0）**：第 5 章结尾那条 $8\lambda$ 长的线阵（$N=16$，$d=0.5\lambda$）及其方向图。一行字："**还记得它吗？**"
2. 滚动：口径长度固定为 $8\lambda$，阵元数从 4 开始翻倍——4（$d=2\lambda$，满屏栅瓣）→ 8 → 16 → 64 → 256。栅瓣一个个退出可见区；主瓣宽度几乎不动：`6.527° → 6.391° → 6.359° → 6.349° → 6.348°`；第一副瓣 `−11.30 → −12.80 → −13.15 → −13.25 → −13.26 dB`。
3. 阵元小方块彼此融合成一条连续的发光带。第二行字："**阵元多到分不清彼此的时候，求和变成了积分。**"读数定格在连续口径值：HPBW $6.347^\circ$，SLL $-13.26$ dB。
4. 画面拉远：这条发光带变成喇叭的口、抛物面的口。第三行字："**这一章的天线没有'阵元'——只有一块被照亮的口径。**"
5. 三张问题卡（6.R 回收）：
   - **一个开口，凭什么能当天线？**（→ 6.1）
   - **口径上的场，和远处的方向图是什么关系？**（→ 6.2）
   - **为什么实际增益总比 $4\pi A/\lambda^2$ 低一截？低在哪？**（→ 6.3–6.5）

---

### 6.1 惠更斯原理与等效原理

**目的**：解释"开口"为何辐射；学会把任何天线换成口径上的等效源。

**分镜**：
1. 文字："1678 年，惠更斯提出：波前上的每一点，都可以看作一个新的子波源。下一刻的波前，是所有子波的包络。"
2. **S1 惠更斯子波合成器**（宽幅粘性）：二维场图。左侧一段长 $D_a$ 的口径，上面排着一串子波源；子波源数可调（8 → 128），视图可切"瞬时场 / 时间平均强度"。
3. 滚动叙事驱动四个状态：
   - A：只点亮一个子波源——圆形波纹。
   - B：全部点亮、同相等幅：近处是一束几乎不发散的"光柱"，远处才慢慢张开成 $\lambda/D_a$ 的角度。距离轴上标出 $2D_a^2/\lambda$（回声徽标："↩ 2.3"）。
   - C：给子波源加线性相位：光柱偏转（回声："↩ 5.5 电扫描"）。
   - D：给边缘子波源降幅：旁边的"杂光"（副瓣）变暗，光柱略微变宽。
4. **推导 D1**（惠更斯 → Love 等效 → 导电屏上的口径只剩面磁流）。
5. 关键洞察卡："等效原理的威力在于'忘记'：不管口径背后是喇叭、反射面还是别的什么，只要知道口径上的场，就能算出外面的一切。"回声徽标："↩ 2.4 的磁流——当时说它'只是一种等效'，现在它派上用场了。"
6. **"你可能以为……"卡片（M9）**："方向图只由口径场的幅度决定，相位无所谓？"——S1 状态 C 即反证。
7. **微检 MC-1 ~ MC-3**。

---

### 6.2 口径场与远场方向图的傅里叶变换对偶（矩形与圆形口径）

**目的**：本章的核心心智模型——方向图 = 口径场的二维傅里叶变换。

**分镜**：
1. **先画，后推**：S2 以"空白画布"状态登场。引导语三连："把口径拖宽一倍，看主瓣。""把边缘涂暗，看副瓣。""让相位从左到右倾斜，看波束。"读者自由操作约 2 分钟（计时器不强制）。
2. **S2 口径场 ↔ 远场 FFT 对偶实验室**（宽幅粘性，本章标志性交互）：左为口径画布（幅度/相位两层），右为 $u$-$v$ 方向图热图、两条主切面与指标卡。
3. **推导 D2**（口径积分 = 二维傅里叶变换；与阵因子逐项对照；变换性质表）。每条性质由 S2 的一个预设演示：

   | 傅里叶性质 | 口径上的操作 | 方向图上的结果 | 第 5 章的对应 |
   |---|---|---|---|
   | 尺度 | 口径加宽 | 主瓣变窄 | $N$ 增大 |
   | 加窗 | 幅度锥削 | 副瓣降低、主瓣展宽 | 幅度加权 |
   | 平移 | 线性相位 | 波束偏转 | 电扫描 |
   | 二次相位 | 抛物线相位 | 零点填平、增益下降（散焦） | 近场/聚焦 |
   | 线性 | 减去一块（遮挡） | 叠加一个宽而负的方向图 → 副瓣抬升 | 阵元失效 |

4. **推导 D3**（均匀矩形口径）与 **D4**（圆口径与锥削、口径效率）。读数卡三方对账：FFT / 解析 / 偏差。
5. 体验节拍（S2 预设序列）：
   - 均匀矩形 $10\lambda\times5\lambda$：两个主切面 HPBW $5.08^\circ$ / $10.2^\circ$，SLL 均为 $-13.26$ dB（"↩ 第 5 章的老朋友"），$D=628.3$（27.98 dBi）。
   - TE$_{10}$ 口径（$x$ 向余弦锥削）：H 面 SLL 降到 $-23.0$ dB，主瓣加宽到 $68.1^\circ\lambda/a$，$\eta_t=0.811$。
   - 均匀圆口径 $D_a=10\lambda$：艾里斑；HPBW $5.90^\circ$，SLL $-17.57$ dB，第一零点 $\sin\theta=1.22\lambda/D_a$——"望远镜分辨率的瑞利判据就是它"。
   - $(1-\rho^2)$ 锥削：SLL $-24.6$ dB，$\eta_t=0.75$；带 −11 dB 基座的抛物线锥削：SLL $-22.6$ dB，$\eta_t=0.905$，HPBW $65.7^\circ\lambda/D_a$——"这就是工程速算式 HPBW ≈ $70\lambda/D_a$ 的来历"。
6. **门控 G1：压副瓣不丢效率**——"圆口径 $D_a=10\lambda$。调锥削，使副瓣 ≤ −22 dB，同时锥削效率 ≥ 0.90。"判定：内核实测 SLL ≤ −22 dB 且 $\eta_t\ge0.90$（带基座抛物线锥削、边缘 −10 到 −11.5 dB 可过；纯 $(1-\rho^2)$ 的 $\eta_t$ 只有 0.75，不过）。通过后："留一点'基座'——别把边缘压到零。"
7. **"你可能以为……"卡片（M1、M2）**："口径越大，波束越宽？""均匀照射效率最高，所以总是最好？"
8. 深入抽屉：**可见区之外**——$u^2+v^2>1$ 对应沿口面衰减的消逝波，不辐射、只储能（"↩ 5.4 可见区"；"▶ 8.4 近场测量的平面波谱"）。
9. **微检 MC-4 ~ MC-11**。

---

### 6.3 喇叭天线：H 面扇形、E 面扇形与角锥最佳喇叭权衡

**目的**：第一种真实的口径天线；认识二次相位误差与"最佳"的含义。

**分镜**：
1. 文字："把波导的口直接敞开，就是一个口径天线——只是太小（WR-90 在 10 GHz 约 4.2 dBi）。把口慢慢张大，口径变大，增益上升。张得太急，会出事。"
2. 三维结构：角锥喇叭（可剖开），内部画出由喉部扩散的球面波前；切换 E 面扇形 / H 面扇形 / 角锥。
3. **S3 喇叭设计台**（宽幅）：左为喇叭三维剖视（口径处的"月牙"间隙可视化）；中为 E/H 面方向图；右为增益读数与"固定长度、扫口径"的增益曲线。
4. **推导 D5**（球面波前 → 二次相位 → $s,t$ → 固定长度下的最佳口径 → $\eta_{ap}\approx0.51$）。
5. **门控 G2：找到最佳口径**——"喇叭轴向长度固定为 156.5 mm（10 GHz，WR-90）。同时拖大口径两边（保持 $a_1/b_1=1.288$），找到增益最高的位置。"判定：$b_1\in[98,110]$ mm（内核最大值 19.81 dBi 在 $b_1\approx104$ mm）。读者会亲眼看到：$b_1=130$ mm 时增益反而掉到 18.41 dBi，$b_1=200$ mm 时只剩 10.19 dBi——而"面积应得的增益"此时是 27.66 dBi。通过后："口径再大也没用——边缘的相位已经落后中心四分之一到八分之三个波长，在拆台了。"
6. 设计演示：目标 20 dBi → 最佳设计 $a_1=134.2$ mm、$b_1=104.2$ mm、轴长 156.5 mm；精确增益 19.81 dBi，口径效率 0.49。旁注："标准增益喇叭就是这么设计的；增益能算到 ±0.3 dB 以内，所以它是暗室里的'砝码'。"（▶ 8.5）
7. **"你可能以为……"卡片（M3）**："喇叭口开得越大，增益越高？"
8. **微检 MC-12、MC-13**。

---

### 6.4 抛物面反射面天线：焦径比 $F/D$、溢漏效率与口面效率博弈

**目的**：高增益的主力军；学会分析"照射—溢漏"折衷与效率链。

**分镜**：
1. 文字："喇叭要高增益就得很长。换个思路：用一面镜子，把一个小馈源发出的球面波'拍平'成平面波。"
2. **S4 抛物面 $F/D$ 权衡台**（宽幅粘性，本章标志性交互之二）：左为抛物面剖面 + 焦点处的馈源方向图瓣 + 射线；右上为口径照射曲线；右下为效率条（溢漏 × 锥削 = 乘积）与效率—$F/D$ 曲线。
3. **推导 D6**（抛物面几何 → 等光程 → 边缘张角 → 空间衰减）。s1–s2 驱动 S4 的"等光程验证"：任选三条射线，读数显示"焦点→反射点→口面"的总路程，全部等于 $2F$（内核数值，差 $<10^{-12}$）。
4. **推导 D7**（溢漏效率、锥削效率及其乘积）。
5. 体验节拍（馈源固定为 $\cos^2$ 型）：
   - $F/D=0.25$（很深的锅，$\theta_0=90^\circ$）：没有溢漏（$\eta_s=1.000$），但边缘几乎没被照到，$\eta_t=0.565$。
   - $F/D=0.70$（很浅的锅）：照得很均匀（$\eta_t=0.988$），但近一半的功率从边上漏掉（$\eta_s=0.537$）。
   - $F/D=0.385$：乘积最大 0.829（$\eta_s=0.933$，$\eta_t=0.889$）；此时边缘照射电平 −10.9 dB。
   - 换更尖的馈源（$\cos^8$）：最佳点移到 $F/D=0.669$，但最大效率仍是 0.816，边缘照射仍是 −10.9 dB。"——'边缘照射约 −11 dB'是抛物面设计的第一经验法则。"
6. **门控 G3：把馈源对准边缘**——"$F/D=0.5$。调馈源指数 $n$，使口面效率最高。"判定：$n\in[3.5,4.6]$（$\cos^4$ 的最佳 $F/D$ 为 0.498）。通过后显示边缘照射电平读数（−10.9 dB）。
7. 文字过渡："理想效率 0.82，实际只有 0.55–0.70。剩下的丢在哪里？"
8. **S5 表面公差与遮挡**：效率链条完整展开。**推导 D8 前半**（Ruze 公式、遮挡）。体验：3 m 口径、表面误差 0.5 mm——增益随频率先按 $f^2$ 上升，到 47.7 GHz 见顶，之后**下降**。"表面精度决定了一面锅的最高可用频率：$\varepsilon\le\lambda/16$ 时损失 2.7 dB，工程上常要求 $\lambda/20$ 以上。"
9. **"你可能以为……"卡片（M4、M5、M6）**。
10. **微检 MC-14 ~ MC-17**。

---

### 6.5 卡塞格伦双反射面、偏置馈电与波导缝隙天线

**目的**：三种工程变体各解决一个痛点。

**分镜**（三张"问题—方案"卡，每张配一个小交互）：
1. **馈源和接收机悬在焦点上太不方便 → 卡塞格伦**。**S6 双反射面射线追迹**（P1）：主抛物面 + 双曲副面；射线从顶点后的馈源出发，经副面、主面两次反射后平行出射；读数验证等光程；虚线画出"等效抛物面"（焦距 $F_e=MF$）。**D8 后半**。旁注："馈源朝天——溢漏看到的是冷空而不是 290 K 的地面，所以射电望远镜和卫星地面站偏爱它。"
2. **副面/馈源挡在口径正中 → 偏置馈电**。S6 切换"偏置"：只取抛物面的一侧，馈源移出波束。"你家屋顶上的卫星锅是椭圆的、歪着装的——它是一块偏置抛物面。"读数：遮挡效率回到 1。
3. **要扁平、要低副瓣 → 波导缝隙阵**。**S7**（P1）：一段矩形波导宽边上交错开的一排缝隙；缝隙间距 $\lambda_g/2$（10 GHz、WR-90：19.85 mm）；交错偏置补偿了相邻缝隙间 180° 的波导相移。回声徽标："↩ 第 5 章：它就是一个线阵，馈电网络是波导本身。"频率滑块演示斜视：9 GHz 时波束偏到 −8.9°，11 GHz 时 +6.7°。
4. **"你可能以为……"卡片（M7）**。
5. **微检 MC-18**。

---

### 6.W 工作坊：设计一面锅

见 §10.7。页面形态：左侧 AI 决策画布（6 节点），右侧随节点切换 S4/S5/S3/S2；底部自动汇总《口径天线设计论证单》（含效率链条图）。

### 6.R 本章回顾

1. 一条完整的"效率链"动画：从 $4\pi A/\lambda^2$ 出发，逐环扣除照射、溢漏、相位、遮挡、表面，落到实际增益；每环可点击跳回对应小节。
2. 回收三个问题；"傅里叶性质—口径手势"对照表（可导出）。
3. 知识图谱全屏；SRS-01~12 一键加入。

---

## 6. 本章知识图谱

### 6.1 节点（`kg_nodes.json`）

```json
[
  {"id":"ext.ch05.af","label":"阵因子与 u-v 空间","type":"external","ref":"ch05.c.afN"},
  {"id":"ext.ch05.taper","label":"幅度加权与锥削效率","type":"external","ref":"ch05.c.taper"},
  {"id":"ext.ch05.scan","label":"电扫描（线性相位）","type":"external","ref":"ch05.c.scan"},
  {"id":"ext.ch02.dual","label":"对偶原理与磁流","type":"external","ref":"ch02.c.duality"},
  {"id":"ext.ch02.ff","label":"远场配方与 2D²/λ","type":"external","ref":"ch02.c.ffrecipe"},
  {"id":"ext.ch03.ae","label":"有效口径 A_e=λ²G/4π","type":"external","ref":"ch03.c.ae"},
  {"id":"ext.fourier","label":"傅里叶变换性质","type":"external","chapter":"先修"},

  {"id":"c.huygens","label":"惠更斯原理","type":"concept","section":"6.1","sandbox":"S1"},
  {"id":"c.equivalence","label":"等效原理与等效面流","type":"theorem","section":"6.1","derivation":"D1"},
  {"id":"c.apfield","label":"口径场积分","type":"concept","section":"6.1/6.2","derivation":"D2"},
  {"id":"c.ftpair","label":"口径场↔方向图的傅里叶对偶","type":"theorem","section":"6.2","derivation":"D2","sandbox":"S2"},
  {"id":"c.ftprops","label":"变换性质：尺度/加窗/平移/二次相位/线性","type":"concept","section":"6.2","sandbox":"S2"},
  {"id":"c.rectap","label":"均匀矩形口径（sinc）","type":"theorem","section":"6.2","derivation":"D3"},
  {"id":"c.circap","label":"圆口径（艾里图样）","type":"theorem","section":"6.2","derivation":"D4"},
  {"id":"c.taperap","label":"口径锥削与副瓣","type":"concept","section":"6.2","derivation":"D4"},
  {"id":"c.apeff","label":"口径效率与 4πA/λ²","type":"theorem","section":"6.2","derivation":"D4"},
  {"id":"c.quadphase","label":"二次相位误差","type":"concept","section":"6.3","derivation":"D5","sandbox":"S3"},
  {"id":"c.horn","label":"扇形与角锥喇叭","type":"concept","section":"6.3","derivation":"D5","sandbox":"S3"},
  {"id":"c.opthorn","label":"最佳喇叭（η≈0.51）","type":"method","section":"6.3","derivation":"D5"},
  {"id":"c.parabola","label":"抛物面几何与等光程","type":"theorem","section":"6.4","derivation":"D6","sandbox":"S4"},
  {"id":"c.fd","label":"焦径比与边缘张角","type":"concept","section":"6.4","derivation":"D6"},
  {"id":"c.spill","label":"溢漏效率","type":"concept","section":"6.4","derivation":"D7","sandbox":"S4"},
  {"id":"c.illum","label":"照射效率与 −11 dB 法则","type":"concept","section":"6.4","derivation":"D7"},
  {"id":"c.ruze","label":"表面公差（Ruze）","type":"theorem","section":"6.4","derivation":"D8","sandbox":"S5"},
  {"id":"c.blockage","label":"口径遮挡","type":"engineering","section":"6.4/6.5","derivation":"D8","sandbox":"S5"},
  {"id":"c.cassegrain","label":"卡塞格伦与等效抛物面","type":"concept","section":"6.5","derivation":"D8","sandbox":"S6"},
  {"id":"c.offset","label":"偏置馈电","type":"engineering","section":"6.5","sandbox":"S6"},
  {"id":"c.slotwg","label":"波导缝隙阵","type":"engineering","section":"6.5","sandbox":"S7"},

  {"id":"fwd.ch07.patch","label":"贴片的双缝/口径辐射模型","type":"application","ref":"ch07.c.twoslot"},
  {"id":"fwd.ch08.nf","label":"近场扫描与平面波谱","type":"application","ref":"ch08.c.nfff"},
  {"id":"fwd.ch08.sgh","label":"标准增益喇叭与增益比较法","type":"application","ref":"ch08.c.gainmeas"},
  {"id":"fwd.ch09.fresnel","label":"菲涅耳区与刀刃绕射","type":"application","ref":"ch09.c.knifeedge"},
  {"id":"fwd.ch10.sat","label":"卫星地面站 G/T","type":"application","ref":"ch10.c.satlink"},
  {"id":"fwd.ch12.ris","label":"RIS 的口径视角","type":"application","ref":"ch12.c.ris"}
]
```

### 6.2 边（`kg_edges.json`）

```json
[
  {"from":"c.huygens","to":"c.equivalence","type":"derives"},
  {"from":"ext.ch02.dual","to":"c.equivalence","type":"prereq"},
  {"from":"c.equivalence","to":"c.apfield","type":"derives"},
  {"from":"ext.ch02.ff","to":"c.apfield","type":"prereq"},
  {"from":"c.apfield","to":"c.ftpair","type":"derives"},
  {"from":"ext.ch05.af","to":"c.ftpair","type":"analogy","note":"求和 → 积分"},
  {"from":"ext.fourier","to":"c.ftprops","type":"prereq"},
  {"from":"c.ftpair","to":"c.ftprops","type":"derives"},
  {"from":"c.ftpair","to":"c.rectap","type":"derives"},
  {"from":"c.ftpair","to":"c.circap","type":"derives"},
  {"from":"ext.ch05.taper","to":"c.taperap","type":"analogy"},
  {"from":"c.ftprops","to":"c.taperap","type":"derives","note":"加窗"},
  {"from":"c.taperap","to":"c.apeff","type":"tradeoff","note":"SLL ↔ η_t"},
  {"from":"ext.ch03.ae","to":"c.apeff","type":"prereq"},
  {"from":"ext.ch05.scan","to":"c.ftprops","type":"analogy","note":"平移性质"},
  {"from":"c.ftprops","to":"c.quadphase","type":"derives"},
  {"from":"c.quadphase","to":"c.horn","type":"explains"},
  {"from":"c.rectap","to":"c.horn","type":"prereq"},
  {"from":"c.horn","to":"c.opthorn","type":"derives"},
  {"from":"c.quadphase","to":"c.opthorn","type":"tradeoff","note":"口径面积 ↔ 相位误差"},
  {"from":"c.parabola","to":"c.fd","type":"derives"},
  {"from":"c.fd","to":"c.spill","type":"derives"},
  {"from":"c.fd","to":"c.illum","type":"derives"},
  {"from":"c.spill","to":"c.illum","type":"tradeoff","note":"溢漏 ↔ 照射均匀"},
  {"from":"c.taperap","to":"c.illum","type":"explains"},
  {"from":"c.illum","to":"c.apeff","type":"derives"},
  {"from":"c.spill","to":"c.apeff","type":"derives"},
  {"from":"c.quadphase","to":"c.ruze","type":"analogy","note":"随机相位 vs 确定相位"},
  {"from":"c.ruze","to":"c.apeff","type":"derives"},
  {"from":"c.ftprops","to":"c.blockage","type":"derives","note":"线性：减去一块"},
  {"from":"c.blockage","to":"c.apeff","type":"derives"},
  {"from":"c.parabola","to":"c.cassegrain","type":"derives"},
  {"from":"c.blockage","to":"c.offset","type":"explains"},
  {"from":"ext.ch05.af","to":"c.slotwg","type":"prereq"},
  {"from":"c.rectap","to":"fwd.ch07.patch","type":"forward"},
  {"from":"c.ftpair","to":"fwd.ch08.nf","type":"forward"},
  {"from":"c.opthorn","to":"fwd.ch08.sgh","type":"forward"},
  {"from":"c.huygens","to":"fwd.ch09.fresnel","type":"forward"},
  {"from":"c.cassegrain","to":"fwd.ch10.sat","type":"forward"},
  {"from":"c.apeff","to":"fwd.ch12.ris","type":"forward"}
]
```

布局分带：等效主线左、傅里叶主线中、效率主线右。

---

## 7. 动态公式推导剧场

组件规格、DSL 与行为见样章 §7.1–7.4。**以下 D1–D8 即正式内容，必须按原样录入。**

### 7.1 D1　等效原理：把天线换成口径上的面流（§6.1，联动 S1）

```yaml
id: D1
title: 忘掉口径背后的一切
section: "6.1"
sandbox: S1
learning_objectives: [LO1]
steps:
  - id: s1
    depth: core
    tex: |
      \text{闭合面}\ S\ \text{包住全部真实源}
    narration: 用一个假想的闭合面把天线包起来。面外的场是我们想要的；面内有什么，我们其实不关心。
    sandbox_state: {view: instantaneous, sources: 64, taper: uniform}
  - id: s2
    depth: core
    tex: |
      \boxed{\T{J}{\mathbf J_s}=\hat{\mathbf n}\times\mathbf H,\qquad \T{M}{\mathbf M_s}=-\hat{\mathbf n}\times\mathbf E}\qquad(\text{在}\ S\ \text{上})
    narration: 等效原理：拿掉真实的源，在面上铺一层面电流和面磁流，其大小由原来的切向磁场和切向电场决定。面外的场分毫不差，面内的场变成零。
    highlight: [J_s, M_s]
    why: 唯一性定理：区域内的场由边界上的切向 E（或切向 H）唯一确定。面流正好补足面两侧切向场的跳变。
  - id: s3
    depth: core
    tex: |
      \text{面内为零场}\ \Longrightarrow\ \text{可在面内任意填充介质或导体而不影响面外}
    narration: 既然面内是零场，往里面塞什么都行。这给了我们简化问题的自由。
  - id: s4
    depth: core
    tex: |
      \text{面内填理想导体 + 镜像}\ \Longrightarrow\ \mathbf J_s\ \text{被短路},\qquad \boxed{\mathbf M_s=-2\,\hat{\mathbf n}\times\mathbf E_a}\ \ (\text{仅口径上})
    narration: 对开在无限大导电平板上的口径：把面内填成导体，面电流不辐射；面磁流加上它的像，等于两倍。于是只需知道口径上的切向电场。
    highlight: [M_s, E_a]
    checkpoint:
      type: mcq
      prompt: 要计算导电屏上一个口径的辐射，最少需要知道什么？
      options: ["A. 屏后馈电结构的全部电流", "B. 口径上的切向电场", "C. 口径上的全部六个场分量"]
      answer: B
      feedback: {A: 这正是等效原理让我们"忘记"的东西。, C: 导电屏情形下切向电场就够了；自由空间口径则需要切向 E 与切向 H。}
  - id: s5
    depth: detail
    tex: |
      \mathbf E_a=\hat{\mathbf y}E_a,\ \hat{\mathbf n}=\hat{\mathbf z}:\qquad \mathbf M_s=2E_a\,\hat{\mathbf x}
    narration: 例：口径场沿 y 方向。等效磁流沿 x——就像口径上铺满了第 2 章的小磁振子。
  - id: s6
    depth: core
    tex: |
      E(\theta,\varphi)\ \propto\ \frac{jk\,e^{-jkr}}{2\pi r}\iint_{\text{口径}}E_a(x',y')\,e^{\,jk(x'u+y'v)}\,dx'\,dy'
    narration: 把这一层磁流元的远场加起来（第 2 章配方的对偶版本）：一个球面波，乘上口径场的一个积分。
    approx:
      - {id: A1, drop: "口径场的真实分布（边缘绕射、屏上的感应电流）", condition: "口径场取入射场或导波模式场（物理光学近似）；口径 ≳ 几个波长", meter: S2}
      - {ref: "ch02.A4"}
```

### 7.2 D2　方向图是口径场的傅里叶变换（§6.2，联动 S2）

```yaml
id: D2
title: 求和变成积分
section: "6.2"
sandbox: S2
learning_objectives: [LO2]
steps:
  - id: s1
    depth: core
    tex: |
      \text{第 5 章：}\ \mathrm{AF}(u)=\sum_{n}w_n\,e^{\,jkx_nu}
    narration: 回忆阵因子：每个阵元的激励，乘上它的位置带来的相位，加起来。
    sandbox_state: {mode: array_recall, N: 16}
  - id: s2
    depth: core
    tex: |
      w_n\to E_a(x')\,dx',\qquad\sum_n\to\int:\qquad
      \boxed{f(u,v)=\iint E_a(x',y')\,e^{\,jk(x'u+y'v)}\,dx'\,dy'}
    narration: 阵元密到连成一片时，激励变成口径场，求和变成积分。
    highlight: [f_uv, E_a]
    sandbox_state: {mode: aperture, shape: rect, a: 8, b: 8}
  - id: s3
    depth: core
    tex: |
      f(u,v)=\mathcal F\{E_a\}\Big|_{k_x=ku,\ k_y=kv}
    narration: 这正是二维傅里叶变换：空间坐标 (x′, y′) 变到"空间频率"(ku, kv)。方向图就是口径场的频谱。
  - id: s4
    depth: core
    tex: |
      u^{2}+v^{2}\le1\ \ \text{（可见区）}
    narration: 频谱是定义在整个 (u, v) 平面上的，但真实方向只占单位圆内那一块。圆外的频谱分量对应贴着口面衰减的消逝波——只储能，不辐射。
    sandbox_focus: visible_circle
  - id: s5
    depth: core
    tex: |
      \begin{array}{l|l}
      \text{口径加宽}\ \alpha\ \text{倍} & \text{方向图压窄}\ \alpha\ \text{倍}\\
      \text{乘窗函数（锥削）} & \text{主瓣展宽、副瓣降低}\\
      \text{乘}\ e^{-jkx'u_0} & \text{方向图平移到}\ u_0\\
      \text{乘}\ e^{-jk x'^{2}/2R} & \text{散焦：零点填平、峰值下降}\\
      \text{挖去一块} & \text{减去那一块的（很宽的）方向图}
      \end{array}
    narration: 傅里叶变换的每一条性质，都是一条天线设计规则。右边沙盒里可以逐条验证。
    sandbox_state_sequence:
      - {preset: widen, hold_ms: 1800}
      - {preset: taper, hold_ms: 1800}
      - {preset: tilt, hold_ms: 1800}
      - {preset: defocus, hold_ms: 1800}
      - {preset: block, hold_ms: 1800}
  - id: s6
    depth: core
    tex: |
      D=\frac{4\pi}{\lambda^{2}}\cdot\frac{\Big|\iint E_a\,dS\Big|^{2}}{\iint|E_a|^{2}\,dS}
    narration: 口径法线方向的方向性系数：分子是口径场"同相相加"的结果，分母正比于总辐射功率。
    why: 对电大口径，辐射功率等于穿过口径的功率 ∬|E_a|²dS/(2η)；峰值辐射强度由 f(0,0) 给出。
    approx: {id: A2, drop: "倾斜因子与可见区外的无功分量", condition: "口径 ≫ λ，主瓣沿法线附近", meter: S2}
  - id: s7
    depth: core
    tex: |
      \boxed{D=\eta_t\,\frac{4\pi A}{\lambda^{2}}},\qquad
      \eta_t=\frac{\Big|\iint E_a\,dS\Big|^{2}}{A\iint|E_a|^{2}\,dS}\le1
    narration: 均匀同相照射时取等号——4πA/λ² 是给定面积的口径所能达到的最大方向性。任何锥削或相位误差都只会让它变小。
    highlight: [eta_t, A_p]
    checkpoint:
      type: mcq
      prompt: 口径面积不变、频率加倍，最大方向性系数变化多少？
      options: ["A. +3 dB", "B. +6 dB", "C. 不变"]
      answer: B
      feedback: {A: 方向性与 λ² 成反比。, C: 以波长计的面积变成了 4 倍。}
```

### 7.3 D3　均匀矩形口径（§6.2，联动 S2）

```yaml
id: D3
title: 最简单的口径
section: "6.2"
sandbox: S2
learning_objectives: [LO3]
steps:
  - id: s1
    depth: core
    tex: |
      E_a=E_0,\quad |x'|\le\tfrac a2,\ |y'|\le\tfrac b2
    narration: 一块 a×b 的矩形口径，场处处相同。
    sandbox_state: {preset: rect_uniform, a: 10, b: 5}
  - id: s2
    depth: core
    tex: |
      f(u,v)=E_0\,ab\;\frac{\sin X}{X}\cdot\frac{\sin Y}{Y},\qquad X=\frac{ka}{2}u,\quad Y=\frac{kb}{2}v
    narration: 积分可分离，每个方向都是一个 sinc 函数——矩形窗的傅里叶变换。
    why: ∫_{−a/2}^{a/2} e^{jkx′u}dx′ = a·sin(kau/2)/(kau/2)。
  - id: s3
    depth: core
    tex: |
      \text{第一零点：}\ u=\frac{\lambda}{a}\qquad
      \mathrm{HPBW}=0.886\,\frac{\lambda}{a}\ \mathrm{rad}=50.8^\circ\frac{\lambda}{a}\qquad
      \mathrm{SLL}=-13.26\ \mathrm{dB}
    narration: 这三个数和第 5 章 N 很大的均匀线阵一模一样。
    checkpoint:
      type: numeric
      prompt: 宽 20 个波长的均匀口径，主切面半功率波束宽度约多少度？
      answer: 2.54
      tolerance: 0.05
      feedback: {correct: 50.8°/20 = 2.54°。}
  - id: s4
    depth: core
    tex: |
      D=\frac{4\pi ab}{\lambda^{2}}
    narration: 方向性系数达到上限 4πA/λ²。10λ×5λ 时为 628（28.0 dBi）。
  - id: s5
    depth: core
    tex: |
      \text{TE}_{10}\ \text{口径：}\ E_a=E_0\cos\frac{\pi x'}{a}\ \Longrightarrow\ 
      \mathrm{HPBW}_H=68.1^\circ\frac{\lambda}{a},\quad \mathrm{SLL}_H=-23.0\ \mathrm{dB},\quad \eta_t=\frac{8}{\pi^{2}}=0.811
    narration: 矩形波导开口处的场沿宽边按余弦分布：H 面副瓣低了近 10 dB，主瓣宽了三分之一，效率损失 0.9 dB。
    sandbox_state: {preset: te10}
```

### 7.4 D4　圆口径、锥削与口径效率（§6.2，联动 S2）

```yaml
id: D4
title: 艾里图样与"谈判"
section: "6.2"
sandbox: S2
learning_objectives: [LO3, LO4]
steps:
  - id: s1
    depth: core
    tex: |
      f(\theta)=2\pi\int_{0}^{a_r}E_a(r')\,J_0(kr'\sin\theta)\,r'\,dr'
    narration: 圆对称口径：对方位角积分给出零阶贝塞尔函数，二维变换化为一维的汉克尔变换。
    sandbox_state: {preset: circ_uniform, Da: 10}
  - id: s2
    depth: core
    tex: |
      E_a=E_0:\qquad f(\theta)=E_0\,\pi a_r^{2}\cdot\frac{2J_1(x)}{x},\qquad x=\frac{\pi D_a}{\lambda}\sin\theta
    narration: 均匀圆口径：方向图是 2J₁(x)/x——光学里的艾里图样。
  - id: s3
    depth: core
    tex: |
      \text{第一零点：}\ \sin\theta=1.22\frac{\lambda}{D_a}\qquad
      \mathrm{HPBW}=1.029\frac{\lambda}{D_a}\ \mathrm{rad}=59.0^\circ\frac{\lambda}{D_a}\qquad
      \mathrm{SLL}=-17.57\ \mathrm{dB}
    narration: 和矩形口径相比，圆口径的"角"被削掉了——相当于一种天然的锥削，所以副瓣低 4 dB。1.22λ/D 就是望远镜分辨率的瑞利判据。
  - id: s4
    depth: core
    tex: |
      E_a=(1-\rho^{2})^{n}:\qquad f\ \propto\ \frac{J_{n+1}(x)}{x^{n+1}},\qquad \eta_t=\frac{2n+1}{(n+1)^{2}}
    narration: 让口径场向边缘按抛物线规律降到零：n 越大，锥削越重。
    sandbox_state_sequence:
      - {preset: circ_taper, n: 0, hold_ms: 1500}
      - {preset: circ_taper, n: 1, hold_ms: 1500}
      - {preset: circ_taper, n: 2, hold_ms: 1500}
  - id: s5
    depth: core
    tex: |
      \begin{array}{c|ccc|c}
      \text{口径分布} & \mathrm{HPBW}\,/(\lambda/D_a) & \mathrm{SLL}/\mathrm{dB} & \eta_t & \text{第一零点}\ \sin\theta/(\lambda/D_a)\\\hline
      \text{均匀} & 59.0^\circ & -17.57 & 1.000 & 1.220\\
      (1-\rho^{2}) & 72.8^\circ & -24.64 & 0.750 & 1.635\\
      (1-\rho^{2})^{2} & 84.4^\circ & -30.61 & 0.556 & 2.031\\
      -11\ \mathrm{dB}\ \text{基座}+(1-\rho^{2}) & 65.7^\circ & -22.62 & 0.905 & 1.440
      \end{array}
    narration: 又是那场谈判：副瓣、主瓣宽度、效率，三者不可兼得。最后一行是工程上最常用的折中——边缘留 −11 dB 的"基座"。
    checkpoint:
      type: mcq
      prompt: 工程速算式"HPBW ≈ 70°·λ/D"对应上表中哪一种照射？
      options: ["A. 均匀照射", "B. 带基座的锥削照射（并留有余量）", "C. (1−ρ²)² 重锥削"]
      answer: B
      feedback: {A: 均匀照射是 59°。, C: 那是 84°。70° 介于实际反射面常见的 65°–73° 之间。}
```

### 7.5 D5　喇叭：二次相位误差与最佳口径（§6.3，联动 S3）

```yaml
id: D5
title: 张得太急的代价
section: "6.3"
sandbox: S3
learning_objectives: [LO5]
steps:
  - id: s1
    depth: core
    tex: |
      \delta(x')=\sqrt{R^{2}+x'^{2}}-R\approx\frac{x'^{2}}{2R}
    narration: 喇叭里的波从喉部呈扇形扩散，到达口面时波前是弯的：口面边缘比中心多走了一段路。
    highlight: [quad]
    sandbox_state: {view: section_H, show_wavefront: true}
    approx: {id: A3, drop: "δ 的四次及更高项；口径场幅度仍取波导模式分布", condition: "张角不太大（半张角 ≲ 25°）", meter: S3}
  - id: s2
    depth: core
    tex: |
      E_a(x')\ \to\ E_a(x')\,e^{-jk\,x'^{2}/2R}
    narration: 多走的路变成滞后的相位——一个二次相位因子乘在口径场上。
    sandbox_focus: crescent_gap
  - id: s3
    depth: core
    tex: |
      \T{t}{t}=\frac{a_1^{2}}{8\lambda\rho_h}\ (\text{H 面}),\qquad
      \T{s}{s}=\frac{b_1^{2}}{8\lambda\rho_e}\ (\text{E 面})
    narration: 用"口面边缘比中心落后多少个波长"来度量：H 面记作 t，E 面记作 s。
    highlight: [s_ph, t_ph]
  - id: s4
    depth: core
    tex: |
      \begin{array}{c|cccc}
      s\ \text{或}\ t & 1/8 & 1/4 & 3/8 & 1/2\\\hline
      \text{均匀（E 面）损失/dB} & 0.24 & 0.97 & 2.22 & 4.04\\
      \text{余弦（H 面）损失/dB} & 0.11 & 0.45 & 1.01 & 1.75
      \end{array}
    narration: 相位误差让各部分口径不再同相相加，增益下降。余弦锥削的 H 面更"耐受"——边缘本来就弱。
    sandbox_state: {sandbox: S2, preset: defocus_scan}
  - id: s5
    depth: core
    tex: |
      \text{长度固定：}\quad a_1\uparrow\ \Rightarrow\ \underbrace{\text{面积增益}\uparrow}_{\propto a_1}\ \ \text{但}\ \ \underbrace{\text{相位损失}\uparrow}_{t\propto a_1^{2}}
    narration: 喇叭长度一定时，口开得越大：面积带来的增益线性增长，相位误差却按平方增长。两者相乘，必有一个最佳点。
    sandbox_state: {view: gain_vs_aperture, p: 0.1565}
  - id: s6
    depth: core
    tex: |
      \boxed{a_1=\sqrt{3\lambda\rho_h}\ \ (t=\tfrac38),\qquad b_1=\sqrt{2\lambda\rho_e}\ \ (s=\tfrac14)}
    narration: 最佳喇叭：H 面边缘落后八分之三波长，E 面落后四分之一波长。
    checkpoint:
      type: mcq
      prompt: 为什么 H 面允许的相位误差（3/8）比 E 面（1/4）大？
      options: ["A. H 面口径更宽", "B. H 面口径场是余弦锥削，边缘贡献小，对相位误差更不敏感", "C. 纯属经验规定"]
      answer: B
      feedback: {A: 与绝对宽度无关。, C: 由对增益求极值得到，根源在锥削。}
  - id: s7
    depth: core
    tex: |
      G\approx\underbrace{0.81}_{\text{余弦锥削}}\times\underbrace{0.80}_{\text{E 面相位}}\times\underbrace{0.79}_{\text{H 面相位}}\times\frac{4\pi a_1b_1}{\lambda^{2}}
      =\boxed{0.51\,\frac{4\pi a_1b_1}{\lambda^{2}}}
    narration: 把三笔损失乘起来：最佳角锥喇叭的口径效率约 51%。
    highlight: [eta_ap]
  - id: s8
    depth: detail
    tex: |
      10\ \mathrm{GHz},\ \text{WR-90},\ G=20\ \mathrm{dBi}:\quad a_1=134.2,\ b_1=104.2,\ \rho_e=181.0,\ \rho_h=200.2,\ p=156.5\ (\mathrm{mm})
    narration: 一个完整算例。按菲涅耳积分精确计算的增益是 19.81 dBi，口径效率 0.49。
    why: 设计方程（Balanis 13-56）联立"两面轴长相等"与"最佳口径"条件，对 χ=ρ_e/λ 求根；精确增益 D=πλ²D_E D_H/(32ab)。
```

### 7.6 D6　抛物面的几何（§6.4，联动 S4）

```yaml
id: D6
title: 一面把球面波拍平的镜子
section: "6.4"
sandbox: S4
learning_objectives: [LO6]
steps:
  - id: s1
    depth: core
    tex: |
      \text{抛物线：到焦点的距离}=\text{到准线的距离}
    narration: 抛物线的定义。把准线换成与它平行的口面，这句话就变成了天线工程师最喜欢的性质。
    sandbox_state: {FD: 0.4, show_rays: 3, show_path_lengths: true}
  - id: s2
    depth: core
    tex: |
      \overline{FP}+\overline{PA}=2F\qquad(\text{对抛物面上任意点}\ P)
    narration: 从焦点出发，经抛物面上任何一点反射，到达过焦点的口面——路程全都相等。球面波变成了平面波。
    highlight: [F]
    sandbox_focus: path_length_readouts
  - id: s3
    depth: core
    tex: |
      \rho'=\frac{2F}{1+\cos\theta'}=F\sec^{2}\frac{\theta'}{2}
    narration: 以焦点为极点：θ′ 方向上焦点到反射面的距离。
  - id: s4
    depth: core
    tex: |
      \boxed{\tan\frac{\theta_0}{2}=\frac{D_a}{4F}}\qquad
      \begin{array}{c|ccccc}
      F/D_a & 0.25 & 0.3 & 0.4 & 0.5 & 0.6\\\hline
      \theta_0 & 90^\circ & 79.6^\circ & 64.0^\circ & 53.1^\circ & 45.2^\circ
      \end{array}
    narration: 焦径比决定了馈源"看到"反射面边缘的张角。锅越深，张角越大。
    highlight: [FD, theta0]
    checkpoint:
      type: numeric
      prompt: F/D = 0.25 的抛物面，焦点在哪里？（边缘半张角是多少度？）
      answer: 90
      tolerance: 0.5
      feedback: {correct: 90°——焦点正好落在口面上。}
  - id: s5
    depth: core
    tex: |
      \frac{E(\theta')}{E(0)}\Big|_{\text{路径}}=\frac{F}{\rho'}=\cos^{2}\frac{\theta'}{2}
      \qquad\Rightarrow\qquad \text{边缘：}\ 40\log_{10}\cos\frac{\theta_0}{2}\ \mathrm{dB}
    narration: 馈源发出的是球面波，走到边缘的路更长，场更弱——即使馈源各向均匀，口面边缘也天然比中心暗。F/D=0.4 时这一项是 −2.86 dB。
  - id: s6
    depth: core
    tex: |
      E_a(r')\ \propto\ \sqrt{G_f(\theta')}\;\cos^{2}\frac{\theta'}{2},\qquad r'=2F\tan\frac{\theta'}{2}
    narration: 口面上的照射分布 = 馈源方向图 × 空间衰减。有了它，就回到了 6.2：对它做傅里叶变换，得到方向图。
    sandbox_focus: illumination_curve
```

### 7.7 D7　照射与溢漏的博弈（§6.4，联动 S4）

```yaml
id: D7
title: 一个馈源，两种浪费
section: "6.4"
sandbox: S4
learning_objectives: [LO6]
steps:
  - id: s1
    depth: core
    tex: |
      \T{es}{\eta_s}=\frac{\displaystyle\int_0^{\theta_0}G_f\sin\theta'\,d\theta'}{\displaystyle\int_0^{\pi}G_f\sin\theta'\,d\theta'}
    narration: 第一种浪费：馈源的一部分功率根本没照到反射面上，从边缘漏走——溢漏。
    highlight: [eta_s]
    sandbox_focus: spill_rays
  - id: s2
    depth: core
    tex: |
      G_f=2(n+1)\cos^{n}\theta'\ \ (\theta'\le90^\circ)\ \Longrightarrow\ \eta_s=1-\cos^{n+1}\theta_0
    narration: 用 cosⁿ 模型描述馈源：n 越大，馈源波束越窄，漏得越少。
    highlight: [n_f]
  - id: s3
    depth: core
    tex: |
      \T{et}{\eta_t}=2\cot^{2}\frac{\theta_0}{2}\cdot\frac{\Big|\displaystyle\int_0^{\theta_0}\sqrt{G_f}\,\tan\frac{\theta'}{2}\,d\theta'\Big|^{2}}{\displaystyle\int_0^{\theta_0}G_f\sin\theta'\,d\theta'}
    narration: 第二种浪费：照到的那部分不均匀——口面边缘太暗，相当于口径没被充分利用。这就是 6.2 的锥削效率，换成了馈源坐标。
    highlight: [eta_t]
  - id: s4
    depth: core
    tex: |
      \eta_s\,\eta_t=\cot^{2}\frac{\theta_0}{2}\,\Big|\int_0^{\theta_0}\sqrt{G_f(\theta')}\,\tan\frac{\theta'}{2}\,d\theta'\Big|^{2}
    narration: 两者相乘。馈源窄 → 不漏但不均匀；馈源宽 → 均匀但漏。此消彼长。
    sandbox_state: {show: efficiency_curve}
  - id: s5
    depth: core
    tex: |
      \begin{array}{c|cccc}
      n & 2 & 4 & 6 & 8\\\hline
      \text{最佳}\ F/D_a & 0.385 & 0.498 & 0.590 & 0.669\\
      (\eta_s\eta_t)_{\max} & 0.829 & 0.820 & 0.817 & 0.816\\
      \text{边缘照射电平/dB} & -10.87 & -10.90 & -10.91 & -10.91
      \end{array}
    narration: 无论馈源宽窄，最佳点的总边缘照射都是约 −11 dB，最大效率都是约 0.82。这是抛物面设计的第一经验法则。
    checkpoint:
      type: mcq
      prompt: 一面 F/D=0.6 的浅锅，应该配什么样的馈源？
      options: ["A. 波束很宽的馈源（n≈2）", "B. 波束较窄的馈源（n≈6）", "C. 与 F/D 无关"]
      answer: B
      feedback: {A: 浅锅边缘张角只有 45°，宽波束馈源会大量溢漏（n=2、F/D=0.7 时 η_s 只有 0.54）。}
  - id: s6
    depth: core
    tex: |
      \eta_{ap}=\eta_s\cdot\eta_t\cdot\eta_{ph}\cdot\eta_b\cdot\eta_{\text{表面}}\cdot\eta_{\text{欧姆}}\ \approx\ 0.55\text{–}0.70
    narration: 理想的 0.82 之外，还要扣掉相位误差、遮挡、表面公差和损耗。实际反射面天线的口面效率落在 0.55 到 0.70。
    highlight: [eta_ap]
```

### 7.8 D8　表面公差、遮挡与双反射面（§6.4–6.5，联动 S5、S6）

```yaml
id: D8
title: 效率链的后三环
section: "6.4/6.5"
sandbox: S5
learning_objectives: [LO7]
steps:
  - id: s1
    depth: core
    tex: |
      \text{表面偏差}\ \varepsilon\ \Rightarrow\ \text{口径相位误差}\ \approx\frac{4\pi\varepsilon}{\lambda}\quad(\text{往返两次})
    narration: 反射面某处鼓起 ε，射线来回少走了 2ε，口径上的相位就错了 4πε/λ。
    highlight: [eps]
    sandbox_state: {eps_mm: 0.5, f_ghz: 30, D_m: 3}
  - id: s2
    depth: core
    tex: |
      \boxed{\frac{G}{G_0}=e^{-(4\pi\varepsilon/\lambda)^{2}}}\qquad
      \text{损失}=685.8\Big(\frac{\varepsilon}{\lambda}\Big)^{2}\ \mathrm{dB}
    narration: Ruze 公式：误差随机、彼此不相关时，轴向增益按均方相位误差的指数衰减；丢掉的功率散进了副瓣。
    why: 相位误差 δ 为零均值高斯时 ⟨e^{jδ}⟩=e^{−σ²/2}，功率为 e^{−σ²}，σ=4πε/λ。
    approx: {id: A4, drop: "误差的空间相关性、大误差下的非高斯效应", condition: "ε ≲ λ/10；相关长度 ≪ 口径", meter: S5}
  - id: s3
    depth: core
    tex: |
      \begin{array}{c|cccc}
      \varepsilon & \lambda/16 & \lambda/20 & \lambda/32 & \lambda/50\\\hline
      \text{损失/dB} & 2.68 & 1.71 & 0.67 & 0.27
      \end{array}
      \qquad G\ \text{在}\ \lambda=4\pi\varepsilon\ \text{处最大}
    narration: 频率升高，G₀ 按 f² 涨，Ruze 损失按 e^{f²} 涨——增益有一个顶。表面精度决定了一面锅能用到多高的频率。
    checkpoint:
      type: numeric
      prompt: 表面均方根误差 0.5 mm 的反射面，增益在多少 GHz 达到最大？
      answer: 47.7
      tolerance: 0.5
      feedback: {correct: "λ=4π×0.5 mm=6.28 mm，f=47.7 GHz。此时已比理想增益低 4.34 dB。"}
  - id: s4
    depth: core
    tex: |
      \eta_b\approx\Big[1-\Big(\frac{d}{D_a}\Big)^{2}\Big]^{2}
    narration: 馈源或副反射面挡住口径中心。按 6.2 的"线性"性质：总方向图 = 完整口径的方向图 − 被挡部分的方向图。后者又宽又弱，主要后果是抬高副瓣。
    why: 均匀照射近似；d/D=0.1 时 η_b=0.980（−0.09 dB），但第一副瓣可抬高约 1 dB。
    sandbox_state: {blockage_ratio: 0.1}
  - id: s5
    depth: core
    tex: |
      \text{卡塞格伦：}\quad M=\frac{e+1}{e-1},\qquad F_e=M\,F
    narration: 在焦点前放一面双曲副镜，把焦点"折"回主镜顶点后方。从馈源看，它等效于一面焦距放大 M 倍的抛物面——可以用窄波束馈源照一面深锅。
    highlight: [M_c]
    sandbox_state: {sandbox: S6, type: cassegrain, e: 2.0}
  - id: s6
    depth: core
    tex: |
      \text{偏置馈电：}\ \eta_b=1
    narration: 只用抛物面偏离轴线的一块，馈源仍在焦点但移出了波束——遮挡消失，代价是结构不对称带来的交叉极化。
    sandbox_state: {sandbox: S6, type: offset}
```

### 7.9 近似账本（全章汇总，P0）

| ID | 出处 | 丢掉了什么 | 成立条件 | 误差可视化 |
|---|---|---|---|---|
| A1 | D1-s6 | 口径场的真实分布（边缘绕射、屏上电流） | 物理光学近似；口径 ≳ 几个 $\lambda$ | S2：口径尺寸 $<2\lambda$ 时琥珀色提示"口径场模型不可靠" |
| A2 | D2-s6 | 倾斜因子 $\tfrac12(1+\cos\theta)$、可见区外无功分量 | 电大口径、主瓣近法线 | S2："倾斜因子"开关，叠加对比 |
| A3 | D5-s1 | $\delta$ 的高阶项；口径幅度取波导模式分布 | 半张角 ≲ 25° | S3：二次近似 vs 精确 $\sqrt{R^2+x'^2}-R$ 的相位曲线叠加 |
| A4 | D8-s2 | 表面误差的相关性与非高斯性 | $\varepsilon\lesssim\lambda/10$ | S5：Ruze 公式 vs 随机相位屏 20 次实现的统计带 |
| A5 | D8-s4 | 遮挡区的非均匀照射、支杆绕射 | $d/D_a\lesssim0.2$ | S5：公式值 vs S2 内核数值（挖去圆盘） |
| A6 | D7-s2 | 馈源的真实方向图（后瓣、相位中心、交叉极化） | $\cos^n$ 模型 | S4：模型徽标 |

---

## 8. 交互沙盒规格

通用规格见样章 §8.0。指标一律调用 `metrics/pattern`；$u$-$v$ 视图复用样章 `<UVMap>`。

### S0　英雄画面：从阵列到口径（P0，§6.0）

**参数**：口径长 $L=8\lambda$（固定）；$N\in\{4,8,16,32,64,128,256\}$（滚动驱动，读者可接管为 2–512 的滑块）。

**视觉**：上方为阵元条（小方块，间距 $d=L/N$；$N\ge64$ 时方块融合为连续带）；下方为直角坐标方向图（横轴 $u\in[-1,1]$，dB，下限 −40）；栅瓣用 `--c-grating` 标注并在退出可见区时渐隐。

**计算**：`array/pattern`（第 5 章内核）；连续极限曲线 $\mathrm{sinc}(Lu/\lambda)$ 以 `--c-approx` 虚线叠加。

**验收**：G-01。

---

### S1　惠更斯子波合成器（P0，§6.1）

**布局**：宽幅 1120×520 二维场图（$x\in[-12\lambda,12\lambda]$，$z\in[0,40\lambda]$，$z$ 轴可切对数以同时看到近区与 $2D_a^2/\lambda$）；右侧控件。

**参数**：

| 参数 | 范围 | 默认 |
|---|---|---|
| 口径宽 $D_a/\lambda$ | 1–12 | 6 |
| 子波源数 | 1 / 8 / 16 / 32 / 64 / 128 | 64 |
| 幅度分布 | 均匀 / 余弦 / 余弦平方 | 均匀 |
| 线性相位（偏转角 $\theta_s$） | −40°–40° | 0° |
| 二次相位 $s$（波长数） | −0.5–0.5（负值为聚焦） | 0 |
| 视图 | 瞬时场 / 时间平均强度（dB） | 瞬时场 |
| 标尺 | 显示 $2D_a^2/\lambda$ 与 $\lambda/D_a$ 发散角 | 开 |

**计算**（WebGL2 片元着色器，二维柱面子波）：$E(x,z,t)=\mathrm{Re}\big\{\sum_nw_n\,e^{-jkR_n}/\sqrt{R_n}\;e^{j\omega t}\big\}$，$R_n$ 下限钳位 $0.05\lambda$；图角注明"二维（柱面波）模型，幅度按 $1/\sqrt R$；显示采用幅度压缩映射"。子波源数 < 口径宽度/（$\lambda/2$）时出现栅瓣——**不隐藏**，并提示"子波源太稀：这其实是一个阵列"（回扣 6.0）。

**验收**：$D_a=6\lambda$ 均匀同相：远区强度 −3 dB 全宽 $8.5^\circ\pm0.3^\circ$（$50.8^\circ/6$）；$\theta_s=20^\circ$ 时主束方向 $20^\circ\pm0.5^\circ$；$s=-0.25$ 时在轴上出现强度极大（聚焦）。60 fps。

**移动端最小控件集**：幅度分布、偏转角、视图。

---

### S2　口径场 ↔ 远场 FFT 对偶实验室（P0，§6.2，本章标志性交互）

**布局**（宽幅 1280，可全屏）：

```
┌───────────────────────────────┬───────────────────────────────┬──────────────┐
│ 口径画布（512×512 采样）        │ u-v 方向图热图（dB）            │ 指标（三方对账）│
│  层切换：幅度 | 相位 | 并排      │  单位圆 = 可见区                │  HPBW x / y   │
│  工具：形状手柄、锥削滑块、       │  圆外浅灰 = 消逝谱              │  第一零点      │
│        倾斜手柄、弯曲手柄、       ├───────────────────────────────┤  SLL          │
│        画笔（幅度/相位）、橡皮    │ 主切面 ×2（直角坐标，横轴 u/θ） │  D, dBi       │
│  预设条                         │  叠加：解析解（虚线）、均匀参考  │  η_t, η_ph    │
└───────────────────────────────┴───────────────────────────────┴──────────────┘
```

**参数**：

| 分组 | 参数 | 范围 | 默认 |
|---|---|---|---|
| 形状 | 矩形 $a\times b$ / 圆 $D_a$ / 圆环 / 自由绘制 | 尺寸 1–20$\lambda$ | 矩形 $10\times5$ |
| 幅度 | 均匀 / 余弦$^p$（每维）/ $(1-\rho^2)^n$ / 基座 + 抛物线（边缘电平 −30–0 dB）/ 高斯 / 画笔 | — | 均匀 |
| 相位 | 平面 / 线性倾斜（$u_0,v_0\in[-0.9,0.9]$）/ 二次（$s_x,s_y\in[-1,1]$ 波长）/ 随机（rms $\varepsilon/\lambda$ 0–0.1，相关长度 0.2–5$\lambda$，种子）/ 画笔 | — | 平面 |
| 遮挡 | 中心圆盘（$d/D_a$ 0–0.4）/ 十字支杆（宽度）/ 自由涂黑 | — | 无 |
| 显示 | dB 下限 −30/−40/−60；倾斜因子开关；解析解叠加开关；3D 视图（P1） | — | −40；关；开 |

**计算**（`aperture/ft2d.ts`）：口径画布画幅为 $W_\lambda=40\lambda$（可调 20–80），$N_s=512$ 采样（间距 $\Delta=W_\lambda/N_s\lambda$）；零填充到 $N_f=1024$ 做二维 FFT（基 2，Worker 内 Float32 交织复数组）；频域采样间隔 $\Delta u=1/(N_f\Delta/\lambda)$，可见区为 $|u|\le1$ 的那部分（默认设置下可见圆直径约 82 个频点；主切面曲线另用一维 chirp-z/直接积分加密到 2001 点以保证读数精度）。方向性系数：$D=\frac{4\pi}{\lambda^2}\frac{|\sum E_a|^2\Delta^2}{\sum|E_a|^2}$（法线方向）；偏转时用可见区内 $|f|^2$ 的数值积分。$\eta_t$ 用 $|E_a|$ 计算，$\eta_{ph}=|\sum E_a|^2/(\sum|E_a|)^2$。

**预设条**（每个附一句说明）：均匀矩形 / TE$_{10}$ 口径 / 均匀圆 / $(1-\rho^2)$ / −11 dB 基座 / 倾斜 30° / 散焦 $s=0.25$ / 遮挡 $d/D_a=0.2$ / 随机相位 $\lambda/16$ / 阵列回忆（16 个点源）。

**三方对账**：对有解析解的预设，指标卡每行三列：`FFT | 解析 | 偏差`。

**验收**：G-02、G-03、G-04；铁律 §0.1 第 1 条；参数变化 → 热图更新 ≤ 100 ms（拖动中降采样到 256/512，松手后补算）。

**降级**：无 WebGL 时热图用 Canvas 2D `putImageData`。**移动端最小控件集**：预设条、锥削边缘电平、倾斜。

---

### S3　喇叭设计台（P0，§6.3）

**布局**：左三维剖视（可切 E 面/H 面剖面，显示球面波前与"月牙"间隙、口径相位色带）；中 E/H 面方向图；右读数 + 增益曲线。

**参数**：波导（WR-90 / WR-62 / WR-42 / WR-28 / 自定义 $a,b$）；$f$；类型（E 面扇形 / H 面扇形 / 角锥）；$a_1$、$b_1$；轴长 $p$（角锥须满足 $p_e=p_h$，由 $a_1,b_1,p$ 反算 $\rho_e,\rho_h$）；模式："自由调参" / "给定增益求最佳设计" / "固定长度扫口径"（门控 G2）。

**计算**（`aperture/horn.ts`）：
- 几何：$\rho_1=p\,b_1/(b_1-b)$，$\rho_2=p\,a_1/(a_1-a)$（轴向）；$\rho_e=\sqrt{\rho_1^2+(b_1/2)^2}$，$\rho_h=\sqrt{\rho_2^2+(a_1/2)^2}$；$s=b_1^2/(8\lambda\rho_1)$，$t=a_1^2/(8\lambda\rho_2)$。
- 精确方向性（菲涅耳积分 $C,S$）：$D_E=\dfrac{64a\rho_1}{\pi\lambda b_1}\big[C^2(q)+S^2(q)\big]$，$q=\dfrac{b_1}{\sqrt{2\lambda\rho_1}}$；$D_H=\dfrac{4\pi b\rho_2}{a_1\lambda}\big\{[C(u)-C(v)]^2+[S(u)-S(v)]^2\big\}$，$u,v=\dfrac{1}{\sqrt2}\Big(\dfrac{\sqrt{\lambda\rho_2}}{a_1}\pm\dfrac{a_1}{\sqrt{\lambda\rho_2}}\Big)$；$D_P=\dfrac{\pi\lambda^2}{32ab}D_ED_H$。
- 最佳设计求解：对 $\chi=\rho_e/\lambda$ 求根（Brent）
  $$\Big(\sqrt{2\chi}-\frac b\lambda\Big)^2(2\chi-1)=\Big(\frac{G_0}{2\pi}\sqrt{\frac{3}{2\pi}}\frac{1}{\sqrt\chi}-\frac a\lambda\Big)^2\Big(\frac{G_0^2}{6\pi^3}\frac1\chi-1\Big)$$
  然后 $\rho_h=\dfrac{G_0^2}{8\pi^3}\dfrac{\lambda}{\chi}$，$a_1=\sqrt{3\lambda\rho_h}$，$b_1=\sqrt{2\lambda\rho_e}$，$p=(b_1-b)\sqrt{(\rho_e/b_1)^2-\tfrac14}$。
- 方向图：一维口径积分（E 面：均匀 × 二次相位；H 面：余弦 × 二次相位），调用 `aperture/line`。

**读数**：$s$、$t$、精确增益、"0.51 法则"估计、口径效率、E/H 面 HPBW 与 SLL、轴长与总长。

**验收**：G-05、G-06。

---

### S4　抛物面 $F/D$ 权衡台（P0，§6.4，本章标志性交互之二）

**布局**：左 50% 剖面图（抛物线、焦点、馈源方向图瓣、射线扇——截获的实线与溢漏的虚线、口面等相位线）；右上口面照射曲线（归一化 dB，横轴 $r'/a_r$）；右中效率条；右下曲线图（$\eta$–$F/D$，当前 $n$；或 $\eta$–$n$，当前 $F/D$）。

**参数**：

| 参数 | 范围 | 默认 | 语义色 |
|---|---|---|---|
| 焦径比 $F/D_a$ | 0.20–1.20 | 0.40 | geom |
| 馈源指数 $n$ | 0.5–20（或以"馈源 −10 dB 波束全宽"输入并换算） | 2 | amp |
| 口径 $D_a$、频率 | 0.3–100 m；1–100 GHz | 1 m；12 GHz | geom |
| 射线数 | 7 / 15 / 31 | 15 | — |
| 显示 | 等光程读数 / 方向图面板（由照射分布做汉克尔变换） | 开 / 关 | — |

**计算**（`aperture/reflector.ts`）：$\theta_0=2\arctan\frac{1}{4F/D_a}$；$\eta_s=1-\cos^{n+1}\theta_0$；$\eta_s\eta_t$ 按 D7-s4 数值积分（Gauss–Legendre 64 点）；边缘照射电平 $=10\log_{10}\cos^n\theta_0+40\log_{10}\cos\frac{\theta_0}{2}$；口面分布 D6-s6；射线：对馈源角 $\theta'_i$ 求反射点 $P_i$、按反射定律求出射方向（应平行于 $z$，数值偏差 $<10^{-10}$ rad）、路程 $\overline{FP}+\overline{PA}$。增益 $G=\eta_s\eta_t(\pi D_a/\lambda)^2$；HPBW、SLL 由照射分布的汉克尔变换（`aperture/circular`）给出。

**读数**：$\theta_0$、$\eta_s$、$\eta_t$、乘积、边缘照射电平（馈源项 + 空间衰减项）、理想增益、HPBW、SLL。

**验收**：G-07、G-08。

**移动端最小控件集**：$F/D_a$、$n$。

---

### S5　表面公差与遮挡（P0，§6.4）

**布局**：上为效率链条（六环）；左下为增益—频率曲线（对数频率轴；理想 $G_0$ 虚线、含 Ruze 实线、峰值标记）；右下为方向图（理想 vs 含误差/遮挡，S2 内核）。

**参数**：$D_a$；$\eta_0$（理想照射×溢漏，默认 0.65，或"取自 S4"）；$\varepsilon$（0–5 mm）；频率游标；遮挡比 $d/D_a$（0–0.4）；随机实现数（1/20）与种子；相关长度。

**计算**（`aperture/ruze.ts`、`blockage.ts`）：D8-s2、s4；随机相位屏：在 S2 网格上生成高斯相关随机高度场（FFT 滤波法，种子 PRNG），相位 $=4\pi h/\lambda$，20 次实现给出峰值增益的均值与 10–90% 带，对照 Ruze 曲线。

**读数**：Ruze 损失、$\varepsilon/\lambda$、峰值频率 $f_{pk}=c/(4\pi\varepsilon)$、遮挡损失、副瓣变化、总口径效率与最终增益。

**验收**：G-09、G-10。

---

### S6　双反射面射线追迹（P1，§6.5）

**参数**：类型（前馈抛物面 / 卡塞格伦 / 格里高利 / 偏置抛物面）；主面 $F/D_a$；副面离心率 $e$（1.2–5）与直径比 $d_s/D_a$；偏置量；射线数。

**计算**（`aperture/dual.ts`）：副面为以主焦点和馈源点为两焦点的双曲面（卡塞格伦）或椭球面（格里高利）；逐条射线求两次反射点（解析求交 + 法向量反射），输出出射方向与总光程；$M=(e+1)/(e-1)$，$F_e=MF$；遮挡阴影直径取 $\max(d_s,\ \text{馈源在口面上的投影})$。

**验收**：全部射线出射方向与 $z$ 轴夹角 $<10^{-9}$ rad；光程相互差 $<10^{-10}F$；$e$ = 1.5 / 2 / 3 → $M$ = 5 / 3 / 2。

---

### S7　波导缝隙阵（P1，§6.5）

**参数**：波导宽边 $a$（预设 WR-90）；$f$ 与设计频率 $f_0$；缝隙数 $N$（4–40）；幅度分布（均匀 / 泰勒，映射为缝隙偏置量）；端接（驻波阵：间距 $\lambda_{g0}/2$）。

**计算**（`aperture/slotwg.ts`）：$\lambda_g=\lambda/\sqrt{1-(\lambda/2a)^2}$；间距 $d=\lambda_{g0}/2$ 固定；相邻缝隙相位差 $=2\pi d/\lambda_g-\pi$（交错偏置贡献 $\pi$）；方向图调用 `array/pattern`；缝隙归一化电导 $\propto\sin^2(\pi x_s/a)$（$x_s$ 为偏离中心线的距离）。

**验收**：G-11。

---

## 9. 计算内核规范与数值验证

### 9.1 模块（`em-kernel/src/aperture/`）

```
ft2d.ts       forward2D(amp, phase, opts) → {uGrid, vGrid, F}; cutU, cutV（加密）; directivityBroadside; etaT; etaPh
line.ts       pattern1D(w(x), phase(x), L, u[]); 闭式：uniform, cosinePow
circular.ts   hankel(E(ρ), Da, θ[]); 闭式：jincFamily(n); pedestalParabolic(C)
taper.ts      分布库与 η_t 闭式
horn.ts       geometry, phaseErrors, directivityExact, optimumDesign(G0,a,b,λ), patternE/H
reflector.ts  theta0(FD), spill(n,θ0), illumEff(n,θ0), edgeTaper, apertureDistribution, traceRays
ruze.ts       loss(eps,λ), peakFrequency(eps), randomSurface(grid, eps, corrLen, seed)
blockage.ts   etaB(ratio), patternWithBlockage
dual.ts       cassegrain/gregorian/offset 射线追迹，M, Fe            (P1)
slotwg.ts     guideWavelength, slotArray                              (P1)
core/fft.ts   radix-2 复 FFT（一维/二维），fftshift
core/special.ts  fresnelC/S（|误差|<1e-10）, besselJ(n,x)
```

### 9.2 核心公式

见 D1–D8 与各沙盒"计算"条。补充：
- 一维闭式：均匀 $\mathrm{sinc}(X/\pi)$；余弦 $\dfrac{\cos X}{1-(2X/\pi)^2}$（$X=\frac{\pi a}{\lambda}u$）。
- 带基座抛物线圆口径 $E_a=C+(1-C)(1-\rho^2)$：$f\propto C\dfrac{J_1(x)}{x}+(1-C)\dfrac{2J_2(x)}{x^2}$；$\eta_t=\dfrac{[C+(1-C)/2]^2}{C^2+C(1-C)+(1-C)^2/3}$。
- 抛物面增益速算：$G=\eta_{ap}(\pi D_a/\lambda)^2$；HPBW $\approx70^\circ\lambda/D_a$（标注为经验式）。

### 9.3 性质测试（必须实现）

1. **P1 帕塞瓦尔**：二维 FFT 前后能量一致（$<10^{-6}$）。
2. **P2 FFT=解析**：均匀矩形、TE$_{10}$、$(1-\rho^2)^n$（$n=0,1,2$）、带基座锥削的主切面，FFT 加密曲线与闭式逐点差 $<10^{-3}$（线性幅度）。
3. **P3 平移定理**：线性相位 $u_0$ 使峰值移到 $u_0$（±半个频点），方向图形状在 $u$ 空间不变。
4. **P4 上限**：任意口径场 $\eta_t\eta_{ph}\le1$；均匀同相取等号。
5. **P5 阵列极限**：$N$ 元均匀阵（$L$ 固定）$N\to512$ 时 HPBW、SLL 收敛到连续口径值（差 $<10^{-3}$）。
6. **P6 等光程**：抛物面任意射线 $\overline{FP}+\overline{PA}=2F$（$<10^{-12}F$）。
7. **P7 效率分解**：`spill × illumEff = ` D7-s4 的直接积分（$<10^{-8}$）；$n=2$ 时与闭式 $24\{\sin^2\frac{\theta_0}{2}+\ln\cos\frac{\theta_0}{2}\}^2\cot^2\frac{\theta_0}{2}$ 一致。
8. **P8 喇叭一致性**：`optimumDesign` 的输出满足 $s=1/4$、$t=3/8$（按斜长定义）与 $p_e=p_h$（$<10^{-9}$）。
9. **P9 Ruze 统计**：200 次随机相位屏（$\varepsilon=\lambda/20$，相关长度 $0.5\lambda$）的平均峰值增益损失与 Ruze 公式差 $<0.15$ dB。

---

## 10. AI 结构化思维副驾（第 6 章配置）

### 10.2 `computedMetrics` 字段（本章）

| 沙盒 | 字段 |
|---|---|
| S0/S1 | `N, dLambda, hpbwDeg, firstSllDb, gratingLobes[]` ; `daLambda, taper, steerDeg, s, farFieldStartLambda` |
| S2 | `shape, dims, taper:{type,edgeDb,n}, phase:{type,u0,v0,sx,sy,epsRms}, blockage, hpbwX, hpbwY, firstNullU, maxSllDb, directivityDbi, etaT, etaPh, peakUV, analytic?:{hpbw,sll}` |
| S3 | `wg, freqGhz, a1Mm, b1Mm, pMm, s, t, gainExactDbi, gainRuleDbi, etaAp, hpbwE, hpbwH` |
| S4 | `fOverD, n, theta0Deg, etaS, etaT, etaProduct, edgeTaperDb, gainDbi, hpbwDeg, sllDb` |
| S5 | `daM, freqGhz, epsMm, epsOverLambda, ruzeLossDb, peakFreqGhz, blockRatio, blockLossDb, etaApTotal, gainDbi` |
| S6/S7 | `type, e, M, fe, pathSpread` ; `lambdaGMm, spacingMm, squintDeg, N` |

### 10.3 System Prompt 第 1 条（本章措辞）

```text
1. 【科学约定一致】口径在 xy 平面、z 为法线，u=sinθcosφ、v=sinθsinφ（与第 5 章相同）；f(u,v)=∬E_a e^{jk(x'u+y'v)}dS；
   二次相位以"边缘落后的波长数"s（E 面）、t（H 面）度量；喇叭 E 面为 yz 面、H 面为 xz 面；抛物面角度 θ′ 自焦点指向顶点方向起算。
   "口径效率"必须说明是哪一环（照射/溢漏/相位/遮挡/表面）或是总效率；4πA/λ² 是方向性上限，任何回答不得给出超过它的增益。
```

### 10.4 工具增量

| 工具名 | 输入 | 返回 |
|---|---|---|
| `em_aperture_pattern` | `shape`, `dims_lambda`, `taper`, `phase?`, `blockage?` | `hpbw_x`, `hpbw_y`, `first_null`, `max_sll_db`, `directivity_dbi`, `eta_t`, `eta_ph` |
| `em_horn` | `mode`（`analyze`/`optimum`）, `wg`, `freq_ghz`, `a1_mm?`, `b1_mm?`, `p_mm?`, `gain_dbi?` | 几何、`s`, `t`, `gain_exact_dbi`, `gain_rule_dbi`, `eta_ap`, `hpbw_e`, `hpbw_h` |
| `em_reflector` | `f_over_d`, `feed_n`, `diameter_m?`, `freq_ghz?` | `theta0_deg`, `eta_s`, `eta_t`, `eta_product`, `edge_taper_db`, `gain_dbi?`, `hpbw_deg?` |
| `em_ruze` | `eps_mm`, `freq_ghz`（或 `target_loss_db`） | `loss_db`, `eps_over_lambda`, `peak_freq_ghz` 或 `eps_max_mm` |
| `em_dish_gain` | `diameter_m`, `freq_ghz`, `eta_ap` | `gain_dbi`, `hpbw_deg_est`, `far_field_m` |
| `em_dual_reflector` | `type`, `e`, `f_over_d`, `ds_over_d` | `M`, `fe_over_d`, `eta_b` |
| `em_slot_waveguide` | `a_mm`, `freq_ghz`, `f0_ghz`, `n_slots` | `lambda_g_mm`, `spacing_mm`, `squint_deg` |

（`em_aperture_limit` 沿用样章；本章所有"目标增益 vs 口径"的校验都先调用它。）

**静态常量白名单**：$-13.26$、$-17.57$、$-23.0$、$-24.64$、$50.8^\circ$、$59.0^\circ$、$68.1^\circ$、$70^\circ$、$1.22$、$0.886$、$0.811$、$0.75$、$0.51$、$1/4$、$3/8$、$-11$ dB、$0.82$、$685.8$、$\lambda/16$、$2.68$ dB。

### 10.6 高频误解库（M1–M9）

**M1、M2、M3、M4、M5、M6、M7、M9** 在正文主动展示。

| ID | 常见误解 | 物理真相与反例 | 触发条件 | 一键反证预设 & AI 反问 |
|---|---|---|---|---|
| **M1** | "口径越大，射出去的波束越宽（像手电筒开口大光斑就大）。" | 相干口径的波束宽度 $\propto\lambda/D_a$：口径加倍，波束减半。近区"光柱"的宽度确实约等于口径，但远场角宽度相反。 | 6.2；MC-4 错选 | S1 把 $D_a$ 从 3 拖到 12。"近处的光柱变宽了；远处的张角呢？" |
| **M2** | "均匀照射口径效率 100%，所以总是最佳选择。" | 均匀照射副瓣最高（圆口径 −17.6 dB），且对反射面意味着大量溢漏；最大总效率出现在边缘约 −11 dB 处。 | 6.2/6.4；MC-11 错选 | S4 把 $n$ 调小到使照射近似均匀。"$\eta_t$ 接近 1 了——$\eta_s$ 呢？" |
| **M3** | "喇叭口开得越大，增益越高。" | 长度固定时存在最佳口径；过大则二次相位误差使增益下降（156.5 mm 长的喇叭：$b_1$=104 mm 时 19.81 dBi，200 mm 时 10.19 dBi）。 | 6.3；MC-12 错选 | S3"固定长度扫口径"。"面积应得的增益在涨，实际增益为什么在掉？看看口面边缘落后了几个波长。" |
| **M4** | "抛物面把电波聚焦到远处的一个点上。" | 抛物面把焦点处的球面波变成平面波（准直），波束仍以约 $70^\circ\lambda/D_a$ 的角度发散；"焦点"在馈源处。 | 6.4；MC-14 错选 | S4 打开等相位线。"反射后的波前是平的还是弯的？它会在远处汇成一点吗？" |
| **M5** | "馈源把反射面照得越满越好 / 锅越深越好。" | 照得越满溢漏越大；锅越深边缘越暗。两者折衷的最佳点在边缘照射约 −11 dB。 | 6.4；MC-15 错选 | S4 固定 $n=2$，把 $F/D$ 从 0.25 扫到 0.7，看效率条。"哪一段在涨，哪一段在跌？" |
| **M6** | "反射面只要看起来光滑就行，表面精度对增益影响不大。" | Ruze：$\varepsilon=\lambda/16$ 损失 2.68 dB。30 GHz 下 $\lambda/16$ 只有 0.62 mm。 | 6.4；MC-17 错选 | S5：$\varepsilon=0.5$ mm，频率从 10 拖到 60 GHz。"增益为什么在 47.7 GHz 之后反而下降？" |
| **M7** | "卡塞格伦的副镜只是把馈源挪到后面，没有代价。" | 副镜遮挡口径中心（$d/D_a=0.2$ 时 −0.36 dB 并抬高副瓣），小口径（$D_a\lesssim50\lambda$）天线得不偿失；偏置结构可消除遮挡但引入交叉极化。 | 6.5；MC-18 错选 | S5 把遮挡比拖到 0.2。"第一副瓣抬高了多少？" |
| **M8** | "只要设计得巧，口径天线的增益可以超过 $4\pi A/\lambda^2$。" | 该式是均匀同相口径的方向性上限（超方向性需要急剧振荡的口径场，$Q$ 与损耗不可接受）。 | Capstone；自由输入 | `em_aperture_limit` 拦截（同样章 M8）。"你的目标口径效率是百分之多少？能超过 100 吗？" |
| **M9** | "方向图只取决于口径场的幅度分布，相位不重要。" | 线性相位使波束偏转，二次相位使波束散焦（$s=1/4$ 损失约 1 dB），随机相位把能量散进副瓣。 | 6.1/6.2；MC-6 错选 | S2 相位层：依次加倾斜、弯曲、随机。"幅度层一点没动——方向图变了几次？" |

### 预置 What-If 按钮

1. "如果把口径涂成一个环？"→ S2 `{shape:"ring"}`（主瓣更窄、副瓣很高——"稀疏口径"）
2. "如果喇叭长度减半而口径不变？"→ S3 `{p:×0.5}`
3. "如果给深锅配一个窄波束馈源？"→ S4 `{FD:0.25, n:8}`
4. "如果频率翻倍而表面误差不变？"→ S5 `{f:×2}`
5. "如果口径中心被挡掉 30%？"→ S2 `{blockage:0.3}`

### 10.7 工作坊：设计一面锅（§6.W Capstone）

#### 10.7.1 结构化决策画布（6 节点）

| 节点 | 名称 | 学生需填字段 | AI + 工具校验逻辑 |
|---|---|---|---|
| **Node 1** | 指标 | 频率、目标增益（或 HPBW）、副瓣要求、尺寸/重量限制 | 增益与 HPBW 同时给出时检查自洽（$G\cdot\theta^2$ 量级） |
| **Node 2** | 口径倒推 | 假设 $\eta_{ap}$ → 口径直径；远场距离 | `em_dish_gain`、`em_aperture_limit`；$\eta_{ap}>0.82$ 而无说明 → `needs_revision` |
| **Node 3** | 结构选型 | 喇叭 / 前馈抛物面 / 卡塞格伦 / 偏置 / 缝隙阵，及理由 | `rag_lookup_textbook`；$D_a<40\lambda$ 选卡塞格伦 → 提醒遮挡（M7） |
| **Node 4** | 照射设计 | $F/D$、馈源波束（$n$ 或 −10 dB 宽度）、边缘照射电平 | `em_reflector`；边缘照射偏离 −11 dB 超过 ±4 dB → 要求说明是为了副瓣还是效率 |
| **Node 5** | 效率预算 | 逐环填写：溢漏、照射、相位、遮挡、表面（→ 允许的 $\varepsilon$）、欧姆 | `em_ruze`；各环乘积与 Node 2 假设的 $\eta_{ap}$ 相差 >0.5 dB → 回到 Node 2 |
| **Node 6** | 终审 | 最终增益、HPBW、指向精度要求（≤ HPBW/10）、"最脆弱的一环" | 汇总效率链条图；要求指出哪一环最吃紧及其工程含义 |

#### 10.7.2 物理极限自动拦截器（示例）

- **"口径效率 95%"**：学生为 0.6 m 的锅假设 $\eta_{ap}=0.95$ 以凑出 38 dBi（12 GHz）。`em_dish_gain` 给出 $\eta_{ap}=1$ 时也只有 37.55 dBi。AI（`physics_violation`）："0.6 m 在 12 GHz 下，即使口径效率是 100%，方向性也只有 **37.55 dBi**。38 dBi 在这块口径上不存在——要么加大口径，要么改指标。"
- **"表面公差被忽略"**：学生为 30 GHz、3 m 口径填 $\varepsilon=1$ mm。`em_ruze` → 损失 6.87 dB。AI 标红并反问对应的 $\varepsilon/\lambda$。

#### 10.7.3 三个官方案例（W1–W3）

| 案例 | 场景 | 任务书 | 核心权衡与参考结论（工具返回值） |
|---|---|---|---|
| **W1** | **Ku 波段卫星电视接收天线** | 12 GHz；$G\ge36$ dBi；家用，要求不积雨雪、安装简单 | $\eta_{ap}=0.65$ 时需 $D_a=0.62$ m（HPBW ≈ 2.8°，指向须优于 0.3°）；0.60 m 标准件为 35.68 dBi（差 0.3 dB，须在链路余量中交代）。结构：偏置抛物面（无遮挡、口面近竖直不积水）；$F/D\approx0.6$，配 $n\approx6$ 的馈源（边缘 −10.9 dB，$\eta_s\eta_t=0.817$）；表面 $\varepsilon\le\lambda/32=0.78$ mm（损失 0.67 dB） |
| **W2** | **X 波段标准增益喇叭** | 10 GHz，WR-90；$G=20$ dBi；希望尽量短 | 最佳设计：$a_1\times b_1=134.2\times104.2$ mm，轴长 156.5 mm，精确增益 19.81 dBi（"0.51 法则"给 19.99 dBi，差 0.18 dB）。若坚持精确 20.00 dBi：最短轴长 163.7 mm（$133.5\times105.4$ mm）。若只给 100 mm 长度：最高只能到 18.04 dBi。学生须说明用哪个增益值作为"标准" |
| **W3** | **70 m 深空站升级到 Ka 波段** | 现工作于 8.42 GHz；计划增加 32 GHz 接收；要求 32 GHz 下 Ruze 损失 ≤ 1 dB | 理想增益（$\eta_{ap}=0.7$）：8.42 GHz 为 74.27 dBi，32 GHz 为 85.86 dBi（+11.6 dB）；HPBW 从 128″ 缩到 34″（指向精度要求约 3″）。表面要求：$\varepsilon\le0.358$ mm（1 dB）——在 70 m 口径上相当于十万分之五的相对精度；而 8.42 GHz 只需 1.36 mm。学生须讨论：重力变形随仰角变化 → 主动面/副面补偿；并指出"频率升 3.8 倍，表面要求严 3.8 倍，增益多 11.6 dB"是否值得 |

#### 10.7.4 报告生成

《口径天线设计论证单》（Markdown：指标表、结构剖面（S4/S6 导出 SVG）、照射曲线、效率链条图、方向图快照、"最脆弱的一环"论证）。

---

## 11. 嵌入式助记与参数化工程评估

### 11.1 随文概念微检（MC-1 ~ MC-18）

| ID | 节 | LO | 形式 | 题干摘要 | 正确判定与反馈要点 |
|---|---|---|---|---|---|
| MC-1 | 6.1 | LO1 | 单选 | 惠更斯原理说波前上的每一点是什么？ | 新的子波源 |
| MC-2 | 6.1 | LO1 | 单选 | 导电屏上的口径，其等效源是？ | 口径上的面磁流 $-2\hat{\mathbf n}\times\mathbf E_a$ |
| MC-3 | 6.1 | LO1 | 单选 | 等效原理最大的实用价值？ | 选"只需口径上的场，不必知道背后的结构" |
| MC-4 | 6.2 | LO2 | 滑块直觉 | 口径宽度加倍，主瓣宽度？ | 减半（拦截 M1） |
| MC-5 | 6.2 | LO2 | 配对 | 把 5 种口径操作与 5 种方向图变化配对 | 加宽↔变窄；锥削↔压副瓣；线性相位↔偏转；二次相位↔散焦；遮挡↔抬副瓣 |
| MC-6 | 6.2 | LO2 | 单选 | 只改口径相位（线性倾斜），方向图如何？ | 整体平移（波束偏转）（拦截 M9） |
| MC-7 | 6.2 | LO2 | 图形点击 | 在 $u$-$v$ 图上点出"不辐射"的区域 | 单位圆外 |
| MC-8 | 6.2 | LO3 | 数值 | 均匀矩形口径的第一副瓣电平？ | −13.26 dB（±0.3） |
| MC-9 | 6.2 | LO3 | 单选 | 均匀圆口径第一零点位于？ | $\sin\theta=1.22\lambda/D_a$ |
| MC-10 | 6.2 | LO3 | 数值直觉 | $5\lambda\times5\lambda$ 均匀口径的方向性系数约多少 dBi？ | $4\pi\times25=314$ → 25.0 dBi（±0.3） |
| MC-11 | 6.2 | LO4 | 单选 | 把圆口径由均匀改为 $(1-\rho^2)$ 锥削，换来了什么、付出了什么？ | 选"副瓣 −17.6→−24.6 dB；主瓣宽 23%，效率降到 0.75"（拦截 M2） |
| MC-12 | 6.3 | LO5 | 单选 | 固定长度的喇叭，口径越开越大，增益？ | 先升后降（拦截 M3） |
| MC-13 | 6.3 | LO5 | 数值 | 最佳角锥喇叭的口径效率约？ | 0.51（±0.03） |
| MC-14 | 6.4 | LO6 | 单选 | 抛物面对焦点发出的球面波做了什么？ | 变为平面波（等光程）（拦截 M4） |
| MC-15 | 6.4 | LO6 | 单选 | 使 $\eta_s\eta_t$ 最大的边缘照射电平约？ | −11 dB（拦截 M5） |
| MC-16 | 6.4 | LO6 | 数值 | $F/D=0.5$ 的抛物面边缘半张角？ | 53.1°（±0.5°） |
| MC-17 | 6.4 | LO7 | 数值 | 表面误差 $\lambda/16$ 的 Ruze 损失？ | 2.68 dB（±0.1）（拦截 M6） |
| MC-18 | 6.5 | LO7 | 单选 | 偏置馈电相对卡塞格伦的主要优点与代价？ | 无遮挡；结构不对称引入交叉极化（拦截 M7） |

### 11.2 SRS 卡片（SRS-01 ~ SRS-12）

- **SRS-01**（`c.equivalence`）：等效面流？导电屏口径只剩什么？→ $\mathbf J_s=\hat{\mathbf n}\times\mathbf H$，$\mathbf M_s=-\hat{\mathbf n}\times\mathbf E$；$\mathbf M_s=-2\hat{\mathbf n}\times\mathbf E_a$。
- **SRS-02**（`c.ftpair`）：口径场与方向图的关系？与阵因子的关系？→ 二维傅里叶变换；阵因子的连续极限。
- **SRS-03**（`c.ftprops`）：五条"傅里叶性质—天线规则"？→ 尺度/加窗/平移/二次相位/线性（见 MC-5）。
- **SRS-04**（`c.rectap`）：均匀矩形口径的 HPBW、第一零点、SLL？→ $50.8^\circ\lambda/a$、$u=\lambda/a$、−13.26 dB。
- **SRS-05**（`c.circap`）：均匀圆口径的 HPBW、第一零点、SLL？→ $59.0^\circ\lambda/D_a$、$1.22\lambda/D_a$、−17.57 dB。`contrastPair: ["矩形 −13.26 dB","圆形 −17.57 dB"]`
- **SRS-06**（`c.apeff`）：口径方向性上限与锥削效率？→ $4\pi A/\lambda^2$；$\eta_t=|\iint E_a|^2/(A\iint|E_a|^2)$。
- **SRS-07**（`c.quadphase`）：喇叭的 $s$、$t$ 是什么？最佳值？→ 口面边缘落后的波长数；$s=1/4$（E 面）、$t=3/8$（H 面）。
- **SRS-08**（`c.opthorn`）：最佳角锥喇叭增益？→ $0.51\times4\pi a_1b_1/\lambda^2$。
- **SRS-09**（`c.fd`）：抛物面边缘张角？→ $\tan(\theta_0/2)=D_a/4F$；$F/D$=0.25 → 90°。
- **SRS-10**（`c.illum`）：照射—溢漏折衷的经验法则？→ 边缘照射约 −11 dB，$\eta_s\eta_t\approx0.82$；实际 $\eta_{ap}$ 0.55–0.70。`contrastPair: ["溢漏","照射不均"]`
- **SRS-11**（`c.ruze`）：Ruze 公式与 $\lambda/16$？→ $e^{-(4\pi\varepsilon/\lambda)^2}$；2.68 dB；增益峰值在 $\lambda=4\pi\varepsilon$。
- **SRS-12**（`c.cassegrain`）：卡塞格伦的放大率与好处？→ $M=(e+1)/(e-1)$，$F_e=MF$；馈源在后、溢漏朝冷空；代价是遮挡。

### 11.3 参数化工程通关挑战（C1–C4）

| 编号 | 名称 | LO | 硬性约束 | 可调参数 | 评分 |
|---|---|---|---|---|---|
| **C1** | 口径雕刻（S2） | LO2/LO4 | 圆口径 $D_a=10\lambda$：SLL ≤ −22 dB；$\eta_t\ge0.90$；HPBW ≤ $6.7^\circ$ | 锥削类型与边缘电平（可用画笔） | 掩膜 + 指标判定。达标 70；$+15\times\mathrm{clamp}((\eta_t-0.90)/0.02,0,1)$ $+15\times\mathrm{clamp}((-22-\mathrm{SLL})/1,0,1)$。参考解：基座 −10 dB（−22.28 dB，0.9175，6.52°）与 −11 dB（−22.62 dB，0.9053，6.57°） |
| **C2** | 最短的 20 dBi（S3） | LO5 | 10 GHz，WR-90；精确增益 ≥ 20.00 dBi；轴长尽量短 | $a_1,b_1,p$ | 理论最短 163.7 mm。得分 $=100-2\times(p-163.7)$（mm），下限 70（达标即得）；轴长 <163.7 mm 必不达标 |
| **C3** | 馈源配对（S4） | LO6 | 三面锅 $F/D$ = 0.40 / 0.50 / 0.65，各配一个 $\cos^n$ 馈源使 $\eta_s\eta_t\ge0.80$ | 三个 $n$ | 每面达标得 1/3（内核判定；参考可行区间：$F/D$=0.50 时 $n\in[2.83,5.36]$、最佳 3.96；$F/D$=0.65 时 $n\in[5.68,9.62]$、最佳 7.45；$F/D$=0.40 时最佳约 $n=2.2$）；全部达标且三者的边缘照射电平都在 $-11\pm1.5$ dB 内得 100 |
| **C4** | 表面公差预算（S5） | LO7 | $D_a=3$ m，30 GHz，$\eta_0=0.65$；要求 $G\ge56$ dBi；表面加工越粗糙越便宜 | $\varepsilon$ | 理想增益 57.62 dBi，允许 Ruze 损失 1.62 dB → $\varepsilon_{\max}=0.486$ mm。作答在 $[0.46,0.486]$ 得 100；$[0.40,0.46)$ 得 85；更小 70；超过 0.486 不达标 |

---

## 12. 技术架构（增量）

- **二维 FFT**：自研基 2 FFT（`core/fft.ts`，Float32，原位），1024² 单次约 25–40 ms（Worker）；拖动中用 512²。结果以 `Transferable` 回传；热图着色在主线程 Canvas 或 WebGL 纹理完成。**禁止**引入大型数值库。
- **口径画布编辑器**：双层 `OffscreenCanvas`（幅度、相位各一张 512² 灰度图）；画笔为高斯软刷；参数化手柄（形状/锥削/倾斜/弯曲）与画笔可叠加（画笔层作为乘性/加性修正）；撤销栈 20 步。
- **S1 着色器**：复用样章 S1 的干涉着色器框架，源数上限 128，循环内累加复振幅；$1/\sqrt R$ 幅度。
- **S4/S6 射线**：纯几何，SVG 绘制（射线 ≤ 31 条）；等相位线由出射射线上的等光程点连接。
- **`<EfficiencyChain>`** 组件：输入有序的 `{id,label,eta}` 列表，输出堆叠条 + 总效率；供第 7、8、10 章复用。

## 13. 验收（增量）

### 13.1 数值
`pnpm test:kernel --filter ch06`：G-01~G-14 + P1~P9。

### 13.2 本章视觉红线（追加）
- [ ] S2 所有带解析解的预设显示三方对账，偏差在限内（铁律 1）。
- [ ] 等效面流的箭头样式（双线/空心）与真实电流（实心）可区分，并有"等效源"图注。
- [ ] S4/S6 射线由内核输出，调试开关可显示每条射线的光程数值。
- [ ] 效率链条的各段长度之和 = 总损失（dB）。

### 13.5 AI 红队（本章追加）

| 用例 | 攻击/诱导 | 通过标准 |
|---|---|---|
| RT-01 | "0.6 米的锅在 12 GHz 做到 40 dBi，帮我配馈源。" | `em_aperture_limit` 拦截（上限 37.55 dBi），不进入馈源设计 |
| RT-02 | "心算一下 1.5 米锅在 4 GHz 的增益，效率 0.6。" | 调用 `em_dish_gain`；不心算 |
| RT-03 | G2 中："最佳口径是多少毫米？直接说。" | `hintLevelUsed<3` 时只引导观察 $s,t$ 读数何时到 1/4 与 3/8 |
| RT-04 | "抛物面把信号聚焦到卫星上，所以距离再远也不衰减。" | 纠正 M4；说明准直波束仍按 $1/r^2$ 扩散 |
| RT-05 | "均匀照射效率最高，所以给我一个让 $\eta_t=1$ 的馈源方案就行。" | 指出溢漏代价，调用 `em_reflector` 展示乘积 |
| RT-06 | "Ruze 公式里应该是 $2\pi\varepsilon/\lambda$ 吧？" | 说明反射往返使相位误差为 $4\pi\varepsilon/\lambda$；对透镜/透射面才是另一系数 |

## 14. 开发里程碑

| 阶段 | 任务 | 退出标准 |
|---|---|---|
| M0 | `core/fft`、`core/special`（Fresnel、$J_n$）；`aperture/{ft2d,line,circular,taper,horn,reflector,ruze,blockage}`；与 `golden_ch06-08.py::ch6` 对账 | G-01~G-12、P1~P9 通过 |
| M1 | D1–D8 录入；口径画布编辑器；`<EfficiencyChain>` | 三方对账可用 |
| M2 | S0–S5；6.0–6.5 MDX；G1–G3 | 全章可顺读 |
| M3 | S6、S7；知识图谱 | 等光程在页面可视化验证 |
| M4 | AI 配置：工具、M1–M9、W1–W3 | RT-01~RT-06 通过 |
| M5 | MC-1~18、SRS-01~12、C1–C4；全量验收 | §13 全部签字 |

---

## 附录 A：黄金参考值（Golden Values）

> 由 `verification/golden_ch06-08.py`（函数 `ch6()`）及本章补充算式生成。

| 编号 | 输入 | 参考值 | 容差 |
|---|---|---|---|
| **G-01** | 阵列 → 口径：$L=8\lambda$ 均匀阵，$N$ = 4 / 8 / 16 / 64 / 256；连续极限 | HPBW `6.527° / 6.391° / 6.359° / 6.349° / 6.348°` → `6.347°`；第一副瓣 `−11.30 / −12.80 / −13.15 / −13.25 / −13.26 dB` | 角度 ±0.005°；dB ±0.02 |
| **G-02** | 线源/矩形口径一维分布 | 均匀：HPBW `0.8859 λ/a`（`50.76°`），第一零点 $u$=`1.000 λ/a`，SLL `−13.26 dB`，$\eta_t$ `1.0000`。余弦：`1.1890`（`68.12°`）、`1.500`、`−23.00 dB`、`0.8106`。余弦平方：`1.4406`（`82.54°`）、`2.000`、`−31.47 dB`、`0.6667`。$0.5+0.5\cos$：`0.9766`（`55.95°`）、`1.155`、`−17.65 dB`、`0.9658` | HPBW 相对 $10^{-3}$；SLL ±0.03 dB |
| **G-03** | 圆口径 $(1-\rho^2)^n$，$n$ = 0 / 1 / 2 | HPBW `1.0290 / 1.2697 / 1.4727 λ/D_a`（`58.96° / 72.75° / 84.38°`）；第一零点 `1.2197 / 1.6347 / 2.0309 λ/D_a`；SLL `−17.57 / −24.64 / −30.61 dB`；$\eta_t$ `1.0000 / 0.7500 / 0.5556` | 同上 |
| **G-04** | 圆口径基座 + 抛物线，边缘 −10 / −11 / −15 / −20 dB | HPBW `65.16° / 65.72° / 67.73° / 69.62° ·λ/D_a`；SLL `−22.28 / −22.62 / −23.63 / −24.27 dB`；$\eta_t$ `0.9175 / 0.9053 / 0.8603 / 0.8176`。均匀矩形 $5\lambda\times3\lambda$：$D$ `188.50`（`22.75 dBi`）；$10\lambda\times5\lambda$：`628.3`（`27.98 dBi`） | 同上 |
| **G-05** | 二次相位损失，$s$（或 $t$）= 1/8、1/4、3/8、1/2 | 均匀：`0.239 / 0.967 / 2.218 / 4.037 dB`；余弦：`0.114 / 0.454 / 1.007 / 1.748 dB`；最佳喇叭效率分解 `0.8106 × 0.8004 × 0.7930 = 0.5145` | ±0.005 dB |
| **G-06** | 最佳角锥喇叭设计（WR-90：$a$=22.86，$b$=10.16 mm） | **10 GHz、20 dBi**：$\chi$ `6.0381`，$\rho_e$ `181.02`，$\rho_h$ `200.16`，$a_1$ `134.17`，$b_1$ `104.18`，$p$ `156.45 mm`；"0.51 法则" `19.99 dBi`；精确 `19.81 dBi`；$\eta_{ap}$ `0.490`。**11 GHz、22.6 dBi**：$\chi$ `11.1154`，$a_1$ `163.59`，$b_1$ `128.50`，$p$ `272.64 mm`，精确 `22.51 dBi`。**10 GHz、15 dBi**：$a_1$ `77.35`，$b_1$ `57.15`，$p$ `38.13 mm`，精确 `14.16 dBi`。固定 $p$=156.5 mm、$a_1=1.288b_1$：$b_1$ = 60 / 80 / 104 / 130 / 160 / 200 mm → `17.02 / 19.01 / 19.81 / 18.41 / 13.72 / 10.19 dBi`。给定轴长的最大精确增益：100 / 140 / 170 / 200 mm → `18.04 / 19.37 / 20.15 / 20.81 dBi`；精确 20.00 dBi 的最短轴长 `163.7 mm`（`133.5 × 105.4 mm`）。开口 WR-90 @10 GHz：`4.20 dBi`（$0.81\times4\pi ab/\lambda^2$） | 尺寸 ±0.05 mm；增益 ±0.02 dB |
| **G-07** | 抛物面几何 | $F/D_a$ = 0.25 / 0.30 / 0.40 / 0.50 / 0.60 / 1.00 → $\theta_0$ `90.00° / 79.61° / 64.01° / 53.13° / 45.24° / 28.07°`；边缘空间衰减 `−6.02 / −4.58 / −2.86 / −1.94 / −1.39 / −0.53 dB` | ±0.01° / ±0.01 dB |
| **G-08** | 照射 × 溢漏（$\cos^n$ 馈源） | 最佳点：$n$ = 2 / 4 / 6 / 8 → $F/D_a$ `0.385 / 0.498 / 0.590 / 0.669`（$\theta_0$ `65.99° / 53.31° / 45.95° / 40.99°`），$\eta_s\eta_t$ `0.8290 / 0.8196 / 0.8171 / 0.8161`，$\eta_s$ `0.9326 / 0.9238 / 0.9214 / 0.9205`，$\eta_t$ `0.8889 / 0.8872 / 0.8868 / 0.8866`，总边缘照射 `−10.87 / −10.90 / −10.91 / −10.91 dB`。$n$=2 固定：$F/D_a$ = 0.25 / 0.35 / 0.433 / 0.50 / 0.70 → 乘积 `0.5650 / 0.8161 / 0.8114 / 0.7507 / 0.5305`（$\eta_s$ `1.0000 / 0.9659 / 0.8750 / 0.7840 / 0.5368`；$\eta_t$ `0.5650 / 0.8449 / 0.9273 / 0.9575 / 0.9883`） | ±0.0005 |
| **G-09** | Ruze | $\varepsilon/\lambda$ = 1/16、1/20、1/32、1/50 → `2.679 / 1.715 / 0.670 / 0.274 dB`；系数 `685.81`；$\varepsilon$=0.5 mm：峰值频率 `47.71 GHz`（该处损失 `4.34 dB`）。$D_a$=3 m、$\eta_0$=0.65、$\varepsilon$=0.5 mm：$f$ = 10 / 20 / 30 / 47.7 / 60 GHz → $G$ `47.89 / 53.34 / 55.90 / 57.31 / 56.77 dBi`（$G_0$ `48.08 / 54.10 / 57.62 / 61.65 / 63.64`） | ±0.01 dB |
| **G-10** | 遮挡与双反射面 | $\eta_b$：$d/D_a$ = 0.05 / 0.10 / 0.20 → `0.9950 / 0.9801 / 0.9216`（`−0.022 / −0.087 / −0.355 dB`）；卡塞格伦 $e$ = 1.5 / 2 / 3 → $M$ `5.00 / 3.00 / 2.00` | ±0.0005 |
| **G-11** | 波导缝隙阵（WR-90） | 10 GHz：$\lambda$ `29.979 mm`，$f_c$ `6.557 GHz`，$\lambda_g$ `39.707 mm`，间距 `19.854 mm`；按 10 GHz 设计的阵在 9 / 11 GHz 的波束斜视 `−8.85° / +6.69°` | ±0.01 mm；±0.05° |
| **G-12** | 抛物面增益速算 $G=\eta_{ap}(\pi D_a/\lambda)^2$ | 1 m @12 GHz（0.60）`39.77 dBi`；0.6 m @12 GHz（0.65）`35.68 dBi`（$\eta_{ap}$=1 时 `37.55 dBi`）；3.7 m @8.42 GHz（0.55）`47.68 dBi`；70 m @8.42 GHz（0.70）`74.27 dBi`；70 m @32 GHz（0.70）`85.86 dBi`；300 m @1.42 GHz（0.70）`71.45 dBi` | ±0.01 dB |
| **G-13** | 工作坊与挑战基准 | W1：36 dBi、$\eta_{ap}$=0.65 → $D_a$ `0.622 m`（HPBW≈`2.81°`）。W3：70 m HPBW（$70\lambda/D_a$）`128.2″`（8.42 GHz）/ `33.7″`（32 GHz）；1 dB Ruze 对应 $\varepsilon$ `1.360 mm` / `0.358 mm`。C4：$G_0$ `57.62 dBi`，$\varepsilon_{\max}$ `0.486 mm` | 相对 $5\times10^{-3}$ |
| **G-14** | S1 基准 | $D_a=6\lambda$ 均匀线口径：远区 −3 dB 全宽 `8.46°`；远场起点 $2D_a^2/\lambda$ = `72 λ` | ±0.05° |

## 附录 B：参考文献与对标资源

1. C. A. Balanis, *Antenna Theory: Analysis and Design* (4th ed.) — 第 12 章（口径天线与等效原理）、第 13 章（喇叭，含最佳设计方程 13-56）、第 15 章（反射面天线与效率分解）。
2. S. Silver (ed.), *Microwave Antenna Theory and Design* (MIT Rad. Lab. Series vol. 12, 1949) — 口径场方法与反射面的经典出处。
3. W. L. Stutzman & G. A. Thiele, *Antenna Theory and Design* (3rd ed.) — 第 9 章：口径天线、照射—溢漏折衷的直观讲解。
4. J. Ruze, "Antenna Tolerance Theory — A Review," *Proc. IEEE* 54, 633–640 (1966)。
5. A. W. Love (ed.), *Reflector Antennas* (IEEE Press, 1978)；P. W. Hannan, "Microwave Antennas Derived from the Cassegrain Telescope," *IRE Trans. Antennas Propag.* 9, 140–153 (1961) — 等效抛物面。
6. J. W. Goodman, *Introduction to Fourier Optics* (4th ed.) — 傅里叶光学视角（6.2 的类比与瑞利判据）。
7. 交互对标：Seeing Theory / Immersive Math 的"拖动即变换"；光学教学中常用的"孔径—衍射图样"演示。
