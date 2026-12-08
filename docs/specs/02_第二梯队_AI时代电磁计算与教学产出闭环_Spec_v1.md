# 第二梯队 Spec v1.0：AI 时代电磁计算、6G 前沿与教学产出闭环

> **所属总纲**：[`00_全书升维优化总纲与三梯队演进路线_Spec_v1.md`](./00_全书升维优化总纲与三梯队演进路线_Spec_v1.md)
> **梯队定位**：围绕 AI 时代工科课程的核心竞争力，构建“物理先验 × 数值优化”“6G 近场/通感前沿”“实验报告与代码产出”“课堂演示与教师指南”四项差异化特色闭环。
> **包含项目**：`T2.1` 物理引导反演 vs 纯数据黑箱对比实验、`T2.2` 6G 近场球面聚焦与通感一体化（ISAC）主线贯通、`T2.3` 综合实验结构化报告导出与 Python 复现代码面板、`T2.4` 教师课堂演示模式与附录 F《教师授课指南》。

---

## T2.1 物理引导反演 vs 纯数据黑箱对比实验（P0 · MUST）

### 1. 教学意图与设计原则
全书方法论已多处强调“AI 时代不可轻信黑箱模型，必须以物理守恒律与解析结构为锚”。本模块将该理念落地为一个**可直接动手操作、100% 确定性 Float64 客户端计算**的交互对比实验（遵循铁律 R3，零外部大模型依赖）：
- **核心命题**：给定有限且含噪的近/远场观测样本，试图反演 $N$ 元直线阵列的激励权值（或预测未见扫描角下的方向图）。对比两种方法：
  1. **纯数据黑箱拟合（Unconstrained Black-Box Polynomial / RBF Surrogate）**：仅最小化训练集角度上的均方误差（MSE），不引入麦克斯韦阵列流形与能量/副瓣约束；
  2. **物理引导正则反演（Physics-Informed Constrained Inversion）**：显式嵌入阵因子流形矩阵 $\boldsymbol{A}(\theta)$、可见区采样边界 $|u|\le 1$ 与最小能量 / 旁瓣正则项 $\lambda \|\boldsymbol{w}\|_2^2$。
- **核心顿悟（Aha Moment）**：
  - 在训练角度区间（内插区，例如 $\theta \in [-30^\circ, 30^\circ]$）内，纯数据黑箱的拟合误差极低，看似“完胜”；
  - 一旦进入未观测角度（外推区，$|\theta| > 30^\circ$）或观测数据存在轻微噪声/阵元故障时，纯数据黑箱剧烈震荡甚至出现违背能量守恒的伪旁瓣，而物理引导模型凭借流形先验与物理守恒约束保持精准外推与鲁棒重构！

### 2. 严格数学模型与内核设计（`src/kernel/aiPhysics/arrayInversion.ts`）

设 $N$ 元均匀直线阵（默认 $N = 8$，间距 $d/\lambda = 0.5$），真实目标方向图由给定扫描角 $\theta_0$ 与切比雪夫/均匀加权权向量 $\boldsymbol{w}_{\mathrm{true}} \in \mathbb{C}^N$（归一化 $\|\boldsymbol{w}_{\mathrm{true}}\|_2 = 1$）生成：
$$F_{\mathrm{true}}(u) = \sum_{n=0}^{N-1} w_{\mathrm{true},n}\,\mathrm{e}^{\mathrm{j} 2\pi (d/\lambda) n u}, \quad u = \sin\theta \in [-1, 1]$$

在训练观测集合 $\mathcal{U}_{\mathrm{train}} = \{u_1,\dots,u_M\} \subset [-u_{\max}, u_{\max}]$（默认 $u_{\max} = 0.5$，即 $|\theta| \le 30^\circ$）上采集含确定性高斯白噪声（由固定种子控制，便于复现）的复/幅值样本 $y_m = F_{\mathrm{true}}(u_m) + \epsilon_m$：

