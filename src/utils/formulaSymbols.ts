/**
 * Formula Symbol & Function Semantic Lexicon + Derivation Auto-Annotator
 * =========================================================================
 * Powers:
 *  1. Consistent semantic colorization of key variables & functions across all 12 chapters' derivations.
 *  2. Rich hover/focus popovers explaining each colored variable/function's physical meaning, category & unit.
 *  3. Pure, KaTeX-safe TeX expansion (\T{tag}{expr} + auto-annotation of unambiguous domain symbols).
 */

export type SemanticRole =
  | 'efield'
  | 'hfield'
  | 'current'
  | 'phase'
  | 'geom'
  | 'beam'
  | 'amp'
  | 'reactive'
  | 'warn'
  | 'approx'
  | 'ok';

export interface RoleMeta {
  label: string;
  cssVar: string;
}

export const SEMANTIC_ROLE_META: Record<SemanticRole, RoleMeta> = {
  efield: { label: '电场 / 电通量', cssVar: 'var(--c-efield)' },
  hfield: { label: '磁场 / 磁流源', cssVar: 'var(--c-hfield)' },
  current: { label: '电流 / 激励源', cssVar: 'var(--c-current)' },
  phase: { label: '相位 / 频散 / 变换', cssVar: 'var(--c-phase)' },
  geom: { label: '几何尺度 / 波长 / 角度', cssVar: 'var(--c-geom)' },
  beam: { label: '辐射功率 / 波束 / 增益', cssVar: 'var(--c-beam)' },
  amp: { label: '阻抗 / 效率 / 幅度系数', cssVar: 'var(--c-amp)' },
  reactive: { label: '近场储能 / 互耦 / 介质', cssVar: 'var(--c-reactive)' },
  warn: { label: '损耗 / 衰落 / 物理边界', cssVar: 'var(--c-warn)' },
  approx: { label: '近似项 / 校准误差', cssVar: 'var(--c-approx)' },
  ok: { label: '同相叠加 / 达标条件', cssVar: 'var(--c-ok)' },
};

export interface FormulaSymbolEntry {
  id: string;
  symbolTex: string;
  name: string;
  role: SemanticRole;
  kind?: '变量' | '函数' | '物理常数' | '物理项' | '性能指标' | '矢量 / 矩阵';
  unit?: string;
  meaning: string;
  note?: string;
}

/**
 * Curated EM & Radiowave Propagation symbol & function lexicon (Ch01–Ch12).
 */
