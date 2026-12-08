# 《天线与电波传播》次世代数字教材 · 全书底座增量与各章 Spec 索引

> **文档版本**：v1.0　|　**文档性质**：面向实现方（人类工程师或 AI 编码代理）的总入口
> **阅读顺序**：① 本文 → ② 《第05章阵列天线Spec_v2.md》（下称**样章 Spec**，全书底座的唯一权威定义）→ ③ 目标章节的 Spec
> **一句话**：样章 Spec 定义"怎么做一章"；本文定义"12 章怎么拼成一本书"；各章 Spec 只写本章独有的内容。

---

## 1. 文件清单

| 章 | 文件 | 叙事形态 | 推导 | 沙盒 | 黄金值 |
|---|---|---|---|---|---|
| 1 | `第01章_导论与电磁辐射_Spec_v1.md` | 物理直觉与波场动画型 | D1–D5 | S0–S6 | G-01~G-12 |
| 2 | `第02章_电磁辐射基础_Spec_v1.md` | 强推演型 | D1–D7 | S0–S7 | G-01~G-12 |
| 3 | `第03章_天线的度量衡_Spec_v1.md` | 度量与链路型 | D1–D6 | S0–S7 | G-01~G-14 |
| 4 | `第04章_线天线_Spec_v1.md` | 器件解剖与工程调谐型 | D1–D7 | S0–S8 | G-01~G-14 |
| 5 | `阵列天线样章_Spec_v1.md`（已有，基准） | 强推演与干涉综合型 | D1–D10 | S0–S9 | G-01~G-16 |
| 6 | `第06章_口径天线_Spec_v1.md` | 强推演型 | D1–D8 | S0–S7 | G-01~G-14 |
| 7 | `第07章_微带与平面天线_Spec_v1.md` | 器件解剖与工程调谐型 | D1–D7 | S0–S7 | G-01~G-12 |
| 8 | `第08章_现代天线工程_Spec_v1.md` | 器件解剖与工程流程型 | D1–D7 | S0–S7 | G-01~G-14 |
| 9 | `第09章_自由空间与近地传播_Spec_v1.md` | 物理直觉与波场动画型 | D1–D6 | S0–S7 | G-01~G-12 |
| 10 | `第10章_大气对流层与星地传播_Spec_v1.md` | 度量与统计链路型 | D1–D6 | S0–S6 | G-01~G-12 |
| 11 | `第11章_电离层与天波传播_Spec_v1.md` | 物理直觉与波场动画型 | D1–D6 | S0–S7 | G-01~G-12 |
| 12 | `第12章_复杂环境与移动无线信道_Spec_v1.md` | 度量与统计链路型 + 全书 Capstone | D1–D6 | S0–S8 | G-01~G-14 |
| — | `verification/golden_ch01-04.py`、`golden_ch06-08.py`、`golden_ch09-12.py` | 各章附录 A 的数值来源（NumPy/SciPy，可直接运行：`python3 golden_chXX-YY.py <章号>`） | | | |

另有补充算式脚本 `verification/supplement_ch08_lms.py`、`supplement_ch09.py`、`supplement_ch10.py`、`supplement_ch11.py`、`supplement_ch12.py`：各章附录 A 中标注"本章补充算式"的数值（挑战参考解、工作坊案例、射线追踪、LMS 统计等）均可由它们重算（第 10、12 章的补充脚本须与 `golden_ch09-12.py` 同目录；第 11 章的射线追踪较慢）。

各章其余要素的数量（均已在对应 Spec 中逐条给出）：误解库 M1–M9（第 1 章为 M1–M8）；随文微检 16–20 题；SRS 卡片 10–12 张；通关挑战 C1–C4（第 1、2 章为 C1–C3）；工作坊案例 W1–W3；AI 红队用例 6–7 条。

---

## 2. 继承矩阵：哪些内容只在样章 Spec 里写一次

各章 Spec 的章节编号与样章 Spec **一一对应**（第 0–14 章 + 附录）。下表列出"继承不重写"的部分；各章 Spec 中对应小节只写**增量**。