1. **纯数据黑箱模型（$P$ 阶无物理约束多项式 / 高斯核回归）**：
   - 在特征空间 $\boldsymbol{\Phi}(u) = [1, u, u^2, \dots, u^P]$（或局部 RBF 基 $\exp(-(u-c_k)^2/(2\sigma^2))$，默认 $P = \min(M-1, 10)$）上求解无物理约束最小二乘（配极小岭项 $10^{-10}$ 保证数值稳定）：
     $$\hat{\boldsymbol{\alpha}}_{\mathrm{bb}} = \arg\min_{\boldsymbol{\alpha}} \|\boldsymbol{\Phi}_{\mathrm{train}}\boldsymbol{\alpha} - \boldsymbol{y}\|_2^2 + 10^{-10}\|\boldsymbol{\alpha}\|_2^2$$
   - 预测输出：$\hat{F}_{\mathrm{bb}}(u) = \boldsymbol{\Phi}(u)\hat{\boldsymbol{\alpha}}_{\mathrm{bb}}$。
2. **物理引导反演模型（阵列流形 + Tikhonov 能量守恒约束）**：
   - 构造阵列导向矩阵 $[\boldsymbol{A}_{\mathrm{train}}]_{m,n} = \mathrm{e}^{\mathrm{j} 2\pi (d/\lambda) n u_m}$，施加能量正则化 $\lambda_{\mathrm{reg}}$（L-curve 自动或滑块可调）与可选对称性先验：
     $$\hat{\boldsymbol{w}}_{\mathrm{pi}} = \left(\boldsymbol{A}_{\mathrm{train}}^{\mathrm{H}}\boldsymbol{A}_{\mathrm{train}} + \lambda_{\mathrm{reg}}\boldsymbol{I}_N\right)^{-1}\boldsymbol{A}_{\mathrm{train}}^{\mathrm{H}}\boldsymbol{y}$$
   - 预测输出：$\hat{F}_{\mathrm{pi}}(u) = \boldsymbol{a}^{\mathrm{T}}(u)\hat{\boldsymbol{w}}_{\mathrm{pi}}$，并可直接校验辐射能量守恒积分 $\int_{-1}^{1} |\hat{F}(u)|^2\,\mathrm{d}u$ 与权值重构相对误差 $\|\hat{\boldsymbol{w}}_{\mathrm{pi}} - \boldsymbol{w}_{\mathrm{true}}\|_2 / \|\boldsymbol{w}_{\mathrm{true}}\|_2$。

### 3. 交互参数与可视化规格
- **建议落位**：第 8 章《现代天线工程》新增 §8.4b「物理引导反演与数据驱动黑箱的边界对比」（紧接 §8.4 全波计算电磁学选型之后，呼应“仿真—数据—物理先验”完整链路；同时在全书首页方法论图谱 `#methodology` 提供直达入口）。*（落位可在总纲决策门 2 确认）*
- **可调滑块（4 个，精炼聚焦）**：
  1. 训练观测样本数 $M \in [6, 24]$（默认 $12$）；
  2. 观测角覆盖半宽 $\theta_{\mathrm{obs}} \in [20^\circ, 70^\circ]$（默认 $35^\circ$，自动灰影标示“内插区”与“未见外推区”）；
  3. 观测信噪比 $\mathrm{SNR} \in [5, 40]\,\mathrm{dB}$（默认 $20\,\mathrm{dB}$）；
  4. 物理正则系数 $\log_{10}\lambda_{\mathrm{reg}} \in [-5, 0]$（默认 $-2$）。
- **双联视图**：
  - **主图（方向图叠加对照，dB 尺度）**：虚灰线为真值 $F_{\mathrm{true}}(\theta)$，实蓝线（`--c-beam`）为物理引导反演，警示红/橙虚线（`--c-warn`）为纯数据黑箱，散点标出训练观测点；底部色带清晰标注「训练内插区」与「未见外推区」；
  - **副图（指标对照表 + 能量守恒审计）**：实时展示内插 RMSE、外推 RMSE、总辐射功率比 $\hat{P}_{\mathrm{rad}}/P_{\mathrm{true}}$，当纯数据黑箱在外推区超出能量守恒阈值（如 $> 1.25$ 或发散 $> +6\,\mathrm{dB}$）时触发非色彩警示标语。

### 4. 黄金数值验收基准（`src/kernel/aiPhysics.test.ts`）
- 无噪满秩条件（$M=16, \mathrm{SNR}=\infty, \lambda_{\mathrm{reg}}=10^{-10}$）：物理引导模型外推 RMSE $< 10^{-8}$，权值重构误差 $< 10^{-8}$；
- 窄角含噪外推条件（$N=8, M=12, \theta_{\mathrm{obs}}=30^\circ, \mathrm{SNR}=20\,\mathrm{dB}, \lambda_{\mathrm{reg}}=10^{-2}$）：物理引导模型外推 RMSE 显著低于纯数据黑箱模型（至少降低 60% 以上），且满足能量守恒偏差 $< 15\%$；
- 所有复矩阵求逆采用列主元高斯消去或 Cholesky 分解（Float64），严禁出现 `NaN` / `Infinity`。