export const FORMULA_SYMBOL_LEXICON: Record<string, FormulaSymbolEntry> = {
  // ---- Electric Field & Potential ----
  E: {
    id: 'E',
    symbolTex: 'E',
    name: '电场强度幅值 / 标量分量',
    role: 'efield',
    kind: '变量',
    unit: 'V/m',
    meaning: '表征空间某点电磁波的电场强弱，远场区幅值按 1/r 衰减。',
  },
  E_vec: {
    id: 'E_vec',
    symbolTex: '\\boldsymbol{E}',
    name: '电场强度矢量',
    role: 'efield',
    kind: '矢量 / 矩阵',
    unit: 'V/m',
    meaning: '包含空间方向与复相位的三维电场矢量，决定天线极化状态。',
  },
  E_theta: {
    id: 'E_theta',
    symbolTex: 'E_\\theta',
    name: '极角电场分量',
    role: 'efield',
    kind: '变量',
    unit: 'V/m',
    meaning: '球坐标系中沿 θ 方向的横向辐射电场分量，是线振子远场主极化分量。',
  },
  E_phi: {
    id: 'E_phi',
    symbolTex: 'E_\\varphi',
    name: '方位角电场分量',
    role: 'efield',
    kind: '变量',
    unit: 'V/m',
    meaning: '球坐标系中沿 φ 方向的水平横向电场分量，常对应磁偶极子或水平极化波。',
  },
  E_r: {
    id: 'E_r',
    symbolTex: 'E_r',
    name: '径向电场分量',
    role: 'efield',
    kind: '变量',
    unit: 'V/m',
    meaning: '沿传播径向 r 的纵向电场分量，随 1/r²、1/r³ 迅速衰减，仅存在于近场区。',
  },
  E_x: {
    id: 'E_x',
    symbolTex: 'E_x',
    name: 'x 方向电场分量',
    role: 'efield',
    kind: '变量',
    unit: 'V/m',
    meaning: '直角坐标系中沿 x 轴的电场分量，与 E_y 共同决定波的极化椭圆。',
  },
  E_y: {
    id: 'E_y',
    symbolTex: 'E_y',
    name: 'y 方向电场分量',
    role: 'efield',
    kind: '变量',
    unit: 'V/m',
    meaning: '直角坐标系中沿 y 轴的横向电场分量，在平面波传播中与磁场 H_z 正交。',
  },
  E_z: {
    id: 'E_z',
    symbolTex: 'E_z',
    name: 'z 方向电场分量',
    role: 'efield',
    kind: '变量',
    unit: 'V/m',
    meaning: '沿垂直轴 z 的电场分量（如微带贴片 TM₁₀ 腔模电场或垂直极化地波）。',
  },
  E_a: {
    id: 'E_a',
    symbolTex: 'E_{\\mathrm{a}}',
    name: '口径面切向电场分布',
    role: 'efield',
    kind: '函数',
    unit: 'V/m',
    meaning: '喇叭、抛物面等口径天线开口平面上的切向场分布，其二维傅里叶变换即远场方向图。',
  },
  E_a_vec: {
    id: 'E_a_vec',
    symbolTex: '\\boldsymbol{E}_{\\mathrm{a}}',
    name: '口径切向电场矢量',
    role: 'efield',
    kind: '矢量 / 矩阵',
    unit: 'V/m',
    meaning: '口径面上的切向电场分布矢量，通过等效原理转为等效磁流源 M_s。',
  },
  E_0: {
    id: 'E_0',
    symbolTex: 'E_0',
    name: '参考 / 入射电场振幅',
    role: 'efield',
    kind: '变量',
    unit: 'V/m',
    meaning: '平面波或直射路径的参考电场峰值幅度。',
  },
  E_1: {
    id: 'E_1',
    symbolTex: 'E_1',
    name: '第 1 路 / 正交电场分量',
    role: 'efield',
    kind: '变量',
    unit: 'V/m',
    meaning: '双路干涉或正交极化分解中的第一分量电场幅度。',
  },
  E_2: {
    id: 'E_2',
    symbolTex: 'E_2',
    name: '第 2 路 / 正交电场分量',
    role: 'efield',
    kind: '变量',
    unit: 'V/m',
    meaning: '双路干涉或正交极化分解中的第二分量电场幅度。',
  },
  disp_current: {
    id: 'disp_current',
    symbolTex: '\\varepsilon_0\\,\\frac{\\partial E_y}{\\partial t}',
    name: '麦克斯韦位移电流密度',
    role: 'efield',
    kind: '物理项',
    unit: 'A/m²',
    meaning: '随时间变化的电场等效产生的涡旋磁场源；没有位移电流就没有电磁波传播。',
  },

  // ---- Magnetic Field & Equivalent Magnetic Current ----
  H: {
    id: 'H',
    symbolTex: 'H',
    name: '磁场强度幅值',
    role: 'hfield',
    kind: '变量',
    unit: 'A/m',
    meaning: '表征电磁波的磁场强弱，远场平面波中满足 |H| = |E| / η₀。',
  },
  H_vec: {
    id: 'H_vec',
    symbolTex: '\\boldsymbol{H}',
    name: '磁场强度矢量',
    role: 'hfield',
    kind: '矢量 / 矩阵',
    unit: 'A/m',
    meaning: '三维磁场矢量，在远场区与电场矢量 E 及传播方向 r̂ 构成右手正交系。',
  },
  H_phi: {
    id: 'H_phi',
    symbolTex: 'H_\\varphi',
    name: '方位角磁场分量',
    role: 'hfield',
    kind: '变量',
    unit: 'A/m',
    meaning: '球坐标系中沿 φ 方向环绕电流轴的磁场分量，与 E_θ 构成远场横电磁波。',
  },
  H_theta: {
    id: 'H_theta',
    symbolTex: 'H_\\theta',
    name: '极角磁场分量',
    role: 'hfield',
    kind: '变量',
    unit: 'A/m',
    meaning: '沿球坐标 θ 方向的磁场分量，常与水平极化 E_φ 或磁偶极子配对。',
  },
  H_z: {
    id: 'H_z',
    symbolTex: 'H_z',
    name: 'z 方向磁场分量',
    role: 'hfield',
    kind: '变量',
    unit: 'A/m',
    meaning: '沿 z 轴的横向磁场分量，在 1D 平面波接力中与 E_y 互相激发。',
  },
  M_s: {
    id: 'M_s',
    symbolTex: '\\boldsymbol{M}_{\\mathrm{s}}',
    name: '等效面磁流密度',
    role: 'hfield',
    kind: '矢量 / 矩阵',
    unit: 'V/m',
    meaning: '由惠更斯等效原理 M_s = −n̂ × E_a 定义的口径等效磁流，是缝隙与口径辐射核心源项。',
  },
  mag_moment: {
    id: 'mag_moment',
    symbolTex: 'm',
    name: '磁偶极矩',
    role: 'hfield',
    kind: '变量',
    unit: 'A·m²',
    meaning: '小电流环的面积与电流之积 m = I·A，是磁偶极子辐射的源强度量。',
  },

  // ---- Currents, Sources, Acceleration & Vector Potential ----
  I: {
    id: 'I',
    symbolTex: 'I',
    name: '激励电流复振幅',
    role: 'current',
    kind: '变量',
    unit: 'A',
    meaning: '流过导线或馈电端口的时谐电流幅值，是激发电磁辐射的物理源。',
  },
  I_z: {
    id: 'I_z',
    symbolTex: 'I(z)',
    name: '沿振子轴电流分布函数',
    role: 'current',
    kind: '函数',
    unit: 'A',
    meaning: '对称振子导线上的驻波正弦电流分布 I_m sin[k(l − |z|)]，两端电流为零。',
  },
  I_m: {
    id: 'I_m',
    symbolTex: 'I_{\\mathrm{m}}',
    name: '波腹最大电流幅值',
    role: 'current',
    kind: '变量',
    unit: 'A',
    meaning: '对称振子正弦电流分布的峰值电流，辐射电阻 R_r 通常折算至波腹电流处。',
  },
  I_in: {
    id: 'I_in',
    symbolTex: 'I_{\\mathrm{in}}',
    name: '馈电端口输入电流',
    role: 'current',
    kind: '变量',
    unit: 'A',
    meaning: '天线中心馈电点处的实际流入电流，满足 I_in = I_m sin(kl)。',
  },
  J_s: {
    id: 'J_s',
    symbolTex: '\\boldsymbol{J}_{\\mathrm{s}}',
    name: '等效面电流密度',
    role: 'current',
    kind: '矢量 / 矩阵',
    unit: 'A/m',
    meaning: '导体表面真实面电流或惠更斯面上的等效电流源 J_s = n̂ × H_a。',
  },
  J_vec: {
    id: 'J_vec',
    symbolTex: '\\boldsymbol{J}',
    name: '体电流密度矢量',
    role: 'current',
    kind: '矢量 / 矩阵',
    unit: 'A/m²',
    meaning: '麦克斯韦—安培方程中的传导电流源密度，是激发磁矢量位 A 与辐射场的根本源项。',
  },
  Z_mat: {
    id: 'Z_mat',
    symbolTex: '\\boldsymbol{Z}',
    name: '多端口互阻抗矩阵',
    role: 'reactive',
    kind: '矢量 / 矩阵',
    unit: 'Ω',
    meaning: '对角元为各阵元自阻抗、非对角元为互阻抗 Z_mn，联立 [Z][I]=[V] 求解阵列互耦电流。',
  },
  A_vec: {
    id: 'A_vec',
    symbolTex: '\\boldsymbol{A}',
    name: '推迟磁矢量位',
    role: 'current',
    kind: '矢量 / 矩阵',
    unit: 'Wb/m',
    meaning: '由电流源与推迟格林函数卷积得到的辅助势函数，满足 B = ∇ × A，简化场求解。',
  },
  A_r: {
    id: 'A_r',
    symbolTex: 'A_r',
    name: '磁矢量位径向分量',
    role: 'current',
    kind: '变量',
    unit: 'Wb/m',
    meaning: '将 z 向矢量位投影到球坐标径向 r̂ 方向的分量 A_z cosθ。',
  },
  A_theta: {
    id: 'A_theta',
    symbolTex: 'A_\\theta',
    name: '磁矢量位极角分量',
    role: 'current',
    kind: '变量',
    unit: 'Wb/m',
    meaning: '将矢量位投影到球坐标 θ̂ 方向的分量 −A_z sinθ，直接决定远场辐射电场 E_θ。',
  },
  a_accel: {
    id: 'a_accel',
    symbolTex: 'a',
    name: '电荷加速度',
    role: 'current',
    kind: '变量',
    unit: 'm/s²',
    meaning: '加速运动是产生电磁辐射的必要条件；远场辐射电场正比于加速度 a，功率正比于 a²。',
  },
  V_oc: {
    id: 'V_oc',
    symbolTex: 'V_{\\mathrm{oc}}',
    name: '接收天线开路电压',
    role: 'current',
    kind: '变量',
    unit: 'V',
    meaning: '入射电磁波在接收天线端口感应出的等效戴维南开路电压源。',
  },
  N_vec: {
    id: 'N_vec',
    symbolTex: '\\boldsymbol{N}',
    name: '空间辐射矢量（电流傅里叶变换）',
    role: 'current',
    kind: '矢量 / 矩阵',
    unit: 'A·m',
    meaning: '源电流分布的三维空间傅里叶积分，直接给出远场辐射电场与磁场。',
  },
  off_kink: {
    id: 'off_kink',
    symbolTex: '\\Delta v\\,t\\,\\sin\\theta',
    name: '电场线扭折横向错开量',
    role: 'current',
    kind: '物理项',
    unit: 'm',
    meaning: '加速前后内外球壳电场线在横向的错位距离，决定横向辐射电场 E_θ ∝ sinθ/r。',
  },
  dir_elem: {
    id: 'dir_elem',
    symbolTex: 'D_{\\mathrm{dir}}',
    name: '八木引向器 / 前向辐射电流',
    role: 'current',
    kind: '变量',
    meaning: '略短于半波长的寄生振子呈容性，感应超前电流将主波束向前引导。',
  },

  // ---- Beam, Radiation Power, Pattern, Gain & Capacity ----
  P_rad: {
    id: 'P_rad',
    symbolTex: 'P_{\\mathrm{rad}}',
    name: '总辐射功率',
    role: 'beam',
    kind: '变量',
    unit: 'W',
    meaning: '天线单位时间内向全空间 4π 球面辐射出去的总电磁有功功率。',
  },
  P_t: {
    id: 'P_t',
    symbolTex: 'P_{\\mathrm{t}}',
    name: '发射功率',
    role: 'beam',
    kind: '变量',
    unit: 'W / dBW',
    meaning: '馈入发射天线端口的射频信号功率。',
  },
  P_r: {
    id: 'P_r',
    symbolTex: 'P_{\\mathrm{r}}',
    name: '接收功率',
    role: 'beam',
    kind: '变量',
    unit: 'W / dBm',
    meaning: '接收天线从空间电磁波截获并送入匹配负载的信号功率。',
  },
  P_b: {
    id: 'P_b',
    symbolTex: 'P_{\\mathrm{b}}',
    name: '平均误比特率（BER）',
    role: 'beam',
    kind: '性能指标',
    unit: '无量纲',
    meaning: '衰落信道中经统计平均后的数字通信误码概率，高信噪比下瑞利信道仅按 1/SNR 衰减。',
  },
  S_poynting: {
    id: 'S_poynting',
    symbolTex: 'S',
    name: '坡印廷能流密度（功率密度）',
    role: 'beam',
    kind: '变量',
    unit: 'W/m²',
    meaning: '单位面积上垂直穿过的平均电磁功率流密度，远场中 S = |E|²/(2η₀) ∝ 1/r²。',
  },
  S_r: {
    id: 'S_r',
    symbolTex: 'S_r',
    name: '径向平均功率密度',
    role: 'beam',
    kind: '变量',
    unit: 'W/m²',
    meaning: '沿传播径向 r̂ 穿出球面的平均有功功率流密度，乘以 r² 即得辐射强度 U。',
  },
  U_pat: {
    id: 'U_pat',
    symbolTex: 'U(\\theta,\\varphi)',
    name: '辐射强度函数',
    role: 'beam',
    kind: '函数',
    unit: 'W/sr',
    meaning: '单位立体角内的辐射功率 U = r² S_r，与距离 r 无关，仅刻画方向分布。',
  },
  U_max: {
    id: 'U_max',
    symbolTex: 'U_{\\max}',
    name: '最大辐射强度',
    role: 'beam',
    kind: '变量',
    unit: 'W/sr',
    meaning: '天线主瓣峰值方向上的单位立体角辐射功率。',
  },
  U_iso: {
    id: 'U_iso',
    symbolTex: 'U_{\\mathrm{iso}}',
    name: '各向同性平均辐射强度',
    role: 'beam',
    kind: '变量',
    unit: 'W/sr',
    meaning: '将总辐射功率均匀撒向全空间 4π 球面度时的平均强度 P_rad/(4π)。',
  },
  F_theta: {
    id: 'F_theta',
    symbolTex: 'F(\\theta)',
    name: '归一化方向图函数',
    role: 'beam',
    kind: '函数',
    unit: '无量纲',
    meaning: '描述天线远场辐射幅度随俯仰角 θ 相对变化的无量纲方向图函数，峰值归一为 1。',
  },
  f_uv: {
    id: 'f_uv',
    symbolTex: 'f(u,v)',
    name: '方向余弦域口径方向图函数',
    role: 'beam',
    kind: '函数',
    unit: '无量纲',
    meaning: '口径面电场分布的二维空间傅里叶变换，在 (u, v) 方向余弦平面呈现远场波束。',
  },
  AF: {
    id: 'AF',
    symbolTex: '\\mathrm{AF}',
    name: '阵因子函数（Array Factor）',
    role: 'beam',
    kind: '函数',
    unit: '无量纲',
    meaning: '各向同性点源按阵列几何与复权值相干叠加形成的空间干涉因子，决定扫描与副瓣。',
  },
  D_dir: {
    id: 'D_dir',
    symbolTex: 'D',
    name: '方向性系数',
    role: 'beam',
    kind: '性能指标',
    unit: '无量纲 / dBi',
    meaning: '最大辐射强度与全空间平均强度之比 D = 4π/Ω_A，纯反映波束集中度，不含损耗。',
  },
  D_a: {
    id: 'D_a',
    symbolTex: 'D_{\\mathrm{a}}',
    name: '口径方向性系数 / 抛物面直径',
    role: 'geom',
    kind: '变量',
    unit: 'm / 无量纲',
    meaning: '口径天线的物理口径尺寸（或口径基准方向性），直接决定波束宽度 λ/D_a 与增益上限。',
  },
  G_gain: {
    id: 'G_gain',
    symbolTex: 'G',
    name: '天线增益',
    role: 'beam',
    kind: '性能指标',
    unit: '无量纲 / dBi',
    meaning: '方向性系数与辐射效率之积 G = e_cd D，反映计入欧姆损耗后的实际定向辐射能力。',
  },
  G_t: {
    id: 'G_t',
    symbolTex: 'G_{\\mathrm{t}}',
    name: '发射天线增益',
    role: 'beam',
    kind: '性能指标',
    unit: '无量纲 / dBi',
    meaning: '发射端天线在链路瞄准方向上的功率增益。',
  },
  G_r: {
    id: 'G_r',
    symbolTex: 'G_{\\mathrm{r}}',
    name: '接收天线增益',
    role: 'beam',
    kind: '性能指标',
    unit: '无量纲 / dBi',
    meaning: '接收端天线在来波方向上的功率增益，决定有效接收口径 A_e = (λ²/4π)G_r。',
  },
  G_f: {
    id: 'G_f',
    symbolTex: 'G_{\\mathrm{f}}',
    name: '馈源方向图函数 / 增益',
    role: 'beam',
    kind: '函数',
    unit: '无量纲 / dBi',
    meaning: '抛物面初级馈源喇叭的辐射方向图，决定口径边缘照射电平与溢出效率。',
  },
  G_1: {
    id: 'G_1',
    symbolTex: 'G_1',
    name: '单辐射缝电导',
    role: 'beam',
    kind: '变量',
    unit: 'S',
    meaning: '微带贴片单条辐射边的等效辐射电导，决定贴片边缘输入电阻与辐射品质因数。',
  },
  R_rad: {
    id: 'R_rad',
    symbolTex: 'R_{\\mathrm{rad}}',
    name: '辐射电阻',
    role: 'beam',
    kind: '性能指标',
    unit: 'Ω',
    meaning: '将天线向外辐射的电磁功率等效折算到端口的电阻 R_rad = 2P_rad/|I|²。',
    note: '半波对称振子精确基准值：73.08 Ω',
  },
  HPBW: {
    id: 'HPBW',
    symbolTex: '\\mathrm{HPBW}',
    name: '半功率波束宽度',
    role: 'beam',
    kind: '性能指标',
    unit: '° / rad',
    meaning: '主瓣功率下降至峰值一半（−3 dB）两点间的夹角，衡量波束尖锐度与角分辨力。',
  },
  FNBW: {
    id: 'FNBW',
    symbolTex: '\\mathrm{FNBW}',
    name: '第一零点波束宽度',
    role: 'beam',
    kind: '性能指标',
    unit: '° / rad',
    meaning: '主瓣两侧第一对辐射零点之间的总夹角，约为 HPBW 的两倍。',
  },
  SLL: {
    id: 'SLL',
    symbolTex: '\\mathrm{SLL}',
    name: '峰值副瓣电平',
    role: 'beam',
    kind: '性能指标',
    unit: 'dB',
    meaning: '最高副瓣相对主瓣峰值的分贝比值；均匀阵约为 −13.26 dB，加权可压至 −30 dB 以下。',
  },
  EIRP: {
    id: 'EIRP',
    symbolTex: '\\mathrm{EIRP}',
    name: '等效全向辐射功率',
    role: 'beam',
    kind: '性能指标',
    unit: 'dBW / dBm',
    meaning: '发射功率与发射天线增益之乘积（对数域相加 P_t + G_t），衡量发射端总辐射能力。',
  },
  XPD: {
    id: 'XPD',
    symbolTex: '\\mathrm{XPD}',
    name: '交叉极化鉴别度',
    role: 'beam',
    kind: '性能指标',
    unit: 'dB',
    meaning: '同极化接收功率与正交交叉极化泄漏功率之比，衡量双极化复用隔离度。',
  },
  H_mimo: {
    id: 'H_mimo',
    symbolTex: '\\boldsymbol{H}',
    name: 'MIMO 信道传输矩阵',
    role: 'beam',
    kind: '矢量 / 矩阵',
    unit: '复数矩阵',
    meaning: '描述所有发射阵元到接收阵元复增益的矩阵，其奇异值分解给出正交空间并行子信道。',
  },
  t1_rad: {
    id: 't1_rad',
    symbolTex: '1/r',
    name: '远场辐射项（1/r）',
    role: 'beam',
    kind: '物理项',
    meaning: '赫兹偶极子三项场中的辐射分量，按 1/r 衰减、实功率流向外传播至无穷远。',
  },

  // ---- Impedance, Efficiency, Reflection, Amplitude & Medium ----
  eta_0: {
    id: 'eta_0',
    symbolTex: '\\eta_0',
    name: '自由空间波阻抗',
    role: 'amp',
    kind: '物理常数',
    unit: 'Ω',
    meaning: '真空中平面电磁波电场与磁场振幅之比 √(μ₀/ε₀)，精确 CODATA 值为 376.7303 Ω（≈ 120π Ω）。',
  },
  Z_w: {
    id: 'Z_w',
    symbolTex: 'Z_{\\mathrm{w}}',
    name: '场波阻抗（E/H 比值）',
    role: 'amp',
    kind: '变量',
    unit: 'Ω',
    meaning: '局部电场与磁场切向分量之比；远场趋近 η₀，电偶极子近场远大于 η₀，磁偶极子近场远小于 η₀。',
  },
  Z_in: {
    id: 'Z_in',
    symbolTex: 'Z_{\\mathrm{in}}',
    name: '天线输入阻抗',
    role: 'amp',
    kind: '变量',
    unit: 'Ω',
    meaning: '馈电端口看入的复阻抗 R_in + jX_in，决定与 50 Ω 馈线的反射与匹配效率。',
    note: '半波振子基准：73.08 + j42.52 Ω',
  },
  Z_A: {
    id: 'Z_A',
    symbolTex: 'Z_{\\mathrm{A}}',
    name: '天线端口复阻抗',
    role: 'amp',
    kind: '变量',
    unit: 'Ω',
    meaning: '包含辐射电阻、欧姆损耗电阻与近场储能电抗的端口等效阻抗 R_A + jX_A。',
  },
  R_in: {
    id: 'R_in',
    symbolTex: 'R_{\\mathrm{in}}',
    name: '输入电阻',
    role: 'amp',
    kind: '变量',
    unit: 'Ω',
    meaning: '天线输入阻抗的实部，对偏离波腹馈电的振子满足 R_in = R_r / sin²(kl)。',
  },
  R_A: {
    id: 'R_A',
    symbolTex: 'R_{\\mathrm{A}}',
    name: '天线总电阻',
    role: 'amp',
    kind: '变量',
    unit: 'Ω',
    meaning: '辐射电阻与导体/介质欧姆损耗电阻之和 R_A = R_r + R_L。',
  },
  Z_12: {
    id: 'Z_12',
    symbolTex: 'Z_{12}',
    name: '阵元间互阻抗',
    role: 'reactive',
    kind: '变量',
    unit: 'Ω',
    meaning: '单元 2 的电流在单元 1 端口感应开路电压之比，描述阵列电磁互耦与八木寄生激励。',
  },
  Z_22: {
    id: 'Z_22',
    symbolTex: 'Z_{22}',
    name: '寄生单元自阻抗',
    role: 'reactive',
    kind: '变量',
    unit: 'Ω',
    meaning: '二元/八木阵中第二根振子自身的复阻抗，其电抗正负决定它是反射器还是引向器。',
  },
  Z_21: {
    id: 'Z_21',
    symbolTex: 'Z_{21}',
    name: '单元 1 对单元 2 互阻抗',
    role: 'reactive',
    kind: '变量',
    unit: 'Ω',
    meaning: '由互易定理满足 Z₂₁ = Z₁₂，衡量阵元 1 辐射场在阵元 2 上感应的互耦电动势。',
  },
  G_12: {
    id: 'G_12',
    symbolTex: 'G_{12}',
    name: '贴片双缝互电导',
    role: 'reactive',
    kind: '变量',
    unit: 'S',
    meaning: '微带贴片两条辐射缝通过空间互耦产生的等效互电导，决定总边缘电阻 R_edge = 1/[2(G₁±G₁₂)]。',
  },
  R_edge: {
    id: 'R_edge',
    symbolTex: 'R_{\\mathrm{edge}}',
    name: '贴片辐射边输入电阻',
    role: 'amp',
    kind: '变量',
    unit: 'Ω',
    meaning: '微带贴片开放边缘处的谐振输入电阻（典型 200–350 Ω），需经凹槽内缩或 λ/4 变换器匹配至 50 Ω。',
  },
  Q_d: {
    id: 'Q_d',
    symbolTex: 'Q_{\\mathrm{d}}',
    name: '介质损耗品质因数',
    role: 'reactive',
    kind: '变量',
    unit: '无量纲',
    meaning: '等于介质损耗角正切的倒数 1/tanδ，反映基板介质热损耗对谐振腔效率的限制。',
  },
  Q_c: {
    id: 'Q_c',
    symbolTex: 'Q_{\\mathrm{c}}',
    name: '导体欧姆损耗品质因数',
    role: 'reactive',
    kind: '变量',
    unit: '无量纲',
    meaning: '由金属趋肤深度决定的导体损耗品质因数 h√(πfμ₀σ)，基板越薄导体损耗占比越高。',
  },
  tan_delta: {
    id: 'tan_delta',
    symbolTex: '\\tan\\delta',
    name: '介质损耗角正切',
    role: 'warn',
    kind: '变量',
    unit: '无量纲',
    meaning: '表征微波介质基板损耗大小的材料参数；FR-4 约 0.02，高频低损板材如 F4B/Rogers 可低至 0.001。',
  },
  eta_b: {
    id: 'eta_b',
    symbolTex: '\\eta_{\\mathrm{b}}',
    name: '馈源遮挡效率',
    role: 'amp',
    kind: '性能指标',
    unit: '0–1',
    meaning: '正馈抛物面中馈源与撑杆遮挡口径造成的增益折损系数；偏置馈电可实现 η_b = 1（零遮挡）。',
  },
  RHCP: {
    id: 'RHCP',
    symbolTex: '\\mathrm{RHCP}',
    name: '右旋圆极化',
    role: 'phase',
    kind: '性能指标',
    meaning: '顺电磁波传播方向观察，电场矢量端点随时间顺时针旋转（满足右手定则），广泛用于卫星通信与 GNSS。',
  },
  LHCP: {
    id: 'LHCP',
    symbolTex: '\\mathrm{LHCP}',
    name: '左旋圆极化',
    role: 'phase',
    kind: '性能指标',
    meaning: '顺电磁波传播方向观察，电场矢量端点随时间逆时针旋转，与 RHCP 严格正交。',
  },
  Z_d: {
    id: 'Z_d',
    symbolTex: 'Z_{\\mathrm{d}}',
    name: '互补偶极子阻抗',
    role: 'amp',
    kind: '变量',
    unit: 'Ω',
    meaning: '与缝隙天线几何互补的金属振子阻抗，由巴比涅原理满足 Z_slot·Z_d = η₀²/4。',
  },
  S_11: {
    id: 'S_11',
    symbolTex: 'S_{11}',
    name: '端口回波损耗 / 输入反射系数',
    role: 'amp',
    kind: '性能指标',
    unit: 'dB / 无量纲',
    meaning: '端口入射波反射回源端的比例；工程通常要求 |S₁₁| ≤ −10 dB（对应 VSWR ≤ 2）。',
  },
  S_21: {
    id: 'S_21',
    symbolTex: 'S_{21}',
    name: '端口间传输 / 互耦系数',
    role: 'amp',
    kind: '性能指标',
    unit: 'dB / 无量纲',
    meaning: '从端口 1 传输（或耦合泄漏）至端口 2 的散射参数，MIMO 中通常要求 |S₂₁| ≤ −15 dB。',
  },
  Gamma: {
    id: 'Gamma',
    symbolTex: '\\Gamma',
    name: '电压反射系数',
    role: 'amp',
    kind: '变量',
    unit: '复数，|Γ| ≤ 1',
    meaning: '反射波与入射波的复振幅比 (Z_A − Z₀)/(Z_A + Z₀)，也可表示界面菲涅耳反射系数。',
  },
  Gamma_H: {
    id: 'Gamma_H',
    symbolTex: '\\Gamma_{\\mathrm{H}}',
    name: '水平极化菲涅耳反射系数',
    role: 'amp',
    kind: '函数',
    unit: '复数',
    meaning: '电场平行于地面时的界面反射系数，在掠射角下几乎恒接近 −1（半波反相）。',
  },
  Gamma_V: {
    id: 'Gamma_V',
    symbolTex: '\\Gamma_{\\mathrm{V}}',
    name: '垂直极化菲涅耳反射系数',
    role: 'amp',
    kind: '函数',
    unit: '复数',
    meaning: '电场位于入射面内时的界面反射系数，存在反射极小的布儒斯特角现象。',
  },
  VSWR: {
    id: 'VSWR',
    symbolTex: '\\mathrm{VSWR}',
    name: '电压驻波比',
    role: 'amp',
    kind: '性能指标',
    unit: '无量纲（≥ 1）',
    meaning: '馈线波腹与波节电压之比 (1+|Γ|)/(1−|Γ|)；VSWR = 2 对应约 11.1% 功率反射。',
  },
  AR: {
    id: 'AR',
    symbolTex: '\\mathrm{AR}',
    name: '极化轴比（Axial Ratio）',
    role: 'amp',
    kind: '性能指标',
    unit: '无量纲 / dB',
    meaning: '极化椭圆长短轴之比；圆极化理想值为 1（0 dB），工程判据通常为 AR ≤ 3 dB。',
  },
  PLF: {
    id: 'PLF',
    symbolTex: '\\mathrm{PLF}',
    name: '极化失配因子',
    role: 'amp',
    kind: '性能指标',
    unit: '无量纲 / dB',
    meaning: '来波与接收天线极化矢量共轭内积模平方，极化正交时 PLF = 0（无穷大损耗）。',
  },
  e_cd: {
    id: 'e_cd',
    symbolTex: 'e_{\\mathrm{cd}}',
    name: '导体与介质辐射效率',
    role: 'amp',
    kind: '性能指标',
    unit: '0–1（或 %）',
    meaning: '辐射功率与输入净功率之比 R_r/(R_r+R_L)，计入金属欧姆损耗与介质正切损耗。',
  },
  e_r: {
    id: 'e_r',
    symbolTex: 'e_{\\mathrm{r}}',
    name: '端口失配效率',
    role: 'amp',
    kind: '性能指标',
    unit: '0–1',
    meaning: '等于 1 − |Γ|²，表示因阻抗不匹配反射后实际进入天线的功率比例。',
  },
  eta_t: {
    id: 'eta_t',
    symbolTex: '\\eta_{\\mathrm{t}}',
    name: '口径锥削（照射）效率',
    role: 'amp',
    kind: '性能指标',
    unit: '0–1',
    meaning: '非均匀口径分布压低副瓣时付出的有效面积折损系数，均匀照射时 η_t = 1。',
  },
  eta_s: {
    id: 'eta_s',
    symbolTex: '\\eta_{\\mathrm{s}}',
    name: '抛物面溢出效率',
    role: 'amp',
    kind: '性能指标',
    unit: '0–1',
    meaning: '初级馈源辐射能量中真正落到主反射面内、未从边缘漏失的比例。',
  },
  eta_a: {
    id: 'eta_a',
    symbolTex: '\\eta_{\\mathrm{a}}',
    name: '总口径效率',
    role: 'amp',
    kind: '性能指标',
    unit: '0–1',
    meaning: '有效口径与物理面积之比 η_a = η_t η_s η_b η_rms，典型抛物面约 0.55–0.70。',
  },
  eta_rad: {
    id: 'eta_rad',
    symbolTex: '\\eta_{\\mathrm{rad}}',
    name: '总辐射效率',
    role: 'amp',
    kind: '性能指标',
    unit: '0–1（或 %）',
    meaning: '天线对外辐射功率与输入总功率之比，连接方向性 D 与增益 G = η_rad D。',
  },
  rho_e: {
    id: 'rho_e',
    symbolTex: '\\rho_{\\mathrm{e}}',
    name: '包络相关系数（ECC）',
    role: 'amp',
    kind: '性能指标',
    unit: '0–1',
    meaning: '衡量 MIMO 多天线方向图独立性的核心指标，通常要求 ρ_e < 0.5（移动终端 < 0.3）。',
  },
  sv_sigma: {
    id: 'sv_sigma',
    symbolTex: '\\sigma_i',
    name: 'MIMO 信道矩阵第 i 奇异值',
    role: 'amp',
    kind: '变量',
    meaning: '信道矩阵 H 经 SVD 分解得到的第 i 个正交并行子信道振幅增益。',
  },
  Y_L: {
    id: 'Y_L',
    symbolTex: 'Y_{\\mathrm{L}}',
    name: '磁离子纵向回旋比参数',
    role: 'amp',
    kind: '变量',
    unit: '无量纲',
    meaning: '电子回旋频率纵向分量与信号频率之比 f_H cosθ / f，控制电离层法拉第旋转强度。',
  },
  FBW: {
    id: 'FBW',
    symbolTex: '\\mathrm{FBW}',
    name: '相对阻抗带宽',
    role: 'amp',
    kind: '性能指标',
    unit: '%',
    meaning: '满足驻波比要求的工作频带宽度与中心频率之比 Δf / f₀，与辐射 Q 成反比。',
  },

  // ---- Reactive, Near-field, Q-factor & Medium Permittivity ----
  eps_0: {
    id: 'eps_0',
    symbolTex: '\\varepsilon_0',
    name: '真空介电常数',
    role: 'reactive',
    kind: '物理常数',
    unit: '8.854×10⁻¹² F/m',
    meaning: '表征真空储存电场能量的基本物理常数，与 μ₀ 共同决定光速 c = 1/√(μ₀ε₀)。',
  },
  mu_0: {
    id: 'mu_0',
    symbolTex: '\\mu_0',
    name: '真空磁导率',
    role: 'reactive',
    kind: '物理常数',
    unit: '4π×10⁻⁷ H/m',
    meaning: '表征真空储存磁场能量的基本物理常数，决定自由空间波阻抗 η₀ = √(μ₀/ε₀)。',
  },
  eps_r: {
    id: 'eps_r',
    symbolTex: '\\varepsilon_{\\mathrm{r}}',
    name: '相对介电常数',
    role: 'reactive',
    kind: '变量',
    unit: '无量纲（≥ 1）',
    meaning: '介质基板或地表土壤的极化能力；ε_r 越高尺寸越紧凑，但微带带宽越窄、表面波越强。',
  },
  eps_eff: {
    id: 'eps_eff',
    symbolTex: '\\varepsilon_{\\mathrm{eff}}',
    name: '微带等效介电常数',
    role: 'amp',
    kind: '变量',
    unit: '无量纲',
    meaning: '因微带边缘电力线部分穿过空气、部分穿过基板而折合的等效介电常数（1 < ε_eff < ε_r）。',
  },
  eps_c: {
    id: 'eps_c',
    symbolTex: '\\varepsilon_{\\mathrm{c}}',
    name: '地表复相对介电常数',
    role: 'reactive',
    kind: '变量',
    unit: '复数',
    meaning: 'ε_c = ε_r − j60λσ，同时计入大地介电极化与电导损耗，决定地面反射与表面波衰减。',
  },
  Q_t: {
    id: 'Q_t',
    symbolTex: 'Q_{\\mathrm{t}}',
    name: '总品质因数',
    role: 'reactive',
    kind: '性能指标',
    unit: '无量纲',
    meaning: '谐振腔平均储能与每周期总耗散（辐射+导体+介质+表面波）能量之比，决定带宽 FBW ∝ 1/Q_t。',
  },
  Q_min: {
    id: 'Q_min',
    symbolTex: 'Q_{\\min}',
    name: 'Chu 物理下界最小 Q 值',
    role: 'reactive',
    kind: '性能指标',
    unit: '无量纲',
    meaning: '电小天线在包围球电尺寸 ka 下不可逾越的辐射品质因数下限 1/(ka)³ + 1/(ka)。',
  },
  t2_ind: {
    id: 't2_ind',
    symbolTex: '\\frac{1}{\\mathrm{j}kr}',
    name: '感应近场项（1/r²）',
    role: 'reactive',
    kind: '物理项',
    meaning: '相位与辐射项正交 90° 的感应场分量，在 kr = 1 处与辐射场幅值相等。',
  },
  t3_qs: {
    id: 't3_qs',
    symbolTex: '\\frac{1}{(kr)^2}',
    name: '准静近场储能项（1/r³）',
    role: 'reactive',
    kind: '物理项',
    meaning: '极近场占主导的静电场储能项，仅在天线周围来回吞吐无功功率而不向外辐射。',
  },

  // ---- Geometry, Wavelength, Angles & Distances ----
  lambda: {
    id: 'lambda',
    symbolTex: '\\lambda',
    name: '工作波长',
    role: 'geom',
    kind: '变量',
    unit: 'm',
    meaning: '电磁波在一个周期内传播的空间距离 λ = c / f，是衡量所有天线电尺寸的天然标尺。',
  },
  lambda_0: {
    id: 'lambda_0',
    symbolTex: '\\lambda_0',
    name: '自由空间波长',
    role: 'geom',
    kind: '变量',
    unit: 'm',
    meaning: '真空/空气中的电磁波长 c / f₀，用于与介质波长 λ_d、波导波长 λ_g 区分。',
  },
  lambda_d: {
    id: 'lambda_d',
    symbolTex: '\\lambda_{\\mathrm{d}}',
    name: '介质内波长',
    role: 'geom',
    kind: '变量',
    unit: 'm',
    meaning: '电磁波在相对介电常数为 ε_r 的介质中缩短后的波长 λ₀ / √ε_r。',
  },
  lambda_g: {
    id: 'lambda_g',
    symbolTex: '\\lambda_{\\mathrm{g}}',
    name: '波导波长',
    role: 'geom',
    kind: '变量',
    unit: 'm',
    meaning: '导行模式在金属波导内沿轴向传播的相位波长，始终大于自由空间波长 λ₀。',
  },
  ell: {
    id: 'ell',
    symbolTex: '\\ell',
    name: '天线特征物理长度',
    role: 'geom',
    kind: '变量',
    unit: 'm',
    meaning: '辐射体或导线的几何长度，无量纲电尺寸 ℓ/λ 决定集总电路与波动辐射的边界。',
  },
  s_spacing: {
    id: 's_spacing',
    symbolTex: 's',
    name: '双线间距 / 阵列间隔',
    role: 'geom',
    kind: '变量',
    unit: 'm',
    meaning: '平行双导线间距离；当 s ≪ λ 时反相电流远场几乎完全抵消，不辐射。',
  },
  ks_small: {
    id: 'ks_small',
    symbolTex: 'ks',
    name: '间距电尺寸（相位差量级）',
    role: 'geom',
    kind: '物理项',
    unit: 'rad',
    meaning: '等于 2πs/λ，衡量两根反相导线在远场留下的残余相位差与辐射抵消程度。',
  },
  r_dist: {
    id: 'r_dist',
    symbolTex: 'r',
    name: '场点观察距离',
    role: 'geom',
    kind: '变量',
    unit: 'm',
    meaning: '从天线相位中心到观察点的径向距离，用于划分近场区与远场区。',
  },
  gamma_open: {
    id: 'gamma_open',
    symbolTex: '\\gamma',
    name: 'V 形张开角',
    role: 'geom',
    kind: '变量',
    unit: '° / rad',
    meaning: '平行传输线末端向外张开的角度；张至 180° 时反相电流变为同向，演化为半波偶极子。',
  },
  Omega_A: {
    id: 'Omega_A',
    symbolTex: '\\Omega_{\\mathrm{A}}',
    name: '波束立体角',
    role: 'geom',
    kind: '性能指标',
    unit: 'sr（球面度）',
    meaning: '将全部辐射功率按峰值强度均匀填满所需的等效立体角，与方向性满足 D = 4π/Ω_A。',
  },
  A_e: {
    id: 'A_e',
    symbolTex: 'A_{\\mathrm{e}}',
    name: '有效接收口径（有效面积）',
    role: 'geom',
    kind: '性能指标',
    unit: 'm²',
    meaning: '接收天线从入射平面波中“截取”功率的等效面积 A_e = (λ²/4π)G。',
  },
  W_patch: {
    id: 'W_patch',
    symbolTex: 'W',
    name: '微带贴片辐射边宽度',
    role: 'geom',
    kind: '变量',
    unit: 'mm / m',
    meaning: '垂直于谐振方向的贴片宽度，增大 W 可提高辐射电导并展宽带宽，但过大易激发高次模。',
  },
  delta_L: {
    id: 'delta_L',
    symbolTex: '\\Delta L',
    name: '微带边缘场等效延伸长度',
    role: 'geom',
    kind: '变量',
    unit: 'mm',
    meaning: '贴片两端开放边缘的电力线向外弥散，使等效电长度 L_eff = L + 2ΔL 略长于物理长度 L。',
  },
  x_0: {
    id: 'x_0',
    symbolTex: 'x_0',
    name: '凹槽馈电内缩深度 / 缝隙偏置量',
    role: 'geom',
    kind: '变量',
    unit: 'mm',
    meaning: '利用 cos²(πx₀/L) 将贴片边缘高阻抗平滑匹配至 50 Ω，或在波导缝隙阵中控制幅度权重。',
  },
  h_t: {
    id: 'h_t',
    symbolTex: 'h_{\\mathrm{t}}',
    name: '发射天线架设高度',
    role: 'geom',
    kind: '变量',
    unit: 'm',
    meaning: '发射天线相位中心距地面的有效高度，直接决定视距与两径转折距离 d_bp。',
  },
  h_r: {
    id: 'h_r',
    symbolTex: 'h_{\\mathrm{r}}',
    name: '接收天线架设高度',
    role: 'geom',
    kind: '变量',
    unit: 'm',
    meaning: '接收端天线距地面的高度，在近地两径模型中影响直射与反射波的路程差。',
  },
  a_e: {
    id: 'a_e',
    symbolTex: 'a_{\\mathrm{e}}',
    name: '等效地球半径',
    role: 'geom',
    kind: '变量',
    unit: 'km',
    meaning: '将对流层射线向下弯曲等效拉直为直线传播后引入的放大地球半径 a_e = k_e a₀（标准大气 ≈ 8500 km）。',
  },
  k_e: {
    id: 'k_e',
    symbolTex: 'k_{\\mathrm{e}}',
    name: '等效地球半径因子',
    role: 'geom',
    kind: '变量',
    unit: '无量纲',
    meaning: '衡量对流层垂直折射率梯度引起的射线弯曲程度，标准大气下经典值为 4/3。',
  },
  d_bp: {
    id: 'd_bp',
    symbolTex: 'd_{\\mathrm{bp}}',
    name: '两径转折距离（Breakpoint）',
    role: 'geom',
    kind: '变量',
    unit: 'm / km',
    meaning: '等于 4h_t h_r / λ；超过此距离后直射与地面反射波趋于反相抵消，路径损耗从 d⁻² 陡变为 d⁻⁴。',
  },
  nu_fresnel: {
    id: 'nu_fresnel',
    symbolTex: '\\nu',
    name: '菲涅耳—基尔霍夫绕射参数',
    role: 'geom',
    kind: '变量',
    unit: '无量纲',
    meaning: '障碍物遮挡高度与第一菲涅耳区半径的归一化比值 ν = h√2/R₁；ν = 0 时绕射损耗恰好为 6 dB。',
  },
  theta_0: {
    id: 'theta_0',
    symbolTex: '\\theta_0',
    name: '相控阵主波束扫描指向角',
    role: 'geom',
    kind: '变量',
    unit: '° / rad',
    meaning: '通过单元移相器渐进相移 β = −kd sinθ₀ 将主波束电子偏转到的目标方向角。',
  },
  theta_e: {
    id: 'theta_e',
    symbolTex: '\\theta_{\\mathrm{e}}',
    name: '电波仰角 / 掠射角',
    role: 'geom',
    kind: '变量',
    unit: '° / rad',
    meaning: '射线与当地水平面之间的夹角，仰角越低，穿过对流层雨区或电离层的斜距越长。',
  },
  phi_0: {
    id: 'phi_0',
    symbolTex: '\\varphi_0',
    name: '电离层入射角',
    role: 'geom',
    kind: '变量',
    unit: '° / rad',
    meaning: '短波天波斜射进入电离层时与法线的夹角，通过正割定律决定最高可用频率 MUF = f_c secφ₀。',
  },
  theta_angle: {
    id: 'theta_angle',
    symbolTex: '\\theta',
    name: '球坐标极角 / 俯仰角',
    role: 'geom',
    kind: '变量',
    unit: '° / rad',
    meaning: '观察方向矢量与 z 轴（或阵轴 / 天线轴线）之间的夹角，θ = 90° 为垂直于振子的侧向平面。',
  },
  varphi_angle: {
    id: 'varphi_angle',
    symbolTex: '\\varphi',
    name: '球坐标方位角',
    role: 'geom',
    kind: '变量',
    unit: '° / rad',
    meaning: '观察方向在水平面（xOy 平面）上的投影与 x 轴之间的夹角，用于刻画 H 面或水平面方向图。',
  },
  F_focal: {
    id: 'F_focal',
    symbolTex: 'F',
    name: '抛物面焦距',
    role: 'geom',
    kind: '变量',
    unit: 'm',
    meaning: '抛物面顶点到焦点的距离，焦径比 F/D_a 决定抛物面深浅与交叉极化水平。',
  },
  sigma_rms: {
    id: 'sigma_rms',
    symbolTex: '\\sigma_{\\mathrm{rms}}',
    name: '反射面均方根表面误差',
    role: 'warn',
    kind: '变量',
    unit: 'mm',
    meaning: '抛物面加工/重力变形引起的随机表面起伏，通过 Ruze 公式 exp[−(4πσ/λ)²] 造成高频增益滚降。',
  },
  sigma_rcs: {
    id: 'sigma_rcs',
    symbolTex: '\\sigma_{\\mathrm{rcs}}',
    name: '雷达散射截面（RCS）',
    role: 'geom',
    kind: '性能指标',
    unit: 'm² / dBsm',
    meaning: '表征目标将入射雷达波向接收方向散射回波能力的等效各向同性截面积。',
  },

  // ---- Phase, Wavenumber, Frequency, Dispersion & Channel ----
  k_wave: {
    id: 'k_wave',
    symbolTex: 'k',
    name: '自由空间波数（相位常数）',
    role: 'phase',
    kind: '变量',
    unit: 'rad/m',
    meaning: '单位传播距离上的相位变化率 k = 2π/λ = ω/c，把物理尺度转换为电相位。',
  },
  k_0: {
    id: 'k_0',
    symbolTex: 'k_0',
    name: '真空自由空间波数',
    role: 'phase',
    kind: '变量',
    unit: 'rad/m',
    meaning: '等于 2π/λ₀ = ω√(μ₀ε₀)，用于区别介质或波导中的传播常数。',
  },
  kr_elec: {
    id: 'kr_elec',
    symbolTex: 'kr',
    name: '电距离（无量纲相位距离）',
    role: 'phase',
    kind: '变量',
    unit: 'rad',
    meaning: '距离 r 对应的弧度相位 2πr/λ；kr = 1（r ≈ 0.159λ）是近场储能与远场辐射的交界。',
  },
  omega: {
    id: 'omega',
    symbolTex: '\\omega',
    name: '角频率',
    role: 'phase',
    kind: '变量',
    unit: 'rad/s',
    meaning: '时谐电磁波的角频率 ω = 2πf，在全书 e^{+jωt} 约定下表征时间振荡速率。',
  },
  omega_p: {
    id: 'omega_p',
    symbolTex: '\\omega_{\\mathrm{p}}',
    name: '等离子体角频率',
    role: 'phase',
    kind: '变量',
    unit: 'rad/s',
    meaning: '电离层自由电子集体振荡的固有角频率 √(N_e e² / ε₀ m_e)，决定电离层折射率。',
  },
  f_freq: {
    id: 'f_freq',
    symbolTex: 'f',
    name: '电磁波工作频率',
    role: 'phase',
    kind: '变量',
    unit: 'Hz / MHz / GHz',
    meaning: '电磁场每秒振荡的周期数，与波长满足 f·λ = c。',
  },
  f_0: {
    id: 'f_0',
    symbolTex: 'f_0',
    name: '中心 / 谐振频率',
    role: 'phase',
    kind: '变量',
    unit: 'MHz / GHz',
    meaning: '天线输入电抗抵消、辐射效率最高时的设计中心频点。',
  },
  f_c: {
    id: 'f_c',
    symbolTex: 'f_{\\mathrm{c}}',
    name: '截止频率 / 临界频率',
    role: 'phase',
    kind: '变量',
    unit: 'MHz / GHz',
    meaning: '波导模式能够传播的最低频率，或在电离层中垂直入射能被反射的最高临界频率。',
  },
  f_p: {
    id: 'f_p',
    symbolTex: 'f_{\\mathrm{p}}',
    name: '电离层等离子体频率',
    role: 'phase',
    kind: '变量',
    unit: 'MHz',
    meaning: '由当地电子密度决定 f_p ≈ 8.98√N_e Hz；垂直入射波频率低于 f_p 时发生全反射。',
  },
  f_oF2: {
    id: 'f_oF2',
    symbolTex: 'f_{\\mathrm{oF2}}',
    name: 'F2 层寻常波临界频率',
    role: 'phase',
    kind: '变量',
    unit: 'MHz',
    meaning: '电离层 F2 峰值电子密度对应的垂直探测最高反射频率，典型值 4–12 MHz。',
  },
  MUF: {
    id: 'MUF',
    symbolTex: '\\mathrm{MUF}',
    name: '最高可用频率',
    role: 'phase',
    kind: '性能指标',
    unit: 'MHz',
    meaning: '给定两点间天波单跳通信能被电离层折射返回地面的最高工作频率 MUF = f_c secφ₀。',
  },
  f_D: {
    id: 'f_D',
    symbolTex: 'f_{\\mathrm{D}}',
    name: '多普勒频移',
    role: 'phase',
    kind: '变量',
    unit: 'Hz',
    meaning: '收发相对运动引起的载频偏移 f_D = (v/λ)cosα，决定移动信道时变快慢。',
  },
  f_m: {
    id: 'f_m',
    symbolTex: 'f_{\\mathrm{m}}',
    name: '最大多普勒频偏',
    role: 'phase',
    kind: '变量',
    unit: 'Hz',
    meaning: '移动终端以速度 v 沿来波方向运动时的最大频移 v/λ，决定相干时间 T_c ∝ 1/f_m。',
  },
  psi_array: {
    id: 'psi_array',
    symbolTex: '\\psi',
    name: '阵元间总相位差',
    role: 'phase',
    kind: '变量',
    unit: 'rad',
    meaning: '由空间波程差与激励移相器共同构成的相邻阵元相位差 ψ = kd sinθ + β。',
  },
  beta_phase: {
    id: 'beta_phase',
    symbolTex: '\\beta',
    name: '相邻阵元渐进馈电相移',
    role: 'phase',
    kind: '变量',
    unit: 'rad',
    meaning: '人为施加在相邻阵元间的移相步进；改变 β 即可实现无机械转动的电子波束扫描。',
  },
  delta_phi: {
    id: 'delta_phi',
    symbolTex: '\\Delta\\phi',
    name: '两路径相位差 / 群相位差',
    role: 'phase',
    kind: '变量',
    unit: 'rad',
    meaning: '多条传播路径或口径边缘与中心之间的相位差，决定相长干涉还是相消深衰落。',
  },
  tau: {
    id: 'tau',
    symbolTex: '\\tau',
    name: '脉冲时长 / 传播群时延 / 比例系数',
    role: 'phase',
    kind: '变量',
    unit: 's / 无量纲',
    meaning: '视章节语境表征加速时间间隔、多径到达时延，或对数周期天线的几何缩放比 τ。',
  },
  sigma_tau: {
    id: 'sigma_tau',
    symbolTex: '\\sigma_\\tau',
    name: '均方根时延扩展',
    role: 'phase',
    kind: '性能指标',
    unit: 'ns / μs',
    meaning: '多径功率时延谱的二阶中心矩，直接决定信道频率选择性衰落程度与相干带宽 B_c。',
  },
  B_c: {
    id: 'B_c',
    symbolTex: 'B_{\\mathrm{c}}',
    name: '信道相干带宽',
    role: 'phase',
    kind: '性能指标',
    unit: 'kHz / MHz',
    meaning: '信道频率响应保持近似平坦的最大带宽区间（B_c ≈ 1/(5σ_τ)），信号带宽超过 B_c 即产生码间干扰。',
  },
  T_c: {
    id: 'T_c',
    symbolTex: 'T_{\\mathrm{c}}',
    name: '信道相干时间',
    role: 'phase',
    kind: '性能指标',
    unit: 'ms',
    meaning: '移动信道冲激响应保持近似不变的时间窗口（T_c ≈ 0.423/f_m），决定快衰落与慢衰落边界。',
  },
  v_p: {
    id: 'v_p',
    symbolTex: 'v_{\\mathrm{p}}',
    name: '相速度',
    role: 'phase',
    kind: '变量',
    unit: 'm/s',
    meaning: '等相位面在色散介质（如电离层、波导）中的推进速度 v_p = c / n，可大于光速 c 而不传递信息。',
  },
  v_g: {
    id: 'v_g',
    symbolTex: 'v_{\\mathrm{g}}',
    name: '群速度',
    role: 'phase',
    kind: '变量',
    unit: 'm/s',
    meaning: '调制信号包络与能量在色散介质中的传播速度 v_g = c·n < c，决定 GNSS 电离层群延迟。',
  },
  N_e: {
    id: 'N_e',
    symbolTex: 'N_{\\mathrm{e}}',
    name: '电离层自由电子密度',
    role: 'phase',
    kind: '变量',
    unit: 'm⁻³',
    meaning: '单位体积内的自由电子数目，随昼夜、太阳活动与海拔分层变化，主导短波反射与星地色散。',
  },
  TEC: {
    id: 'TEC',
    symbolTex: '\\mathrm{TEC}',
    name: '总电子含量（Total Electron Content）',
    role: 'phase',
    kind: '变量',
    unit: 'TECU (10¹⁶ e/m²)',
    meaning: '沿星地传播路径对自由电子密度的线积分 ∫N_e ds，直接正比于 GNSS 伪距延迟与法拉第旋转角。',
  },
  a_s_steer: {
    id: 'a_s_steer',
    symbolTex: '\\boldsymbol{a}_{\\mathrm{s}}',
    name: '阵列导向矢量（Steering Vector）',
    role: 'phase',
    kind: '矢量 / 矩阵',
    meaning: '描述特定来波方向 θ 在各阵元上复相位响应的列矢量，是波束成形与 MVDR 自适应滤波的核心基。',
  },
  thick_shell: {
    id: 'thick_shell',
    symbolTex: 'c\\,\\tau',
    name: '辐射扭折球壳厚度',
    role: 'phase',
    kind: '物理项',
    unit: 'm',
    meaning: '电荷在时长 τ 内加速发出的横向辐射脉冲在空间中占据的径向厚度。',
  },
  lorenz_gauge: {
    id: 'lorenz_gauge',
    symbolTex: '\\nabla\\cdot\\boldsymbol{A}=-\\mathrm{j}\\omega\\mu\\varepsilon\\,\\Phi',
    name: '洛伦兹规范条件',
    role: 'phase',
    kind: '物理项',
    meaning: '耦合磁矢量位 A 与标量电位 Φ 的约束条件，使波动方程解耦为独立亥姆霍兹方程。',
  },

  // ---- Propagation Loss, Rain Attenuation, Noise & Calibration ----
  FSPL: {
    id: 'FSPL',
    symbolTex: '\\mathrm{FSPL}',
    name: '自由空间路径损耗',
    role: 'warn',
    kind: '性能指标',
    unit: 'dB',
    meaning: '球面波几何扩散导致的功率衰减 (4πr/λ)²；距离或频率每翻倍，损耗增加 6 dB。',
  },
  A_001: {
    id: 'A_001',
    symbolTex: 'A_{0.01}',
    name: '年 0.01% 超越概率雨衰',
    role: 'warn',
    kind: '性能指标',
    unit: 'dB',
    meaning: '一年中仅有 0.01% 时间（约 53 分钟）会被超过的暴雨路径衰减基准值（ITU-R P.618）。',
  },
  A_p: {
    id: 'A_p',
    symbolTex: 'A_p',
    name: '年 p% 超越概率路径雨衰',
    role: 'warn',
    kind: '性能指标',
    unit: 'dB',
    meaning: '按目标可用度 (100−p)% 由 A_0.01 换算得到的星地链路雨衰设计余量。',
  },
  gamma_R: {
    id: 'gamma_R',
    symbolTex: '\\gamma_{\\mathrm{R}}',
    name: '降雨特征衰减率',
    role: 'warn',
    kind: '变量',
    unit: 'dB/km',
    meaning: '每公里雨区引起的幂律衰减 γ_R = k R^α（ITU-R P.838-3），在 Ku/Ka 频段急剧攀升。',
  },
  gamma_b: {
    id: 'gamma_b',
    symbolTex: '\\gamma_{\\mathrm{b}}',
    name: '每比特瞬时信噪比',
    role: 'beam',
    kind: '变量',
    unit: '无量纲 / dB',
    meaning: '衰落信道中接收端瞬时每比特能量与噪声功率谱密度之比 E_b/N₀，服从指数或莱斯分布。',
  },
  T_sys: {
    id: 'T_sys',
    symbolTex: 'T_{\\mathrm{sys}}',
    name: '接收系统等效噪声温度',
    role: 'warn',
    kind: '性能指标',
    unit: 'K',
    meaning: '天线天空噪声温度与接收机链路噪声温度之和，降雨同时增大衰减并推高 T_sys。',
  },
  T_sky: {
    id: 'T_sky',
    symbolTex: 'T_{\\mathrm{sky}}',
    name: '天空辐射噪声温度',
    role: 'warn',
    kind: '变量',
    unit: 'K',
    meaning: '大气气体与雨滴热辐射进入天线的噪声温度 T_m(1 − 10^{−A/10})，暴雨时可逼近 260 K。',
  },
  e_00: {
    id: 'e_00',
    symbolTex: 'e_{00}',
    name: 'VNA 方向性误差项',
    role: 'approx',
    kind: '变量',
    meaning: '矢网单端口 SOL 校准误差盒中的定向耦合泄漏项，由精密匹配负载校准消除。',
  },
  e_11: {
    id: 'e_11',
    symbolTex: 'e_{11}',
    name: 'VNA 源匹配误差项',
    role: 'approx',
    kind: '变量',
    meaning: '测试端口阻抗不完美引起的多次反射误差项，需用开路/短路/负载三标准件联合求解。',
  },
  opp_phase: {
    id: 'opp_phase',
    symbolTex: '180^\\circ',
    name: '反相抵消状态',
    role: 'warn',
    kind: '物理项',
    meaning: '两路信号相位差 π 时矢量相减抵消，造成方向图零陷或近地双径深衰落。',
  },
  same_phase: {
    id: 'same_phase',
    symbolTex: '0^\\circ',
    name: '同相相长叠加',
    role: 'ok',
    kind: '物理项',
    meaning: '各路径或镜像电流同相相加，场强加倍、功率增益提升达 +6 dB。',
  },

  // ---- Special Mathematical Functions in EM Derivations ----
  Si_fn: {
    id: 'Si_fn',
    symbolTex: '\\mathrm{Si}(x)',
    name: '正弦积分函数',
    role: 'phase',
    kind: '函数',
    unit: '无量纲',
    meaning: '特殊函数 Si(x) = ∫₀ˣ (sin t / t) dt，用于解析求解有限长对称振子的精确辐射电阻与输入电抗。',
  },
  Ci_fn: {
    id: 'Ci_fn',
    symbolTex: '\\mathrm{Ci}(x)',
    name: '余弦积分函数',
    role: 'phase',
    kind: '函数',
    unit: '无量纲',
    meaning: '特殊函数 Ci(x) = −∫ₓ^∞ (cos t / t) dt，出现在振子自阻抗、互阻抗的感应电动势法闭式解中。',
  },
  Cin_fn: {
    id: 'Cin_fn',
    symbolTex: '\\mathrm{Cin}(x)',
    name: '修正余弦积分函数',
    role: 'phase',
    kind: '函数',
    unit: '无量纲',
    meaning: 'Cin(x) = C_E + ln(x) − Ci(x) = ∫₀ˣ (1−cos t)/t dt；半波振子辐射电阻 R_r = (η₀/4π)Cin(2π) = 73.08 Ω。',
  },
  C_E: {
    id: 'C_E',
    symbolTex: 'C_E',
    name: '欧拉—马歇罗尼常数',
    role: 'amp',
    kind: '物理常数',
    unit: '≈ 0.57721566',
    meaning: '数学常数 γ = lim(∑1/k − ln n) ≈ 0.5772，连接余弦积分 Ci(x) 与修正余弦积分 Cin(x)。',
  },
  sinc_fn: {
    id: 'sinc_fn',
    symbolTex: '\\mathrm{sinc}(x)',
    name: '抽样函数（辛克函数）',
    role: 'beam',
    kind: '函数',
    unit: '无量纲',
    meaning: '矩形均匀口径的傅里叶变换 sin(x)/x，其第一副瓣电平恒为 −13.26 dB。',
  },
  J1_fn: {
    id: 'J1_fn',
    symbolTex: 'J_1(x)',
    name: '一阶第一类贝塞尔函数',
    role: 'beam',
    kind: '函数',
    unit: '无量纲',
    meaning: '圆形均匀口径的远场方向图呈艾里斑形式 2J₁(x)/x，第一副瓣电平为 −17.57 dB。',
  },
  J0_fn: {
    id: 'J0_fn',
    symbolTex: 'J_0(x)',
    name: '零阶第一类贝塞尔函数',
    role: 'phase',
    kind: '函数',
    unit: '无量纲',
    meaning: '刻画圆对称环天线方向图，以及移动瑞利衰落信道的时间自相关函数 J₀(2πf_m Δt)。',
  },
  I0_fn: {
    id: 'I0_fn',
    symbolTex: 'I_0(x)',
    name: '零阶修正贝塞尔函数',
    role: 'amp',
    kind: '函数',
    unit: '无量纲',
    meaning: '出现在存在强直射径（LOS）时的莱斯衰落包络概率密度函数中。',
  },
  Tn_fn: {
    id: 'Tn_fn',
    symbolTex: 'T_n(x)',
    name: 'n 阶切比雪夫多项式',
    role: 'beam',
    kind: '函数',
    unit: '无量纲',
    meaning: '在 [−1, 1] 内等幅振荡于 ±1，道尔夫—切比雪夫阵列综合利用它在给定副瓣下取得最窄主瓣。',
  },
  erfc_fn: {
    id: 'erfc_fn',
    symbolTex: '\\mathrm{erfc}(x)',
    name: '互补误差函数',
    role: 'beam',
    kind: '函数',
    unit: '无量纲',
    meaning: '高斯尾积分 (2/√π)∫ₓ^∞ e^{−t²} dt，用于计算 AWGN 误码率与对数正态阴影中断概率。',
  },
  SNR: {
    id: 'SNR',
    symbolTex: '\\mathrm{SNR}',
    name: '信噪比',
    role: 'beam',
    kind: '性能指标',
    unit: '无量纲 / dB',
    meaning: '接收有用信号功率与信道热噪声功率之比，决定香农容量与通信误码性能。',
  },
  SINR: {
    id: 'SINR',
    symbolTex: '\\mathrm{SINR}',
    name: '信干噪比',
    role: 'beam',
    kind: '性能指标',
    unit: '无量纲 / dB',
    meaning: '期望信号功率与（同频干扰功率 + 热噪声功率）之比，是自适应波束成形优化的核心目标。',
  },
};