| 样章 Spec 小节 | 内容 | 各章处理 |
|---|---|---|
| §0.1 关键词约定、§0.2 六条铁律 | MUST/SHOULD/MAY、P0/P1/P2；科学性第一、一套符号、AI 不算数、黄金值对齐、克制审美、无障碍降级 | **原样继承**。各章 §0 只补充"本章特有铁律" |
| §1.3 十条体验原则 | 先现象后公式、近似要付账、三方对账、门控不强迫…… | **原样继承** |
| §3.1 时谐约定、§3.5 单位与 dB 规则 | $e^{j\omega t}$、$e^{-jkr}/r$、$j$；场量 $20\log$、功率量 $10\log$ | **原样继承**。各章 §3 写本章坐标系与符号增量 |
| §4 视觉语言与设计系统 | 语义色 Token、字体、版式网格、动效、图表风格、组件清单 | **原样继承** + 本文 §4 的全书 Token 增量 + 各章 §4 的图元增量 |
| §5.0 页面结构 | 单页长文、粘性图 + 滚动文字、读者接管 | **原样继承** |
| §6.3 知识图谱交互规格 | 力导向 + 主线分带、双视图 FLIP、掌握度着色 | **原样继承** |
| §7.1–§7.4 推导剧场 | `<DerivationPlayer>` 行为、符号注册表格式、推导脚本 DSL | **原样继承**。各章 §7 给出本章 `symbols.yaml` 增量与全部 `derivations/*.yaml` 正式脚本 |
| §8.0 沙盒通用规格 | 内核计算、帧率、URL 序列化、叙事驱动、读者接管、滑块、读数卡、降级、`<KernelPeek>` | **原样继承** |
| §9.2 精度与数据类型 | Float64、弧度、显式种子 PRNG | **原样继承** |
| §10.1–§10.5 AI 副驾 | 三种模式、`CopilotContext`、System Prompt 五铁律、What-If 四段式卡、决策树节点反馈 Schema、防幻觉守卫、提示阶梯 L0–L4 | **原样继承** + 本文 §6/§7 的全书扩展。各章 §10 给出：主线枚举、工具增量、误解库、预置 What-If、Capstone 画布与案例、拦截器、System Prompt 中"科学约定一致"条的本章措辞 |
| §11.2 SRS 机制、§11.3.1 掩膜引擎、§11.4 掌握度回流 | FSRS、IndexedDB、`SrsCard`/`MaskZone` 结构、$M(v)$ 公式 | **原样继承**。各章给出本章卡片、挑战与判题规则 |
| §12 技术架构、§13.2–§13.4 验收 | Next.js + MDX、Zustand、Three.js、KaTeX、Worker、性能预算、无障碍/降级验收 | **原样继承**。各章 §12/§13 只写增量（新渲染技术、新红队用例） |
| 附录 B 文案风格指南 | 语调、180 字上限、好/坏文案对照 | **原样继承** |

> **冲突裁决**：若某章 Spec 与样章 Spec 的继承内容冲突，以**本文**的裁决为准；本文未裁决的，以样章 Spec 为准，并在该章 DL-8（实现说明）中记录。

---

## 3. 全局 ID 命名空间

各章 Spec 内部沿用样章的**局部编号**（D1、S3、G-07、M2、MC-5、A1、LO3、C2、W1、RT-03）。跨章引用与工程数据文件中**必须**使用全局形式：

```
<章号两位>.<局部ID>      例：ch05.D7   ch09.S3   ch03.G-06   ch12.W2
知识图谱节点：            ch03.c.friis  ch05.c.grating  （前缀 chNN. + 样章的 c./ext./app./fr. 结构）
URL 状态键：              ?v=1&sec=9.3&ch09.s3=f6.d10.h12
```

- `kg_nodes.json` 中 `type:"external"` 节点一旦其来源章已实现，**必须**替换为指向真实节点的 `ref` 字段（如 `{"id":"ext.directivity","ref":"ch03.c.directivity"}`），由构建脚本解析为跨章边。
- **对样章的勘误（按全书目录第四节定稿）**：`ext.dipole` 的 `chapter` 由 `"4"` 保持为 `"4"`（→ `ch04.c.halfwave`）；`ext.directivity` 的 `chapter` 由 `"4"` 改为 `"3"`（→ `ch03.c.directivity`）；`app.linkbudget` 的 `chapter` 由 `"7"` 改为 `"3"`（→ `ch03.c.friis`，并经 `ch10.c.satlink`、`ch12.c.e2e` 延伸）。

---

## 4. 全书视觉 Token 增量

样章的语义色是为阵列一章定的。扩展到 12 章后新增两类语义量与一组"介质"面色。**必须**加入全书 `tokens.css` / `tokens.ts`，各章不得私自新增语义色。