---

## T2.2 6G 前沿主线贯通：近场 XL-MIMO 球面聚焦与通感一体化 ISAC（P0 · MUST）

### 1. 教学意图
当前教材对 5G/RIS 已有涉猎，但 6G 最具颠覆性的两大电磁范式演进尚未串成体系：
1. **超大孔径近场通信（XL-MIMO / 球面波束聚焦）**：当阵面尺寸 $D$ 与工作频率（如 6G 上 6 GHz / 15 GHz / 28 GHz）同步增大时，夫琅禾费远场边界 $R_{\mathrm{ff}} = 2D^2/\lambda$ 扩展至数十米甚至百米，用户常态化落入**辐射近场（菲涅耳区）**——打破第 2 章远场平面波假设，并使第 8 章视距 MIMO 从“远场秩 1 塌缩”跃升为“近场多流空间复用”及**距离-角度二维波束聚焦（Beam Focusing）**。
2. **通感一体化（ISAC）**：同一套射频与相控阵硬件同时承担通信传输（第 3 章弗里斯公式 $1/R^2$ + 第 8 章 MIMO 容量）与目标雷达感知（第 3 章雷达方程 $1/R^4$ + 第 5 章波束扫描 + 第 12 章时延-多普勒双扩展信道），在功率、波束与自由度上呈现典型 T6 帕累托折衷。

### 2. 新增物理计算内核（`src/kernel/frontier6g/`）

#### 2.1 近场球面波束聚焦内核（`nearFieldFocusing.ts`）
对位于 $y$ 轴上的 $N$ 元均匀直线阵（阵元坐标 $y_n = \left(n - \frac{N-1}{2}\right)d$，总孔径 $D = (N-1)d$）：
- 瑞利（夫琅禾费）远场距离：$R_{\mathrm{ff}} = \frac{2D^2}{\lambda}$；菲涅耳区下界：$R_{\mathrm{F}} = 0.62\sqrt{\frac{D^3}{\lambda}}$。
- 精确球面波距离：$r_n(r, \theta) = \sqrt{r^2 + y_n^2 - 2 r y_n \sin\theta}$。
- 对比两种波束赋形权向量（均归一化 $\|\boldsymbol{w}\|_2 = 1$）：
  1. **传统远场平面波导引（Beam Steering）**：$w_{\mathrm{ff},n} = \frac{1}{\sqrt{N}}\mathrm{e}^{-\mathrm{j} k y_n \sin\theta_0}$（只控角度，不控距离）；
  2. **近场球面共轭聚焦（Beam Focusing）**：$w_{\mathrm{nf},n} = \frac{1}{\sqrt{N}}\mathrm{e}^{+\mathrm{j} k (r_n(r_0,\theta_0) - r_0)}$（补偿精确球面波前曲率，在 $(r_0, \theta_0)$ 处形成能量焦点）。
- 计算给定径向剖面 $r \in [R_{\mathrm{min}}, 2R_{\mathrm{ff}}]$ 与二维 $(x, y)$ 平面的归一化阵因子能量密度 $|F(r, \theta)|^2$、3 dB 聚焦景深（Depth of Focus, $\mathrm{DoF}$）以及同角度两个不同距离用户之间的干扰抑制比（SIR）。