/**
 * Legacy \T{tag}{expr} role mapping (preserved 100% backward-compatible with existing chapters).
 */
export const TOKEN_ROLE_MAP: Record<string, SemanticRole> = {
  lam: 'geom',
  geom: 'geom',
  small: 'geom',
  rr: 'beam',
  beam: 'beam',
  off: 'current',
  thick: 'phase',
  current: 'current',
  disp: 'efield',
  efield: 'efield',
  hfield: 'hfield',
  phase: 'phase',
  amp: 'amp',
  t1: 'beam',
  t2: 'hfield',
  t3: 'reactive',
  reactive: 'reactive',
  approx: 'approx',
  warn: 'warn',
  ok: 'ok',
  // Chapter 6
  J: 'current',
  M: 'hfield',
  s: 'phase',
  t: 'phase',
  es: 'amp',
  et: 'amp',
  // Chapter 7
  ee: 'amp',
  dl: 'geom',
  // Chapter 8
  H: 'beam',
  sv: 'amp',
  rho: 'amp',
  eta: 'amp',
  mu: 'amp',
  v: 'phase',
  e00: 'approx',
  e11: 'approx',
  // Chapter 9
  h: 'geom',
  ae: 'geom',
  ke: 'geom',
  r: 'phase',
  eps: 'reactive',
  gh: 'amp',
  gv: 'amp',
  dbp: 'geom',
  nu: 'geom',
  A: 'amp',
  p: 'geom',
  medium: 'reactive',
  // Chapter 2
  rad: 'beam',
  ind: 'reactive',
  qs: 'reactive',
  gauge: 'phase',
  m: 'hfield',
  N: 'current',
  Avec: 'current',
  // Chapter 3
  om: 'geom',
  er: 'amp',
  ecd: 'amp',
  ar: 'geom',
  gt: 'beam',
  gr: 'beam',
  delta: 'phase',
  // Chapter 4
  Iz: 'current',
  same: 'ok',
  opp: 'warn',
  z12: 'reactive',
  refl: 'beam',
  dir: 'current',
  tau: 'geom',
};