| Token | 语义 | 浅色 | 深色 | 用途与配套非色彩编码 |
|---|---|---|---|---|
| `--c-current` | 电流/电荷运动 $I,\mathbf J,q,\mathbf v$ | `#C2337A` | `#F27DB4` | 导线上的电流箭头、电流分布曲线、馈电点；箭头为实心三角 |
| `--c-reactive` | 无功/储能（近场感应场、电抗 $X$、$Q$） | `#8C6A4F` | `#C9A68A` | 近场储能云、无功功率流；一律**虚线**或点状纹理 |
| `--c-medium-1…4` | 介质面色（地面/海水/介质基片/大气/电离层） | `#D9D4C7` `#C3CEDA` `#DCCFE3` `#CFDCCB` | 对应降亮度 | **只作面填充**，不作线条；密度/折射率用同色序列明度梯度表示 |
| `--c-warn` | 警告（`--c-grating` 的全书别名） | `#D12C2C` | `#FF6B6B` | 遮挡、深衰落、物理极限违例、雨衰超限；必配图标或斜线纹理 |

**已有 Token 的全书语义扩展（裁决）**：

- `--c-beam`：除"主瓣/合成方向图"外，统一表示**有功辐射功率流**（坡印廷矢量实部、直射射线、链路预算中的"到达功率"）。
- `--c-efield` / `--c-hfield`：E 面/H 面切面、电场线/磁场线；极化椭圆轨迹用 `--c-efield`。
- `--c-geom`：一切几何量（长度、高度、距离、角度、菲涅耳区半径、仰角）。
- `--c-phase`：一切相位与时延（$kr$、$\Delta\phi$、多普勒相位旋转、群时延）。
- `--c-amp`：一切幅度/权值/系数（反射系数模、抽头幅度、馈源照射锥削）。
- `--c-approx`：被近似丢掉的项、渐近线、经验模型曲线（与"精确解"实线相对，一律灰色虚线）。
- **射线线型**（传播篇）：直射 = `--c-beam` 实线；反射 = `--c-beam` 长虚线；绕射 = `--c-beam` 点线；被吸收/穿透逃逸 = `--c-approx` 渐隐。

---

## 5. 计算内核的全书组织

样章的 `@arraybook/em-kernel` 扩展为多子模块的同一个包（零依赖 TypeScript，Node 与浏览器同构）。各章 Spec §9 定义自己的子模块；**跨章复用只能通过导入，禁止复制实现**。

```
em-kernel/src/
  core/        complex, prng, quad(GL/梯形/自适应), special(Si,Ci,J_n,Fresnel C/S,erf,I0), fft, roots, units(dB/dBm/λ)
  radiation/   ch01–02：hertz（精确三项场）、loop、lw（Liénard–Wiechert 直线运动）、fdtd1d、vdipole
  metrics/     ch03：pattern 指标（HPBW/FNBW/SLL/F/B）、directivity 积分、polarization（Jones/椭圆/PLF）、match（Γ/VSWR/RL）、friis、radar、noise
  wire/        ch04：dipole（任意长度方向图/R_r/X）、mutual（感应电动势法）、yagi、ground（镜像+菲涅耳反射）、helix、lpda、chu
  array/       ch05：即样章的 geometry/weights/steering/impairments/pattern/nullsteer/nearfield
  aperture/    ch06：ft2d、line/circular 源、horn（Fresnel 精确式 + 最佳设计）、reflector（照射/溢漏/Ruze/遮挡）
  patch/       ch07：tlmodel、slots（G1/G12）、cavity、rlc（谐振器 S11）、cp、pifa
  mimo/        ch08：capacity、correlation（ECC）、coupling、diversity、adaptive（MVDR/LMS）、fdtd、cemscale、range（暗室）、nfff、vnacal、gainmeas；另 core/linalg（复矩阵 SVD/特征分解，≤16 阶）
  prop-ground/ ch09：fspl、horizon、profile、fresnelzone、groundrefl、tworay、knifeedge、fieldmap、groundwave、mechanisms
  prop-atmo/   ch10：refractivity、raytrace-tropo、gas（ITU-R P.676）、rain（P.838/P.618）、cloud（P.840）、depol、skynoise、satgeom、satlink、availability
  prop-iono/   ch11：chapman、plasma、ionogram、raytrace-iono、muf、absorption、faraday、gnss、scint
  channel/     ch12：pathloss（Hata/COST-231/38.901）、shadow、fading（瑞利/莱斯）、pdp、doppler（克拉克正弦波叠加）、tdl、ber、mmwave、ris、e2e（全书端到端编排器）
```