#### 2.2 通感一体化帕累托权衡内核（`isacTradeoff.ts`）
建立通信与感知共享发射功率 $P_{\mathrm{t}}$（按 $\rho \in [0.05, 0.95]$ 分配给通信波束、$1-\rho$ 分配给感知波束，或共享波束加权系数 $\alpha$）的联立物理模型：
- **通信速率（bps/Hz）**：基于第 3 章弗里斯单程路径损耗 $L_{\mathrm{comm}} = \left(\frac{4\pi R_{\mathrm{c}}}{\lambda}\right)^2$ 与加性高斯白噪声，计算频谱效率 $C(\rho) = \log_2(1 + \mathrm{SNR}_{\mathrm{comm}}(\rho))$；
- **感知精度（测距/测角克拉美—罗下界 CRLB）**：基于第 3 章雷达双程方程 $P_{\mathrm{echo}} \propto \frac{P_{\mathrm{s}} G^2 \lambda^2 \sigma_{\mathrm{rcs}}}{(4\pi)^3 R_{\mathrm{t}}^4}$，在复基带加性白噪声模型下（令 $B_{\mathrm{rms}}$ 为信号 Gabor 有效均方根带宽，如矩形谱 $B_{\mathrm{rms}} = B/\sqrt{12}$），计算测距标准差下界 $\sigma_R = \frac{c}{4\pi B_{\mathrm{rms}}\sqrt{2\cdot \mathrm{SNR}_{\mathrm{echo}}}}$ 与测角标准差下界 $\sigma_\theta \propto \frac{\mathrm{HPBW}}{\sqrt{2\cdot \mathrm{SNR}_{\mathrm{echo}}}}$；
- 输出完整帕累托前沿曲线 $(C, 1/\sigma_R)$，直观标示“纯通信点”“纯感知点”与“ISAC 联合增益区”（复用共享波束时超越时分正交基线）。

### 3. 章节落位与全书联动
- **近场 XL-MIMO 聚焦沙盒**：落位于第 8 章 §8.1 末尾（作为“从远场 MIMO 迈向 6G 近场 XL-MIMO”进阶实验），并在第 2 章 §2.3（$2D^2/\lambda$ 远场判据）末尾增加跨章导引链接。
- **ISAC 通感一体化沙盒**：落位于第 12 章 §12.6（将原 §12.6 扩充为“毫米波稀疏信道、智能超表面 RIS 与通感一体化 ISAC”），串联第 3 章雷达方程、第 5 章相控阵与第 12 章多径多普勒信道。
- **全书主线呼应**：在 `BOOK_SEARCH_INDEX` 与附录 E 术语表中同步收录 `XL-MIMO`、`Beam Focusing`、`ISAC`、`CRLB`。

### 4. 黄金数值验收基准（`src/kernel/frontier6g.test.ts`）
- $f = 28\,\mathrm{GHz}$ ($\lambda = 10.7069\,\mathrm{mm}$), $N = 64$, $d = \lambda/2$ 时，孔径 $D = 63\lambda/2 = 0.3373\,\mathrm{m}$，菲涅耳区下界 $R_{\mathrm{F}} = 1.1736\,\mathrm{m}$，夫琅禾费远场距离 $R_{\mathrm{ff}} = 2D^2/\lambda = 21.2478\,\mathrm{m} \pm 0.01\,\mathrm{m}$；
- 在近场聚焦点 $(r_0 = 2.0\,\mathrm{m}, \theta_0 = 0^\circ)$（位于菲涅耳区内 $R_{\mathrm{F}} < r_0 \ll R_{\mathrm{ff}}$）处：近场球面聚焦峰值归一化功率严格等于 $1.000$（$0\,\mathrm{dB}$），而传统远场平面波权值因球面波前相位失配，在该点的归一化增益跌落至 $0.1697$（$-7.70\,\mathrm{dB} \pm 0.05\,\mathrm{dB}$）；在 $r_0 = 3.0\,\mathrm{m}$ 处亦存在 $-3.33\,\mathrm{dB}$ 损耗；
- 当 $r_0 \gg R_{\mathrm{ff}}$（如 $r_0 = 10 R_{\mathrm{ff}}$）时，近场聚焦与远场导引增益差值缩至 $-0.0006\,\mathrm{dB}$（误差 $< 0.01\,\mathrm{dB}$），验证极限退化自洽性；
- ISAC 帕累托曲线满足单调性：$\rho$ 增大时通信速率严格单调增、感知 $\mathrm{SNR}_{\mathrm{echo}}$ 严格单调减，且雷达回波随目标距离 $R_{\mathrm{t}}$ 严格满足 $1/R_{\mathrm{t}}^4$（距离翻倍回波降 $12.04\,\mathrm{dB}$）。

---

## T2.3 综合设计实验报告导出与最小可运行 Python 复现代码（P0 · MUST）