/**
 * Normalize a small TeX snippet to canonical lookup key form.
 */
function canonicalizeInnerTex(tex: string): string {
  return tex
    .replace(/\\,/g, '')
    .replace(/\\;/g, '')
    .replace(/\\!/g, '')
    .replace(/\\:/g, '')
    .replace(/\\mathbf\{([A-Za-z])\}/g, '\\boldsymbol{$1}')
    .replace(/\\mathbf\s+([A-Za-z])/g, '\\boldsymbol{$1}')
    .replace(/\\mathrm\{([A-Za-z0-9]+)\}/g, '$1')
    .replace(/\s+/g, '')
    .trim();
}

/**
 * Direct canonical inner-TeX -> Lexicon ID table for resolving explicit \T{tag}{inner} spans.
 */
const INNER_TO_SYMBOL_ID: Record<string, string> = {
  E: 'E',
  '\\boldsymbol{E}': 'E_vec',
  'E_\\theta': 'E_theta',
  'E_{\\theta}': 'E_theta',
  'E_\\varphi': 'E_phi',
  'E_{\\varphi}': 'E_phi',
  'E_\\phi': 'E_phi',
  'E_r': 'E_r',
  'E_x': 'E_x',
  'E_y': 'E_y',
  'E_z': 'E_z',
  'E_a': 'E_a',
  'E_{a}': 'E_a',
  '\\boldsymbol{E}_a': 'E_a_vec',
  '\\boldsymbol{E}_{a}': 'E_a_vec',
  'E_0': 'E_0',
  H: 'H',
  '\\boldsymbol{H}': 'H_vec',
  'H_\\varphi': 'H_phi',
  'H_{\\varphi}': 'H_phi',
  'H_\\theta': 'H_theta',
  'H_z': 'H_z',
  '\\boldsymbol{M}_s': 'M_s',
  '\\boldsymbol{M}_{s}': 'M_s',
  '\\boldsymbol{J}_s': 'J_s',
  '\\boldsymbol{J}_{s}': 'J_s',
  '\\boldsymbol{A}': 'A_vec',
  'A_r': 'A_r',
  'A_\\theta': 'A_theta',
  '\\boldsymbol{N}': 'N_vec',
  I: 'I',
  'I(z)': 'I_z',
  'I_m': 'I_m',
  'I_{m}': 'I_m',
  'I_{in}': 'I_in',
  'V_{oc}': 'V_oc',
  'P_{rad}': 'P_rad',
  P: 'P_rad',
  'P_t': 'P_t',
  'P_{t}': 'P_t',
  'P_r': 'P_r',
  'P_{r}': 'P_r',
  'P_b': 'P_b',
  'P_{b}': 'P_b',
  S: 'S_poynting',
  'S_r': 'S_r',
  'U(\\theta,\\varphi)': 'U_pat',
  'U_{\\max}': 'U_max',
  'U_{iso}': 'U_iso',
  'F(\\theta)': 'F_theta',
  'f(u,v)': 'f_uv',
  AF: 'AF',
  'AF(\\psi)': 'AF',
  D: 'D_dir',
  'D_a': 'D_a',
  'D_{a}': 'D_a',
  G: 'G_gain',
  'G_t': 'G_t',
  'G_{t}': 'G_t',
  'G_r': 'G_r',
  'G_{r}': 'G_r',
  'G_f': 'G_f',
  'G_{f}': 'G_f',
  'G_1': 'G_1',
  'R_{rad}': 'R_rad',
  'R_r': 'R_rad',
  'R_{r}': 'R_rad',
  'R_{in}': 'R_in',
  'R_A': 'R_A',
  'R_{A}': 'R_A',
  'Z_{in}': 'Z_in',
  'Z_A': 'Z_A',
  'Z_{A}': 'Z_A',
  'Z_w': 'Z_w',
  'Z_{w}': 'Z_w',
  'Z_{12}': 'Z_12',
  'Z_{22}': 'Z_22',
  'Z_d': 'Z_d',
  'Z_{d}': 'Z_d',
  'S_{11}': 'S_11',
  'S_{21}': 'S_21',
  '\\eta_0': 'eta_0',
  '\\eta_t': 'eta_t',
  '\\eta_{t}': 'eta_t',
  '\\eta_s': 'eta_s',
  '\\eta_{s}': 'eta_s',
  '\\eta_a': 'eta_a',
  '\\eta_{a}': 'eta_a',
  '\\eta_{rad}': 'eta_rad',
  'e_{cd}': 'e_cd',
  'e_r': 'e_r',
  'e_{r}': 'e_r',
  '\\Gamma': 'Gamma',
  '\\Gamma_H': 'Gamma_H',
  '\\Gamma_{H}': 'Gamma_H',
  '\\Gamma_V': 'Gamma_V',
  '\\Gamma_{V}': 'Gamma_V',
  '\\rho_e': 'rho_e',
  '\\rho_{e}': 'rho_e',
  '\\sigma_i': 'sv_sigma',
  '\\varepsilon_0': 'eps_0',
  '\\mu_0': 'mu_0',
  '\\varepsilon_r': 'eps_r',
  '\\varepsilon_{r}': 'eps_r',
  '\\varepsilon': 'eps_r',
  '\\varepsilon_{eff}': 'eps_eff',
  '\\varepsilon_c': 'eps_c',
  '\\varepsilon_{c}': 'eps_c',
  'Q_t': 'Q_t',
  'Q_{t}': 'Q_t',
  'Q_{\\min}': 'Q_min',
  '\\lambda': 'lambda',
  '\\lambda_0': 'lambda_0',
  '\\lambda_d': 'lambda_d',
  '\\lambda_{d}': 'lambda_d',
  '\\lambda_g': 'lambda_g',
  '\\lambda_{g}': 'lambda_g',
  '\\ell': 'ell',
  s: 's_spacing',
  ks: 'ks_small',
  r: 'r_dist',
  '\\gamma': 'gamma_open',
  '\\Omega_A': 'Omega_A',
  '\\Omega_{A}': 'Omega_A',
  'A_e': 'A_e',
  'A_{e}': 'A_e',
  W: 'W_patch',
  '\\DeltaL': 'delta_L',
  'x_0': 'x_0',
  'h_t': 'h_t',
  'h_{t}': 'h_t',
  'h_r': 'h_r',
  'h_{r}': 'h_r',
  'a_e': 'a_e',
  'a_{e}': 'a_e',
  'k_e': 'k_e',
  'k_{e}': 'k_e',
  'd_{bp}': 'd_bp',
  '\\nu': 'nu_fresnel',
  '\\theta_0': 'theta_0',
  '\\theta_e': 'theta_e',
  '\\theta_{e}': 'theta_e',
  '\\phi_0': 'phi_0',
  '\\varphi_0': 'phi_0',
  F: 'F_focal',
  k: 'k_wave',
  'k_0': 'k_0',
  kr: 'kr_elec',
  '\\omega': 'omega',
  '\\omega_p': 'omega_p',
  '\\omega_{p}': 'omega_p',
  f: 'f_freq',
  'f_0': 'f_0',
  'f_p': 'f_p',
  'f_{p}': 'f_p',
  'f_{oF2}': 'f_oF2',
  MUF: 'MUF',
  'f_D': 'f_D',
  'f_{D}': 'f_D',
  'f_m': 'f_m',
  'f_{m}': 'f_m',
  '\\psi': 'psi_array',
  '\\beta': 'beta_phase',
  '\\Delta\\phi': 'delta_phi',
  '\\tau': 'tau',
  '\\sigma_\\tau': 'sigma_tau',
  'B_c': 'B_c',
  'B_{c}': 'B_c',
  'T_c': 'T_c',
  'T_{c}': 'T_c',
  'v_p': 'v_p',
  'v_{p}': 'v_p',
  'v_g': 'v_g',
  'v_{g}': 'v_g',
  'N_e': 'N_e',
  'N_{e}': 'N_e',
  TEC: 'TEC',
  '\\boldsymbol{a}_s': 'a_s_steer',
  '\\boldsymbol{a}_{s}': 'a_s_steer',
  'e_{00}': 'e_00',
  'e_{11}': 'e_11',
  FSPL: 'FSPL',
  HPBW: 'HPBW',
  FNBW: 'FNBW',
  SLL: 'SLL',
  EIRP: 'EIRP',
  XPD: 'XPD',
  VSWR: 'VSWR',
  AR: 'AR',
  PLF: 'PLF',
  FBW: 'FBW',
  SNR: 'SNR',
  SINR: 'SINR',
  'A_{0.01}': 'A_001',
  'A_p': 'A_p',
  'A_{p}': 'A_p',
  '\\gamma_R': 'gamma_R',
  '\\gamma_{R}': 'gamma_R',
  '\\gamma_b': 'gamma_b',
  'T_{sys}': 'T_sys',
  'T_{sky}': 'T_sky',
  'C_E': 'C_E',
  Si: 'Si_fn',
  Ci: 'Ci_fn',
  Cin: 'Cin_fn',
  sinc: 'sinc_fn',
  'J_1': 'J1_fn',
  'J_0': 'J0_fn',
  'I_0': 'I0_fn',
  'T_n': 'Tn_fn',
  erfc: 'erfc_fn',
  'Y_L': 'Y_L',
};