- 物理常数**必须**取 CODATA 定义值：$c=299\,792\,458$ m/s，$\mu_0=4\pi\times10^{-7}$ H/m，$\eta_0=376.7303$ Ω，$k_B=1.380649\times10^{-23}$ J/K，$e=1.602176634\times10^{-19}$ C，$m_e=9.1093837\times10^{-31}$ kg，地球半径 $R_e=6371$ km。**不得**用 $120\pi$ 代替 $\eta_0$（故半波振子辐射电阻黄金值为 73.08 Ω 而非教材常见的 73.13 Ω；页面上须以旁注说明这一差别）。
- 每个子模块**必须**有 `test/golden.chNN.test.ts`，逐条实现对应章 Spec 附录 A；参考实现见 `verification/*.py`。

---

## 6. `CopilotContext` 的全书扩展

样章 §10.2 的接口按下述方式泛化（`schemaVersion` 升为 `"1.1"`，对第 5 章向后兼容）：

```typescript
export interface CopilotContext {
  schemaVersion: "1.1";
  chapter: 1|2|3|4|5|6|7|8|9|10|11|12;
  mode: "socratic" | "what_if" | "tradeoff_canvas";
  location: {
    sectionId: string;                       // "9.3"
    activeMainline: string;                  // 取值见各章 Spec §1.2 的主线键
    derivation?: { id: string; stepId: string; depth: "core"|"detail"; approxLedgerOpen: string[] };
  };
  sandboxSnapshot: {
    sandboxId: string;                       // 全局形式 "ch09.S3"
    params: Record<string, number|string|boolean|number[]>;
    computedMetrics: Record<string, number|string|boolean|object>;   // 字段表见各章 Spec §10.2
    recentParameterDelta?: { param: string; from: unknown; to: unknown };
  };
  learnerState: { recentChecks: Array<{id:string;passed:boolean;attempts:number;timestampIso:string}>;
                  triggeredMisconceptions: string[]; hintLevelUsed: number };
  workshopState?: { caseId: string; activeNodeId: string; userEntries: Record<string,string|number> };
  crossChapter?: { masteredNodes: string[]; weakNodes: string[] };   // 供 AI 做"回到第 N 章"的提示
}
```

System Prompt 骨架沿用样章 §10.3.1，仅替换第 1 条"科学约定一致"的章节措辞（各章 Spec §10.3 给出）与导师身份中的章名。

---

## 7. AI 工具的全书注册规则

- 工具名：`em_<域>_<动作>`，全书唯一；跨章通用工具只注册一次：`em_set_sandbox_state`、`rag_lookup_textbook`（样章已定义）、`em_units_convert`（dB/dBm/W、频率/波长/电尺寸互换，**一切单位换算必须走它**）、`em_link_budget`（第 3 章定义完整版，取代样章中的简版，字段向后兼容）。
- 每个工具的服务端实现**必须**直接调用 `em-kernel` 对应函数，保证与沙盒读数逐位一致。
- 防幻觉守卫的"静态常量白名单"按章维护（各章 Spec §10.4），跨章常量（$\eta_0$、$c$、$-174$ dBm/Hz、$2D^2/\lambda$ 等）放全书白名单。

---

## 8. 跨章复用的组件与"回声"设计

下列组件在首次出现的章节实现，后续章节**必须复用同一组件**（读者会认出"老朋友"，这是全书连贯感的来源）：