### 1. 教学与工程目标
数字教材不仅要“看得懂、调得动”，更要能直接形成课程实验作业成果，并衔接科研/工程代码能力。本模块在全书 **6 个核心综合设计实验**中，统一接入一套轻量、零冗余的「实验成果工具条」：
1. **第 4 章 §4.8**：线天线综合设计实验（振子/八木/单极与 Chu 极限）
2. **第 5 章 §5.11**：相控阵综合设计实验（阵元数、扫描角、副瓣电平与无栅瓣设计；依赖 T1.4 对 `bookCatalog.ts` 与 `ch05/index.html` §5.11 编号的对齐）
3. **第 7 章 §7.7**：微带贴片天线综合设计实验（基片选型、尺寸综合与圆极化/S11）
4. **第 8 章 §8.7**：现代 MIMO 与自适应波束综合实验
5. **第 10 章 §10.7**：$K_{\mathrm{a}}$ 频段星地链路与降雨可用度综合设计实验
6. **第 12 章 §12.7**：全书端到端无线系统综合设计实验（S8）

### 2. 统一数据结构（`src/utils/labReportGenerator.ts`）

```typescript
export interface LabParameterRow {
  symbol: string;       // 如 "f", "N", "d/λ"
  label: string;        // 如 "工作频率"
  value: string;        // 如 "28.00"
  unit: string;         // 如 "GHz"
}

export interface LabMetricRow {
  label: string;        // 如 "方向性系数 D"
  value: string;        // 如 "18.42 dBi"
  target?: string;      // 如 "≥ 18.0 dBi"
  passed?: boolean;
}

export interface LabReportPayload {
  labId: 'ch04' | 'ch05' | 'ch07' | 'ch08' | 'ch10' | 'ch12';
  chapter: ActiveChapter;
  section: string;
  title: string;
  studyTrack: StudyTrackId;
  studentName?: string;     // 导出弹窗可选填写，不强制、不上传服务器
  studentId?: string;
  parameters: LabParameterRow[];
  metrics: LabMetricRow[];
  methodologyTags: MethodId[];
  keyFormulaTex: string[];  // 用于 Markdown 报告中的 LaTeX 公式块
  physicalNotes: string[];  // 自动生成的物理结论/违例诊断摘要
  pythonSnippet: string;    // 绑定当前滑块参数的最小可运行 NumPy 复现脚本
}
```

### 3. 功能细节（MUST）
1. **导出 Markdown 实验报告（`.md`）**：
   - 自动生成结构规范的实验报告，包含：实验基本信息、当前参数表、核心指标与达标判定表、物理公式依据、物理极限与折衷分析摘要、以及“学生思考与改进记录”留白区；
   - 文件名格式：`EM-Lab-ChNN-YYYYMMDD.md`。
2. **打印 / 导出 PDF 友好视图**：
   - 依托专用 `@media print` 样式表，一键调用 `window.print()` 输出干净的 A4 纸墨排版报告（隐藏滑块与导航栏，保留参数表、核心结论与关键公式）。
3. **最小可运行 Python（NumPy）复现代码面板**：
   - 折叠式抽屉「查看 Python (NumPy) 复现代码」，**实时将学生当前滑块参数注入脚本顶部常量区**；
   - 脚本仅依赖 Python 标准库 + `numpy`（可选 `matplotlib` 绘图行以注释/极简形式给出），严格采用与本书一致的 CODATA 常数（`C0 = 299792458.0`, `ETA0 = 376.730313668`）；
   - 提供「一键复制代码」按钮，并在代码注释中标明对应本书公式编号；
   - **一致性约束**：Python 脚本中的核心公式与前端 Float64 TS 内核逐项等价，确保学生本地运行 Python 后打印的关键读数与网页读数一致（相对误差 $< 10^{-4}$）。

### 4. 验收标准
- **单元测试（`src/utils/labReportGenerator.test.ts`）**：
  - 验证 6 个实验的 Markdown 生成结果含合法表格语法、零 `undefined`/`NaN`、公式定界符配对完整；
  - 验证 6 个 Python 模板参数注入正确，且可通过基础语法检查（配对括号、合法浮点字面量、CODATA 常数一致）。

---

## T2.4 教师课堂演示模式与附录 F《教师授课指南》（P1 · SHOULD）

### 1. 教师课堂演示模式（Presenter Mode）

#### 1.1 解决痛点
教师在教室投影仪或电子白板（16:9，常在强光下观看）授课时，常规阅读视图字号偏小、边栏占比大，且随堂预测题答案容易被学生提前看到。