/**
 * Resolve a \T{tag}{inner} token to the best Lexicon ID (guaranteed to return a valid ID or tag fallback).
 */
export function resolveSymbolIdForToken(tag: string, innerTex: string): string {
  // Tag-specific high-priority disambiguations
  if (tag === 'disp') return 'disp_current';
  if (tag === 'off') return 'off_kink';
  if (tag === 'thick') return 'thick_shell';
  if (tag === 'gauge') return 'lorenz_gauge';
  if (tag === 't1' || tag === 'rad') return 't1_rad';
  if (tag === 't2' || tag === 'ind') return 't2_ind';
  if (tag === 't3' || tag === 'qs') return 't3_qs';
  if (tag === 'rr') return 'R_rad';
  if (tag === 'om') return 'Omega_A';
  if (tag === 'er') return 'e_r';
  if (tag === 'ecd') return 'e_cd';
  if (tag === 'ar') return 'A_e';
  if (tag === 'gt') return 'G_t';
  if (tag === 'gr') return 'G_r';
  if (tag === 'Iz') return 'I_z';
  if (tag === 'z12') return 'Z_12';
  if (tag === 'same') return 'same_phase';
  if (tag === 'opp') return 'opp_phase';
  if (tag === 'dir') return 'dir_elem';
  if (tag === 'es') return 'eta_s';
  if (tag === 'et') return 'eta_t';
  if (tag === 'ee') return 'eps_eff';
  if (tag === 'dl') return 'delta_L';
  if (tag === 'H') return 'H_mimo';
  if (tag === 'sv') return 'sv_sigma';
  if (tag === 'rho') return 'rho_e';
  if (tag === 'e00') return 'e_00';
  if (tag === 'e11') return 'e_11';
  if (tag === 'ae') return 'a_e';
  if (tag === 'ke') return 'k_e';
  if (tag === 'gh') return 'Gamma_H';
  if (tag === 'gv') return 'Gamma_V';
  if (tag === 'dbp') return 'd_bp';
  if (tag === 'nu') return 'nu_fresnel';
  if (tag === 'Avec') return 'A_vec';
  if (tag === 'm') return 'mag_moment';
  if (tag === 'N') return 'N_vec';
  if (tag === 'J') return 'J_s';
  if (tag === 'M') return 'M_s';

  const canon = canonicalizeInnerTex(innerTex);
  if (canon === 'a' && tag === 'current') return 'a_accel';
  if (canon === 'm' && tag === 'hfield') return 'mag_moment';
  if (canon in INNER_TO_SYMBOL_ID) return INNER_TO_SYMBOL_ID[canon];

  // Heuristic prefix match for expressions like "E_y", "1/(jkr)", "c\tau"
  if (canon.includes('partialE') || canon.includes('varepsilon_0')) return 'disp_current';
  if (canon.includes('Delta') && canon.includes('phi')) return 'delta_phi';
  if (canon.includes('Delta') && canon.includes('L')) return 'delta_L';
  if (canon.includes('kr') && canon.includes('2')) return 't3_qs';
  if (canon.includes('jkr')) return 't2_ind';
  if (canon.includes('\\lambda')) return 'lambda';
  if (canon.includes('\\eta')) return 'eta_0';
  if (canon.includes('\\varepsilon')) return 'eps_r';
  if (canon.includes('\\Gamma')) return 'Gamma';
  if (canon.includes('M_s')) return 'M_s';
  if (canon.includes('J_s')) return 'J_s';
  if (canon.includes('E_a')) return 'E_a';

  // Guaranteed semantic-role fallback ID (handled by lookupFormulaSymbol)
  const role = TOKEN_ROLE_MAP[tag] ?? 'geom';
  return `role:${role}`;
}