| 组件 | 首次出现 | 复用处 | 回声文案方向 |
|---|---|---|---|
| `<HertzFieldLines>` 赫兹偶极子场线 | 1.5（预告）/ 2.2 | 4.1（振子上的无数个基本振子） | "还记得那个会呼吸的近场吗？" |
| `<PolarizationViewer>` 极化轨迹 | 3.3 | 4.5 螺旋、7.4 圆极化贴片、10.3 雨致去极化、11.4 法拉第旋转 | 同一个椭圆，不同的成因 |
| `<SmithS11>` 史密斯圆图 + $S_{11}$ | 3.4 | 4.3、7.3、8.5 | "匹配，永远是这张图" |
| `<LinkBudgetWaterfall>` 链路预算瀑布 | 1.6（简版）/ 3.6 | 9.x、10.4、12.5 全书 Capstone | 每一章往瀑布里加一级台阶 |
| `<PhasorChain>` 相量链 | 5.3 | 6.2（求和→积分的"科纽螺线"）、9.5（刀刃绕射）、12.2（随机相量 → 瑞利） | "相量的舞蹈，这次是随机的" |
| `<PsiWindow>` / $u$-$v$ 可见区 | 5.4 | 6.2（口径傅里叶变换的可见区）、8.4（近场平面波谱） | 可见区之外是消逝波 |
| `<ApproxMeter>` 近似误差计 | 5.1 | 2.5、6.3、9.4、11.3 | 每个近似都要付账 |
| `<FresnelZoneView>` 菲涅耳区 | 6.1（口径上的半波带） | 9.3、12.5（RIS 面积判据） | 同一把尺子量口径、量余隙、量智能表面 |
| `<TerrainProfile>` 地形剖面（纵向夸张、地球凸起叠加） | 9.2 / 9.3 | 10.0、10.1、10.3（斜路径剖面） | 把地球放进来之后，一切都画在这张剖面上 |
| `<RayScene>` 射线场景（直射/反射/绕射/折射四种线型；展平与弯曲地球两种几何） | 9.4 | 10.1（对流层射线）、11.3（电离层射线追踪）、12.0 | 射线永远是算出来的 |
| `<LinkBudgetWaterfall>` 的时间轴模式 | 10.4（低轨卫星过顶） | 12.5（S8 端到端设计台） | 瀑布图会"呼吸" |

---

## 9. 需按外部标准原文录入的数据（实现方复核清单）

各章 Spec 已尽量给出可由脚本复算的黄金值。以下数据来自外部标准的**数据表**，本套 Spec 不重印全表，实现方**必须**从原文录入并用官方验证算例复核；凡未复核者，页面须显示"数据待核"角标。

| 数据 | 标准 | 用于 | 本套 Spec 给了什么 |
|---|---|---|---|
| 雨衰系数 $k_R,\alpha_R$ 的拟合常数 | ITU-R P.838-3 | ch10.S2/S3、ch12.S8 | 拟合式形式 + 8 个频点的复算系数与雨衰率（ch10.G-06；28 GHz 见 ch12.G-13） |
| 星地雨衰逐步法 | ITU-R P.618 | ch10.S3/S5/S6 | 内核采用的完整公式形式（ch10 §9.2）+ 5 组内核定义值（ch10.G-07）；**须**再用 ITU-R 验证算例确认 |
| 大气气体谱线参数与线型 | ITU-R P.676 附件 1、2 | ch10.S2 | 物理图像、谱线中心频率与结构性检查（ch10.G-05）；**不给**任何比衰减数值，页面文案以"⟦内核⟧"占位符绑定实时读数 |
| 云雾衰减系数 | ITU-R P.840 | ch10.S0/S2（P1） | 仅接口 |
| 参考大气与折射率 | ITU-R P.453、P.835 | ch10.S1 | $N$ 公式、指数模型常数与复算值（ch10.G-01~G-03） |
| 降雨率 / 零度层高度 | ITU-R P.837、P.839 | ch10.S3、S6 | 仅接口；页面内置"温带 30 / 亚热带 50 / 热带 95 mm/h"为**示意预设**，须带角标 |
| 雨致去极化经验式系数 | ITU-R P.618 | ch10.S4（P1） | 双轴介质物理模型及其黄金值（ch10.G-09）；经验式**不给**系数 |
| 地面电参数 | ITU-R P.527 | ch09.S4/S5/S7 | 4 类典型地面的内核预设值（可改） |
| 地波传播曲线、光滑球面地绕射 | ITU-R P.368、P.526 | ch09.S7 | **未实现**；平地诺顿公式超出适用域时只给提示，不外推 |
| 电离层预报模型 | IRI、ITU-R P.533 / P.1239 | ch11.S1/S4 | **未实现**；本书用查普曼层 + 示意昼夜模型 + 教学吸收模型（$A_0$=430 dB·MHz²），全部带"教学模型"角标 |
| 路径损耗模型系数、适用范围与断点 | 3GPP TR 38.901 表 7.4.1-1；Hata（1980）；COST 231 终期报告 | ch12.S1/S8 | 内核采用的全部公式形式（ch12 §9.2）+ 复算值（ch12.G-01、G-02）；视距概率公式未实现 |
| 抽头延迟线模型 | 3GPP TS 36.104 附录 B | ch12.S3/S5 | 步行/车载/典型城区三张抽头表（ch12 §9.2）及其时延扩展复算值（ch12.G-06：43.1 / 356.7 / 990.9 ns） |
| 调制编码门限（DVB-S2/S2X、5G NR 等） | 各标准原文 | ch10.S5/S6、ch12.S8 | **不给**门限表；页面用单一门限或"香农间隙"教学模型，并注明性质 |