#### 1.2 交互与样式契约
- **触发方式**：
  - 顶部工具栏（扉页与各章 topbar）增加克制的「演示」切换按钮，或使用快捷键 `Alt + P`（避免与浏览器打印 `Ctrl+P` 冲突）；
  - 状态挂载至 `document.documentElement.dataset.presenter = 'on' | 'off'`，并通过 `postMessage({ type: 'em-presenter', enabled })` 同步至第 5 章 iframe。
- **开启后的界面变化（CSS 声明式驱动，零逻辑侵入）**：
  1. **字号与画布放大**：正文基准字号放大至 `1.18rem`（行高 `1.75`），KaTeX 展示公式放大 `1.22×`，交互沙盒容器放宽最大宽度（最大 `1360px`），画布高度按比例扩展；
  2. **去噪聚焦**：自动收起左侧常驻目录边栏（保留点击唤出按钮）与页脚次要编目信息，将课堂屏幕面积留给公式与物理画布；
  3. **预测题一键遮蔽 / 揭晓**：演示模式下自动启用「课堂提问遮蔽（默认隐藏所有随堂预测/思辨题的解析与答案区，显示醒目按钮『揭晓解析』，供教师先让全班投票再点击揭示）」；
  4. **高对比度投影适配**：边框与网格线微增对比度，确保弱光/强光投影均可清晰辨识。

### 2. 附录 F《教师授课指南》（`src/data/teacherGuideData.ts` + `src/publication/TeacherGuideSection.tsx`）
在扉页 `#appendix` 末尾新增 **附录 F**（可折叠/标签页切换，不干扰学生主阅读流），包含三部分结构化教学资产：
1. **48 / 64 学时周次教学进度表**：严格引用 `T1.1` 的 `STUDY_TRACK_PLANS` 动态计算每章学时，按 16 周教学日历给出每周讲授内容、推荐当堂演示沙盒编号（如 `Ch05 S3 可见区平移`）与课后实验作业；
2. **全书 12 章高频认知误区速查库**：每章精选 2–3 条一线教学最常见的学生误区（例如：把自由空间路径损耗的 $f^2$ 误当成空气吸收、把反射面增益误当成无中生有放大能量、把半波振子辐射电阻 $73.08\,\Omega$ 当作焦耳发热电阻等），配对应破除误区的交互演示步骤；
3. **翻转课堂与 AI 时代思辨讨论议题**：每篇精选 4 个高阶课堂研讨题（可直接投影发起小组讨论），衔接 T1–T8 跨课程方法论与国家工程案例。

### 3. 第二梯队代码落位与验收清单
- **新增文件**：
  - `src/kernel/aiPhysics/arrayInversion.ts` + `src/kernel/aiPhysics.test.ts`
  - `src/kernel/frontier6g/nearFieldFocusing.ts` + `src/kernel/frontier6g/isacTradeoff.ts` + `src/kernel/frontier6g.test.ts`
  - `src/components/PhysicsGuidedInversionSandbox.tsx`
  - `src/components/NearFieldFocusingSandbox.tsx`
  - `src/components/IsacTradeoffSandbox.tsx`
  - `src/utils/labReportGenerator.ts` + `src/utils/labReportGenerator.test.ts`
  - `src/components/LabExportToolbar.tsx`
  - `src/data/teacherGuideData.ts` + `src/publication/TeacherGuideSection.tsx`
- **修改文件**：
  - `src/publication/PublicationContext.tsx` & `src/App.tsx`（接入 `presenterMode` 与 `Alt+P` 快捷键）
  - `src/styles/book.css`（新增 `[data-presenter="on"]` 与 `@media print` 报告打印规则）
  - `src/chapters/Chapter02.tsx`（§2.3 增加 6G 近场跨章导引）、`Chapter04.tsx`、`Chapter05.tsx`、`Chapter07.tsx`、`Chapter08.tsx`、`Chapter10.tsx`、`Chapter12.tsx`（挂载实验导出工具条与新增沙盒）
  - `src/publication/BookFrontMatter.tsx`（挂载附录 F 与 AI 专题入口）
- **终验门控**：所有新内核黄金值单测 + 报告/Python 生成单测 + `tsc` / `lint` / `build` + Playwright 检查演示模式大屏效果与新增 3 个沙盒浅/深主题交互。