/**
 * Look up a popover entry by symbol ID (including graceful fallback for role-only tokens).
 */
export function lookupFormulaSymbol(symId: string, fallbackText?: string): FormulaSymbolEntry {
  if (symId in FORMULA_SYMBOL_LEXICON) {
    return FORMULA_SYMBOL_LEXICON[symId];
  }
  const role = (symId.startsWith('role:') ? symId.slice(5) : 'geom') as SemanticRole;
  const meta = SEMANTIC_ROLE_META[role] ?? SEMANTIC_ROLE_META.geom;
  return {
    id: symId,
    symbolTex: fallbackText ? `\\mathrm{${fallbackText.replace(/[^A-Za-z0-9_+-]/g, '').slice(0, 12) || 'x'}}` : 'x',
    name: `${meta.label}关键项`,
    role: role in SEMANTIC_ROLE_META ? role : 'geom',
    kind: '物理项',
    meaning: `该彩色项在当前推导中属于「${meta.label}」语义主线，请结合步骤旁白与相邻公式观察其因果作用。`,
  };
}

/**
 * Lookup entry by rendered plain text & role (used for legacy Chapter 5 iframe .tk-* spans).
 */
export function lookupLegacyTokenSymbol(text: string, role: SemanticRole): FormulaSymbolEntry {
  const clean = text.replace(/[\s\u200b]+/g, '').trim();
  const map: Record<string, string> = {
    ψ: 'psi_array',
    β: 'beta_phase',
    'Δφ': 'delta_phi',
    d: 's_spacing',
    'd/λ': 's_spacing',
    λ: 'lambda',
    θ: 'theta_0',
    'θ0': 'theta_0',
    'θ₀': 'theta_0',
    AF: 'AF',
    D: 'D_dir',
    G: 'G_gain',
    E: 'E',
    SLL: 'SLL',
    HPBW: 'HPBW',
    FNBW: 'FNBW',
    k: 'k_wave',
    kd: 'kr_elec',
    'ηt': 'eta_t',
    'ηₜ': 'eta_t',
    N: 'N_elem',
    L: 'ell',
    u: 'u_dir',
    v: 'v_dir',
    r: 'r_dist',
  };
  if (clean in map && map[clean] in FORMULA_SYMBOL_LEXICON) {
    return FORMULA_SYMBOL_LEXICON[map[clean]];
  }
  if (clean.startsWith('AF') || clean.includes('AF(')) return FORMULA_SYMBOL_LEXICON.AF;
  if (/^f[eₑ]/i.test(clean)) {
    return {
      id: 'ch05_fe',
      symbolTex: 'f_{\\mathrm{e}}(\\theta,\\varphi)',
      name: '单元方向图因子',
      role: 'efield',
      kind: '函数',
      unit: '无量纲',
      meaning: '单个辐射阵元自身的远场辐射方向图；由方向图乘积定理，阵列总方向图等于单元因子与阵因子之积。',
    };
  }
  if (clean.includes('dsin') || clean.includes('Δr')) {
    return {
      id: 'ch05_path_diff',
      symbolTex: 'd\\sin\\theta',
      name: '相邻阵元波程差',
      role: 'geom',
      kind: '物理项',
      unit: 'm',
      meaning: '远场平行射线近似下相邻两阵元到观察点的空间几何路径差，乘以波数 k 即得空间相位差 kd sin θ。',
    };
  }
  if (/^[wa][nₙ0-9]/i.test(clean) || clean === 'w' || clean === 'a') {
    return {
      id: 'ch05_weight',
      symbolTex: 'w_n',
      name: '阵元复激励权值',
      role: 'amp',
      kind: '变量',
      unit: '复数',
      meaning: '第 n 号阵元的激励幅度与相位加权（如汉宁、泰勒或切比雪夫窗），用于在副瓣抑制与主瓣宽度之间权衡。',
    };
  }
  if (clean.includes('∑') || clean.includes('sin(N') || clean.includes('sinN')) {
    return FORMULA_SYMBOL_LEXICON.AF;
  }
  if (clean.includes('ψ')) return FORMULA_SYMBOL_LEXICON.psi_array;
  if (clean.includes('β')) return FORMULA_SYMBOL_LEXICON.beta_phase;
  if (clean.includes('λ')) return FORMULA_SYMBOL_LEXICON.lambda;
  if (clean.includes('θ')) return FORMULA_SYMBOL_LEXICON.theta_0;
  if (clean.includes('e−j') || clean.includes('e-j') || clean.includes('1/r')) {
    return {
      id: 'ch05_farfield',
      symbolTex: '\\frac{\\mathrm{e}^{-\\mathrm{j}kr}}{r}',
      name: '远场球面波传播因子',
      role: 'approx',
      kind: '物理项',
      meaning: '夫琅禾费远场平行射线近似下的公共球面波衰减与传播相位因子，可从阵元求和中提取为公因式。',
    };
  }
  return lookupFormulaSymbol(`role:${role}`, clean);
}