---

## 10. 实现顺序建议

`core` → 第 5 章（样章，验证底座）→ 第 3 章（度量衡组件被全书复用）→ 第 2 章 → 第 1 章 → 第 4、6、7 章 → 第 9 章 → 第 10、11 章 → 第 8 章 → 第 12 章（全书 Capstone 依赖前 11 章的内核）。每章内部按该章 Spec §14 的 M0–M5 推进。

---

## 11. 链路预算瀑布图的槽位约定（全书）

第 3 章定义 `<LinkBudgetWaterfall>` 与槽位协议（`registerSlot` / `setSlot`）。全书统一使用下列槽位 ID；各章沙盒**只能**写入归属于自己的槽位，且每次写入必须携带 `sourceRef`（沙盒全局 ID + 参数快照 URL）。

| 槽位 ID | 瀑布图标签 | 写入方 | 子项（`part`） |
|---|---|---|---|
| `ground` | 地面/遮挡 | ch09.S3（余隙与绕射）、ch09.S5（双径超额损耗）、ch09.S6 | — |
| `atmo` | 大气与雨 | ch10.S2（气体、云）、ch10.S3 / S6（雨衰、雨致噪声） | `gas`、`cloud`、`rain`、`noise` |
| `iono` | 电离层（仅星地与短波场景显示） | ch11.S4（D 层吸收）、ch11.S5（法拉第旋转失配） | `absorption`、`faraday` |
| `fading` | 衰落余量 | ch12.S1（阴影余量）、ch12.S2 / S6（小尺度衰落余量或分集节省） | `shadow`、`smallscale` |

- 瀑布图在第 3 章只显示三个灰色槽位（`ground`、`atmo`、`fading`）；`iono` 由第 11 章注册、默认折叠。
- 第 10 章起瀑布图支持**时间轴模式**（各级台阶为逐时数组）；第 12 章 S8 为其全槽位形态。
- 槽位值持久化键：`arraybook.linkbudget.<presetId>`；瀑布图上任一台阶可点击回到产生它的沙盒状态。**禁止**出现无来源的"其他损耗/其他增益"台阶（各章 AI 红队均有对应用例）。

---

## 12. 数据文件 DSL 的全书增量与构建期校验

**DSL 增量**（相对样章 §7.2 的推导脚本格式与 §6 的图谱格式）：

- `approx` 字段除完整形式 `{id, drop, condition, meter}` 外，允许引用已登记的近似：`{ref: "A3"}`（本章）或 `{ref: "ch02.A4"}`（跨章）；也允许为列表。
- `kg_edges.json` 新增边类型 `forward`（指向后续章节的前向引用）；`kg_nodes.json` 中 `id` 以 `ext.` / `fwd.` 开头的节点必须带 `ref: "chNN.c.xxx"`。
- 推导脚本中含冒号、井号或以引号开头的中文旁白**必须**整体加引号（YAML 标量规则）；本套 Spec 中的全部 YAML/JSON 代码块均已通过解析校验，录入时请保持原样。
- 页面文案中的"⟦内核⟧"占位符（目前仅第 10 章使用）表示该处数值**必须**在渲染时由内核给出，不得写死。

**构建期校验（CI 必须实现，任一失败即阻断发布）**：

1. 全部 `derivations/*.yaml`、`symbols.yaml`、`kg_*.json`、`srs_cards.json` 可解析且符合 JSON Schema；
2. 推导脚本中 `highlight` 的每个键都在该章（或全书）`symbols.yaml` 中注册；`sandbox` 字段指向存在的沙盒；`approx.ref` 指向存在的近似账本条目；
3. 知识图谱的每条边两端节点存在；所有 `ref` 能解析到目标章节的真实节点（**全书零悬空引用**——本套 12 份 Spec 的图谱已按此核对通过）；
4. 各章黄金测试（附录 A）与性质测试（§9.3）全部通过；第 10 章另有 `test:itu`（标准数据对账），第 12 章另有 `test:integration --filter e2e`；
5. 文案 lint：出现"⟦内核⟧"之外的写死标准数值（第 10 章气体吸收）、无来源的余量、未注明定义的相干带宽/相干时间时报警。