// ---------------------------------------------------------------------------
// Auto-Annotation Engine for Unambiguous Variables & Functions in Derivations
// ---------------------------------------------------------------------------

interface AutoRule {
  pattern: RegExp;
  symId: string;
}

/**
 * Ordered longest-first rules applied ONLY to top-level untagged math segments
 * (never inside \text, \T, \htmlClass, \htmlData, or command names, and never after _ or ^).
 * Every rule matches unambiguous EM quantities, vectors, Greek symbols, or special functions.
 */
const AUTO_RULES: AutoRule[] = [
  // Multi-token function signatures
  { pattern: /^U\(\\theta,\\varphi\)/, symId: 'U_pat' },
  { pattern: /^F\(\\theta\)/, symId: 'F_theta' },
  { pattern: /^f\(u,v\)/, symId: 'f_uv' },
  { pattern: /^I\(z\)/, symId: 'I_z' },
  // Bold vectors with subscripts
  { pattern: /^\\boldsymbol\{E\}_(?:\{\\mathrm\{a\}\}|a)/, symId: 'E_a_vec' },
  { pattern: /^\\boldsymbol\{J\}_(?:\{\\mathrm\{s\}\}|s)/, symId: 'J_s' },
  { pattern: /^\\boldsymbol\{M\}_(?:\{\\mathrm\{s\}\}|s)/, symId: 'M_s' },
  { pattern: /^\\boldsymbol\{a\}_(?:\{\\mathrm\{s\}\}|s)/, symId: 'a_s_steer' },
  { pattern: /^\\boldsymbol\{E\}(?![_^A-Za-z])/, symId: 'E_vec' },
  { pattern: /^\\boldsymbol\{H\}(?![_^A-Za-z])/, symId: 'H_vec' },
  { pattern: /^\\boldsymbol\{A\}(?![_^A-Za-z])/, symId: 'A_vec' },
  { pattern: /^\\boldsymbol\{N\}(?![_^A-Za-z])/, symId: 'N_vec' },
  { pattern: /^\\boldsymbol\{J\}(?![_^A-Za-z])/, symId: 'J_vec' },
  { pattern: /^\\boldsymbol\{Z\}(?![_^A-Za-z])/, symId: 'Z_mat' },
  // Special functions & acronyms (\mathrm{...})
  { pattern: /^\\mathrm\{RHCP\}/, symId: 'RHCP' },
  { pattern: /^\\mathrm\{LHCP\}/, symId: 'LHCP' },
  { pattern: /^\\tan\\delta(?![A-Za-z])/, symId: 'tan_delta' },
  { pattern: /^G_\{12\}/, symId: 'G_12' },
  { pattern: /^G_1(?![0-9])/, symId: 'G_1' },
  { pattern: /^Z_\{21\}/, symId: 'Z_21' },
  { pattern: /^R_\{\\mathrm\{edge\}\}/, symId: 'R_edge' },
  { pattern: /^Q_(?:\{\\mathrm\{d\}\}|d)(?![A-Za-z0-9])/, symId: 'Q_d' },
  { pattern: /^Q_(?:\{\\mathrm\{c\}\}|c)(?![A-Za-z0-9])/, symId: 'Q_c' },
  { pattern: /^\\eta_(?:\{\\mathrm\{b\}\}|b)(?![A-Za-z0-9])/, symId: 'eta_b' },
  { pattern: /^\\omega(?![A-Za-z_])/, symId: 'omega' },
  { pattern: /^\\mathrm\{Cin\}/, symId: 'Cin_fn' },
  { pattern: /^\\mathrm\{Si\}/, symId: 'Si_fn' },
  { pattern: /^\\mathrm\{Ci\}/, symId: 'Ci_fn' },
  { pattern: /^\\mathrm\{sinc\}/, symId: 'sinc_fn' },
  { pattern: /^\\mathrm\{erfc\}/, symId: 'erfc_fn' },
  { pattern: /^\\mathrm\{AF\}/, symId: 'AF' },
  { pattern: /^\\mathrm\{HPBW\}/, symId: 'HPBW' },
  { pattern: /^\\mathrm\{FNBW\}/, symId: 'FNBW' },
  { pattern: /^\\mathrm\{SLL\}/, symId: 'SLL' },
  { pattern: /^\\mathrm\{VSWR\}/, symId: 'VSWR' },
  { pattern: /^\\mathrm\{FBW\}/, symId: 'FBW' },
  { pattern: /^\\mathrm\{FSPL\}/, symId: 'FSPL' },
  { pattern: /^\\mathrm\{EIRP\}/, symId: 'EIRP' },
  { pattern: /^\\mathrm\{XPD\}/, symId: 'XPD' },
  { pattern: /^\\mathrm\{PLF\}/, symId: 'PLF' },
  { pattern: /^\\mathrm\{AR\}/, symId: 'AR' },
  { pattern: /^\\mathrm\{MUF\}/, symId: 'MUF' },
  { pattern: /^\\mathrm\{TEC\}/, symId: 'TEC' },
  { pattern: /^\\mathrm\{SINR\}/, symId: 'SINR' },
  { pattern: /^\\mathrm\{SNR\}/, symId: 'SNR' },
  // Bessel & Chebyshev functions
  { pattern: /^J_1(?![A-Za-z0-9])/, symId: 'J1_fn' },
  { pattern: /^J_0(?![A-Za-z0-9])/, symId: 'J0_fn' },
  { pattern: /^I_0(?![A-Za-z0-9])/, symId: 'I0_fn' },
  { pattern: /^T_n(?![A-Za-z0-9])/, symId: 'Tn_fn' },
  // Subscripted physical quantities (fields)
  { pattern: /^E_(?:\{\\theta\}|\\theta)/, symId: 'E_theta' },
  { pattern: /^E_(?:\{\\varphi\}|\\varphi|\{\\phi\}|\\phi)/, symId: 'E_phi' },
  { pattern: /^E_(?:\{\\mathrm\{a\}\}|a)(?![A-Za-z0-9])/, symId: 'E_a' },
  { pattern: /^E_r(?![A-Za-z0-9])/, symId: 'E_r' },
  { pattern: /^E_x(?![A-Za-z0-9])/, symId: 'E_x' },
  { pattern: /^E_y(?![A-Za-z0-9])/, symId: 'E_y' },
  { pattern: /^E_z(?![A-Za-z0-9])/, symId: 'E_z' },
  { pattern: /^E_0(?![A-Za-z0-9])/, symId: 'E_0' },
  { pattern: /^E_1(?![A-Za-z0-9])/, symId: 'E_1' },
  { pattern: /^E_2(?![A-Za-z0-9])/, symId: 'E_2' },
  { pattern: /^H_(?:\{\\varphi\}|\\varphi|\{\\phi\}|\\phi)/, symId: 'H_phi' },
  { pattern: /^H_(?:\{\\theta\}|\\theta)/, symId: 'H_theta' },
  { pattern: /^H_z(?![A-Za-z0-9])/, symId: 'H_z' },
  { pattern: /^A_(?:\{\\theta\}|\\theta)/, symId: 'A_theta' },
  { pattern: /^A_r(?![A-Za-z0-9])/, symId: 'A_r' },
  // Power / pattern / gain
  { pattern: /^P_\{\\mathrm\{rad\}\}/, symId: 'P_rad' },
  { pattern: /^P_(?:\{\\mathrm\{t\}\}|t)(?![A-Za-z0-9])/, symId: 'P_t' },
  { pattern: /^P_(?:\{\\mathrm\{r\}\}|r)(?![A-Za-z0-9])/, symId: 'P_r' },
  { pattern: /^P_(?:\{\\mathrm\{b\}\}|b)(?![A-Za-z0-9])/, symId: 'P_b' },
  { pattern: /^U_\{\\max\}/, symId: 'U_max' },
  { pattern: /^U_\{\\mathrm\{iso\}\}/, symId: 'U_iso' },
  { pattern: /^S_r(?![A-Za-z0-9])/, symId: 'S_r' },
  { pattern: /^S_\{11\}/, symId: 'S_11' },
  { pattern: /^S_\{21\}/, symId: 'S_21' },
  { pattern: /^D_(?:\{\\mathrm\{a\}\}|a)(?![A-Za-z0-9])/, symId: 'D_a' },
  { pattern: /^G_(?:\{\\mathrm\{t\}\}|t)(?![A-Za-z0-9])/, symId: 'G_t' },
  { pattern: /^G_(?:\{\\mathrm\{r\}\}|r)(?![A-Za-z0-9])/, symId: 'G_r' },
  { pattern: /^G_(?:\{\\mathrm\{f\}\}|f)(?![A-Za-z0-9])/, symId: 'G_f' },
  // Impedance / current / voltage
  { pattern: /^R_\{\\mathrm\{rad\}\}/, symId: 'R_rad' },
  { pattern: /^R_(?:\{\\mathrm\{r\}\}|r)(?![A-Za-z0-9])/, symId: 'R_rad' },
  { pattern: /^R_\{\\mathrm\{in\}\}/, symId: 'R_in' },
  { pattern: /^R_(?:\{\\mathrm\{A\}\}|A)(?![A-Za-z0-9])/, symId: 'R_A' },
  { pattern: /^Z_\{\\mathrm\{in\}\}/, symId: 'Z_in' },
  { pattern: /^Z_(?:\{\\mathrm\{A\}\}|A)(?![A-Za-z0-9])/, symId: 'Z_A' },
  { pattern: /^Z_(?:\{\\mathrm\{w\}\}|w)(?![A-Za-z0-9])/, symId: 'Z_w' },
  { pattern: /^Z_(?:\{\\mathrm\{d\}\}|d)(?![A-Za-z0-9])/, symId: 'Z_d' },
  { pattern: /^Z_\{12\}/, symId: 'Z_12' },
  { pattern: /^Z_\{22\}/, symId: 'Z_22' },
  { pattern: /^I_(?:\{\\mathrm\{m\}\}|m)(?![A-Za-z0-9])/, symId: 'I_m' },
  { pattern: /^I_\{\\mathrm\{in\}\}/, symId: 'I_in' },
  { pattern: /^V_\{\\mathrm\{oc\}\}/, symId: 'V_oc' },
  // Aperture, Q, efficiency, permittivity
  { pattern: /^A_(?:\{\\mathrm\{e\}\}|e)(?![A-Za-z0-9])/, symId: 'A_e' },
  { pattern: /^A_\{0\.01\}/, symId: 'A_001' },
  { pattern: /^A_(?:\{\\mathrm\{p\}\}|p)(?![A-Za-z0-9])/, symId: 'A_p' },
  { pattern: /^Q_\{\\min\}/, symId: 'Q_min' },
  { pattern: /^Q_(?:\{\\mathrm\{t\}\}|t)(?![A-Za-z0-9])/, symId: 'Q_t' },
  { pattern: /^e_\{\\mathrm\{cd\}\}/, symId: 'e_cd' },
  { pattern: /^e_\{cd\}/, symId: 'e_cd' },
  { pattern: /^e_(?:\{\\mathrm\{r\}\}|r)(?![A-Za-z0-9])/, symId: 'e_r' },
  { pattern: /^\\Omega_(?:\{\\mathrm\{A\}\}|A)/, symId: 'Omega_A' },
  { pattern: /^\\eta_0(?![0-9])/, symId: 'eta_0' },
  { pattern: /^\\eta_(?:\{\\mathrm\{t\}\}|t)(?![A-Za-z0-9])/, symId: 'eta_t' },
  { pattern: /^\\eta_(?:\{\\mathrm\{s\}\}|s)(?![A-Za-z0-9])/, symId: 'eta_s' },
  { pattern: /^\\eta_(?:\{\\mathrm\{a\}\}|a)(?![A-Za-z0-9])/, symId: 'eta_a' },
  { pattern: /^\\eta_\{\\mathrm\{rad\}\}/, symId: 'eta_rad' },
  { pattern: /^\\varepsilon_0(?![0-9])/, symId: 'eps_0' },
  { pattern: /^\\varepsilon_\{\\mathrm\{eff\}\}/, symId: 'eps_eff' },
  { pattern: /^\\varepsilon_(?:\{\\mathrm\{r\}\}|r)(?![A-Za-z0-9])/, symId: 'eps_r' },
  { pattern: /^\\varepsilon_(?:\{\\mathrm\{c\}\}|c)(?![A-Za-z0-9])/, symId: 'eps_c' },
  { pattern: /^\\mu_0(?![0-9])/, symId: 'mu_0' },
  { pattern: /^\\Gamma_(?:\{\\mathrm\{H\}\}|H)(?![A-Za-z0-9])/, symId: 'Gamma_H' },
  { pattern: /^\\Gamma_(?:\{\\mathrm\{V\}\}|V)(?![A-Za-z0-9])/, symId: 'Gamma_V' },
  { pattern: /^\\rho_(?:\{\\mathrm\{e\}\}|e)(?![A-Za-z0-9])/, symId: 'rho_e' },
  // Wavelength, geometry, propagation & channel
  { pattern: /^\\lambda_0(?![0-9])/, symId: 'lambda_0' },
  { pattern: /^\\lambda_(?:\{\\mathrm\{g\}\}|g)(?![A-Za-z0-9])/, symId: 'lambda_g' },
  { pattern: /^\\lambda_(?:\{\\mathrm\{d\}\}|d)(?![A-Za-z0-9])/, symId: 'lambda_d' },
  { pattern: /^\\lambda(?![A-Za-z_])/, symId: 'lambda' },
  { pattern: /^\\Delta\s*L(?![A-Za-z])/, symId: 'delta_L' },
  { pattern: /^\\Delta\s*\\phi(?![A-Za-z])/, symId: 'delta_phi' },
  { pattern: /^d_\{\\mathrm\{bp\}\}/, symId: 'd_bp' },
  { pattern: /^a_(?:\{\\mathrm\{e\}\}|e)(?![A-Za-z0-9])/, symId: 'a_e' },
  { pattern: /^k_(?:\{\\mathrm\{e\}\}|e)(?![A-Za-z0-9])/, symId: 'k_e' },
  { pattern: /^k_0(?![0-9])/, symId: 'k_0' },
  { pattern: /^h_(?:\{\\mathrm\{t\}\}|t)(?![A-Za-z0-9])/, symId: 'h_t' },
  { pattern: /^h_(?:\{\\mathrm\{r\}\}|r)(?![A-Za-z0-9])/, symId: 'h_r' },
  { pattern: /^\\theta_0(?![0-9])/, symId: 'theta_0' },
  { pattern: /^\\theta_(?:\{\\mathrm\{e\}\}|e)(?![A-Za-z0-9])/, symId: 'theta_e' },
  { pattern: /^\\(?:varphi|phi)_0(?![0-9])/, symId: 'phi_0' },
  { pattern: /^f_\{\\mathrm\{oF2\}\}/, symId: 'f_oF2' },
  { pattern: /^f_(?:\{\\mathrm\{p\}\}|p)(?![A-Za-z0-9])/, symId: 'f_p' },
  { pattern: /^f_(?:\{\\mathrm\{D\}\}|D)(?![A-Za-z0-9])/, symId: 'f_D' },
  { pattern: /^f_(?:\{\\mathrm\{m\}\}|m)(?![A-Za-z0-9])/, symId: 'f_m' },
  { pattern: /^f_(?:\{\\mathrm\{c\}\}|c)(?![A-Za-z0-9])/, symId: 'f_c' },
  { pattern: /^f_0(?![0-9])/, symId: 'f_0' },
  { pattern: /^\\omega_(?:\{\\mathrm\{p\}\}|p)(?![A-Za-z0-9])/, symId: 'omega_p' },
  { pattern: /^N_(?:\{\\mathrm\{e\}\}|e)(?![A-Za-z0-9])/, symId: 'N_e' },
  { pattern: /^B_(?:\{\\mathrm\{c\}\}|c)(?![A-Za-z0-9])/, symId: 'B_c' },
  { pattern: /^T_(?:\{\\mathrm\{c\}\}|c)(?![A-Za-z0-9])/, symId: 'T_c' },
  { pattern: /^T_\{\\mathrm\{sys\}\}/, symId: 'T_sys' },
  { pattern: /^T_\{\\mathrm\{sky\}\}/, symId: 'T_sky' },
  { pattern: /^v_(?:\{\\mathrm\{p\}\}|p)(?![A-Za-z0-9])/, symId: 'v_p' },
  { pattern: /^v_(?:\{\\mathrm\{g\}\}|g)(?![A-Za-z0-9])/, symId: 'v_g' },
  { pattern: /^\\sigma_\\tau(?![A-Za-z])/, symId: 'sigma_tau' },
  { pattern: /^\\sigma_\{\\mathrm\{rms\}\}/, symId: 'sigma_rms' },
  { pattern: /^\\sigma_\{\\mathrm\{rcs\}\}/, symId: 'sigma_rcs' },
  { pattern: /^\\gamma_(?:\{\\mathrm\{R\}\}|R)(?![A-Za-z0-9])/, symId: 'gamma_R' },
  { pattern: /^\\gamma_b(?![A-Za-z0-9])/, symId: 'gamma_b' },
  { pattern: /^C_E(?![A-Za-z0-9])/, symId: 'C_E' },
  { pattern: /^Y_L(?![A-Za-z0-9])/, symId: 'Y_L' },
  // Unambiguous standalone Greek EM variables (not followed by subscript)
  { pattern: /^\\psi(?![A-Za-z_])/, symId: 'psi_array' },
  { pattern: /^\\beta(?![A-Za-z_])/, symId: 'beta_phase' },
  { pattern: /^\\tau(?![A-Za-z_])/, symId: 'tau' },
  { pattern: /^\\Gamma(?![A-Za-z_])/, symId: 'Gamma' },
  { pattern: /^\\eta(?![A-Za-z_])/, symId: 'eta_0' },
  { pattern: /^\\theta(?![A-Za-z_])/, symId: 'theta_angle' },
  { pattern: /^\\(?:varphi|phi)(?![A-Za-z_])/, symId: 'varphi_angle' },
  { pattern: /^\\ell(?![A-Za-z_])/, symId: 'ell' },
  { pattern: /^k(?=(?:\s*[\(\[]|r(?![A-Za-z])|d(?![A-Za-z])|l(?![A-Za-z])|z(?![A-Za-z])|a(?![A-Za-z])|\\ell|\\,r|\\,L))/, symId: 'k_wave' },
];

const SKIP_BRACED_COMMANDS = [
  '\\text',
  '\\textbf',
  '\\texttt',
  '\\htmlClass',
  '\\htmlData',
  '\\begin',
  '\\end',
  '\\operatorname',
  '\\color',
  '\\textcolor',
];

function findClosingBrace(str: string, openIdx: number): number {
  let depth = 0;
  for (let j = openIdx; j < str.length; j++) {
    if (str[j] === '\\' && j + 1 < str.length) {
      j++; // skip escaped brace \{ or \}
      continue;
    }
    if (str[j] === '{') depth++;
    else if (str[j] === '}') {
      depth--;
      if (depth === 0) return j;
    }
  }
  return -1;
}

function wrapInteractiveToken(symId: string, role: SemanticRole, innerTex: string): string {
  return `{\\htmlData{sym=${symId},role=${role}}{\\htmlClass{tk-${role} fsym}{${innerTex}}}}`;
}

/**
 * Expand all explicit \T{tag}{content} tokens into interactive KaTeX \htmlData + \htmlClass spans,
 * and optionally auto-colorize & annotate unambiguous key variables/functions in derivations.
 */
export function expandAndAnnotateFormula(tex: string, autoAnnotate = false): string {
  let out = '';
  let i = 0;
  let prevNonSpace = '';

  while (i < tex.length) {
    // 1. Handle explicit \T{tag}{content}
    if (tex.startsWith('\\T{', i)) {
      const endTag = tex.indexOf('}', i + 3);
      if (endTag !== -1 && tex[endTag + 1] === '{') {
        const tag = tex.slice(i + 3, endTag).trim();
        const closeContent = findClosingBrace(tex, endTag + 1);
        if (closeContent !== -1) {
          const rawInner = tex.slice(endTag + 2, closeContent);
          // Recursively expand any nested \T inside without auto-re-annotating the outer token
          const inner = expandAndAnnotateFormula(rawInner, false);
          const role = TOKEN_ROLE_MAP[tag] ?? 'geom';
          const symId = resolveSymbolIdForToken(tag, rawInner);
          out += wrapInteractiveToken(symId, role, inner);
          prevNonSpace = '}';
          i = closeContent + 1;
          continue;
        }
      }
    }

    // 2. Skip protected braced commands wholesale (\text{...}, \begin{array}{...}, etc.)
    let skipped = false;
    for (const cmd of SKIP_BRACED_COMMANDS) {
      if (tex.startsWith(cmd, i) && tex[i + cmd.length] === '{') {
        const closeIdx = findClosingBrace(tex, i + cmd.length);
        if (closeIdx !== -1) {
          let endIdx = closeIdx + 1;
          // For \begin{array}{c|ccc} or \htmlClass{cls}{body}, also skip the column-spec arg of array!
          if (cmd === '\\begin') {
            const envName = tex.slice(i + cmd.length + 1, closeIdx);
            if (envName === 'array' && tex[endIdx] === '{') {
              const colEnd = findClosingBrace(tex, endIdx);
              if (colEnd !== -1) endIdx = colEnd + 1;
            }
          }
          out += tex.slice(i, endIdx);
          prevNonSpace = '}';
          i = endIdx;
          skipped = true;
          break;
        }
      }
    }
    if (skipped) continue;

    // 3. Auto-annotate unambiguous variables & special functions when enabled
    if (autoAnnotate && prevNonSpace !== '_' && prevNonSpace !== '^') {
      // Never auto-annotate an ASCII letter immediately after another ASCII letter (avoid matching middle of a word);
      // backslash-prefixed tokens (\boldsymbol, \lambda, \eta_0, \mathrm{...}) always start a fresh TeX atom!
      const prevChar = i > 0 ? tex[i - 1] : '';
      const afterLetter = /[A-Za-z]/.test(tex[i]) && /[A-Za-z]/.test(prevChar);
      // Avoid matching bare letter right after \mathrm{d} (differential)
      const afterDiff = out.endsWith('\\mathrm{d}') || out.endsWith('\\mathrm{d}\\,');

      if (!afterLetter && !afterDiff) {
        const rest = tex.slice(i);
        let matched = false;
        for (const rule of AUTO_RULES) {
          const m = rule.pattern.exec(rest);
          if (m) {
            const matchedTex = m[0];
            const entry = FORMULA_SYMBOL_LEXICON[rule.symId];
            if (entry) {
              out += wrapInteractiveToken(entry.id, entry.role, matchedTex);
              prevNonSpace = matchedTex[matchedTex.length - 1];
              i += matchedTex.length;
              matched = true;
              break;
            }
          }
        }
        if (matched) continue;
      }
    }

    // 4. Advance safely over LaTeX control sequences (e.g., \frac, \sin, \mathrm) so we never match inside them
    if (tex[i] === '\\' && i + 1 < tex.length && /[A-Za-z]/.test(tex[i + 1])) {
      let j = i + 1;
      while (j < tex.length && /[A-Za-z]/.test(tex[j])) j++;
      const ctrl = tex.slice(i, j);
      // Keep \mathrm{...} intact when not matched by an AUTO_RULE above (e.g. \mathrm{dB}, \mathrm{m/s})
      if (ctrl === '\\mathrm' && tex[j] === '{') {
        const closeIdx = findClosingBrace(tex, j);
        if (closeIdx !== -1) {
          out += tex.slice(i, closeIdx + 1);
          prevNonSpace = '}';
          i = closeIdx + 1;
          continue;
        }
      }
      out += ctrl;
      prevNonSpace = ctrl[ctrl.length - 1];
      i = j;
      continue;
    }

    const ch = tex[i];
    out += ch;
    if (!/\s/.test(ch)) prevNonSpace = ch;
    i++;
  }

  return out;
}
