export type AntennaSceneSvgId =
  | 'dipole-hardware'
  | 'dipole-scene'
  | 'monopole-scene'
  | 'yagi-scene'
  | 'helical-hardware'
  | 'helical-scene'
  | 'lpda-scene'
  | 'aesa-scene'
  | 'horn-scene'
  | 'dish-optics'
  | 'offset-dish-scene'
  | 'slot-waveguide-scene'
  | 'patch-scene'
  | 'pifa-hardware'
  | 'pifa-scene'
  | 'mimo-scene'
  | 'chamber-scene'
  | 'ris-scene';

export interface AntennaVisualPlate {
  /** Plate role label, e.g. '实物渲染' or '应用场景' */
  role: '实物渲染' | '结构剖视' | '应用场景' | '工程实测';
  /** Editorial figure index, e.g. '图 4.A' */
  figureCode: string;
  /** Short title of this plate */
  title: string;
  /** Detailed engineering caption explaining physical structure or deployment scene */
  caption: string;
  /** Render source type */
  kind: 'image' | 'svg';
  /** Exact generated asset path under /src/assets/images/ when kind === 'image' */
  imageSrc?: string;
  /** Accessible alt text */
  alt: string;
  /** Companion engineering SVG identifier when kind === 'svg' (or schematic toggle / fallback for image) */
  svgId: AntennaSceneSvgId;
  /** When true on an image plate, offers a subtle inline toggle to view the companion schematic SVG */
  hasSchematicToggle?: boolean;
}

export interface AntennaDistinctiveSpec {
  /** Typical operating frequency band */
  band: string;
  /** Typical realized gain range */
  gain: string;
  /** Dominant polarization */
  polarization: string;
  /** One-sentence signature physical insight ("单独特色") */
  signature: string;
  /** Key engineering strengths (2-3 concise items) */
  strengths: string[];
  /** Physical trade-off / design boundary (1-2 concise items) */
  tradeoff: string;
}

export interface AntennaShowcaseEntry {
  id: string;
  chapter: number;
  /** Exact section number string passed to onSelectChapter(chapter, sectionAnchor) */
  sectionAnchor: string;
  sectionRef: string;
  /** Pedagogical family group for the front-matter atlas */
  family: '基本辐射源' | '线天线与宽带阵' | '相控阵与口径天线' | '平面终端与现代系统';
  nameZh: string;
  nameEn: string;
  /** Short editorial bridge tying this hardware showcase directly to the adjacent simulation/derivation */
  readingGuide: string;
  /** Exactly 2 or more complementary figures: hardware/structure + application scene */
  plates: [AntennaVisualPlate, AntennaVisualPlate, ...AntennaVisualPlate[]];
  /** Structured distinctive engineering profile ("单独特色") */
  distinctive: AntennaDistinctiveSpec;
}

export const ANTENNA_GALLERY_CATALOG: Record<string, AntennaShowcaseEntry> = {
  'dipole-loop': {
    id: 'dipole-loop',
    chapter: 2,
    sectionAnchor: '2.4',
    sectionRef: '§2.2 · §2.4',
    family: '基本辐射源',
    nameZh: '对称电偶极子与屏蔽小磁环',
    nameEn: 'Electric Dipole & Shielded Small Magnetic Loop',
    readingGuide: '对照下方 D5 电磁对偶推导与 S6 对偶翻转台：左侧铜振子以交变线电流激励电场，右侧开缝铜管磁环则以闭合环流耦合磁场。',
    plates: [
      {
        role: '实物渲染',
        figureCode: '图 2.A',
        title: '中心聚四氟乙烯绝缘馈电对称半波振子与开缝静电屏蔽小磁环实物',
        caption:
          '左为裸铜管加工的对称半波振子，两根 λ/4 振子臂由白色 PTFE 聚四氟乙烯绝缘块严格隔离（绝不短接），底部接入黄铜 SMA 同轴馈口；右为顶端开缝的静电屏蔽小磁环与底部内耦合小环，外铜管屏蔽近区杂散电场，仅让垂直穿过环面的交变磁通感应电流。',
        kind: 'image',
        imageSrc: '/src/assets/images/dipole_loop_accurate_1796733039780.jpg',
        svgId: 'dipole-hardware',
        alt: '白色 PTFE 绝缘块隔离的铜质对称半波偶极子振子与顶端开缝静电屏蔽铜管小磁环天线实物渲染图',
      },
      {
        role: '应用场景',
        figureCode: '图 2.B',
        title: '典型应用场景：野外无线电测向（RDF）小磁环监测站与架设水平对称振子',
        caption:
          '野外高地实景中，前景非金属木质三脚架上的开缝屏蔽铜磁环连接便携频谱仪，借助“8 字形”方向图锐利零深（Null）在复杂环境中精确测定来波方位；左侧便携桅杆同步架设水平对称线振子以兼顾宽覆盖接收。',
        kind: 'image',
        imageSrc: '/src/assets/images/dipole_scene_rdf_1796736407032.jpg',
        svgId: 'dipole-scene',
        hasSchematicToggle: true,
        alt: '野外高地无线电测向站木质三脚架上的屏蔽铜管小磁环、便携频谱仪与背景水平对称振子实景照片',
      },
    ],
    distinctive: {
      band: 'LF / HF / VHF（kHz–300 MHz）',
      gain: '1.5 – 2.15 dBi',
      polarization: '线极化（电偶极子 E ∥ 轴；磁环 H ∥ 轴）',
      signature: '电磁辐射最本源的“双生基元”，严格遵循 E ↔ H 对偶律，小磁环具备独特的近区抗电场干扰能力。',
      strengths: [
        '小磁环零深极其尖锐，适合高精度无线电测向与室内低噪声接收',
        '电偶极子辐射效率高、结构最简，是几乎所有线天线与阵列单元的理论母体',
      ],
      tradeoff: '电小尺寸下（L ≪ λ）辐射电阻骤降而储能电抗剧增，带宽极窄且需精密高 Q 电容调谐。',
    },
  },

  'monopole-ground': {
    id: 'monopole-ground',
    chapter: 4,
    sectionAnchor: '4.2',
    sectionRef: '§4.2',
    family: '线天线与宽带阵',
    nameZh: '四分之一波长镜像单极子（GP 天线）',
    nameEn: 'Quarter-Wave Ground-Plane Monopole Antenna',
    readingGuide: '结合下方 S2 镜像干涉实验台观察：金属底板与 45° 下倾地网不仅构成“半个偶极子”的镜面，还把 36.5 Ω 阻抗抬升至接近 50 Ω。',
    plates: [
      {
        role: '实物渲染',
        figureCode: '图 4.A',
        title: '全长 λ/4 垂直不锈钢单极子、PTFE 绝缘套筒与四根 45° 下倾辐射地网（GP 天线）',
        caption:
          '全长约 λ/4 的垂直不锈钢辐射振子经白色 PTFE 聚四氟乙烯绝缘套筒穿出中心黄铜馈电座，底座对称伸出四根呈 45° 下倾角悬空的 λ/4 不锈钢地网杆：既构建下半空间电磁镜像面，又将理想水平地网下的 36.5 Ω 输入电阻精确抬升至接近 50 Ω。',
        kind: 'image',
        imageSrc: '/src/assets/images/monopole_gp_accurate_1796733042625.jpg',
        svgId: 'monopole-scene',
        alt: '全长不锈钢四分之一波长垂直单极子天线、白色 PTFE 绝缘套筒与四根 45 度下倾辐射地网杆实物渲染图',
      },
      {
        role: '应用场景',
        figureCode: '图 4.B',
        title: '典型应用场景：应急通信指挥车金属车顶 λ/4 垂直全向单极子鞭状天线',
        caption:
          '平坦的钢制车顶平台天然充当高电导电磁镜像面，仅需半波振子一半物理高度的垂直不锈钢鞭状杆，即可向四周海岸与山路提供 360° 水平无盲区垂直极化覆盖，并因能量折返上半空间而额外获得约 3 dB 增益提升。',
        kind: 'image',
        imageSrc: '/src/assets/images/monopole_scene_vehicle_1796736403757.jpg',
        svgId: 'monopole-scene',
        hasSchematicToggle: true,
        alt: '沿海公路应急通信指挥车金属车顶中央安装的垂直四分之一波长 VHF 鞭状单极子天线实景照片',
      },
    ],
    distinctive: {
      band: 'MF / HF / VHF / UHF（0.5 MHz – 2.5 GHz）',
      gain: '2.15 – 5.16 dBi（随地网尺寸与倾角变化）',
      polarization: '垂直线极化（利于地表面波传播）',
      signature: '借导电大地或金属机体充当电磁“镜子”，用一半物理高度复刻对称半波振子的上半空间辐射，是移动通信最经济的垂直全向架构。',
      strengths: [
        '同轴电缆可直接底部不平衡馈电，天然省去平衡-不平衡变换器（Balun）',
        '单根垂直杆风阻小、造价低，水平面 360° 无盲区覆盖移动目标',
      ],
      tradeoff: '有限尺寸地网边缘衍射会令最大波束上翘离地，降低低仰角水平通信距离；车体或大地电导率不足时地损耗显著上升。',
    },
  },

  'yagi-dipole': {
    id: 'yagi-dipole',
    chapter: 4,
    sectionAnchor: '4.4',
    sectionRef: '§4.3 · §4.4',
    family: '线天线与宽带阵',
    nameZh: '折合半波振子与八木-宇田定向阵',
    nameEn: 'Folded Half-Wave Dipole & Yagi-Uda Array',
    readingGuide: '进入下方 S5 八木旗舰设计台拖动每根寄生杆长度，亲眼验证反射器感性滞后与引向器容性超前如何形成端射行波。',
    plates: [
      {
        role: '实物渲染',
        figureCode: '图 4.C',
        title: '五单元精准渐变长度铝合金八木-宇田定向阵与紫铜折合有源振子',
        caption:
          '沿铝合金方管主梁由后向前严格排布：末端最长的铝质反射器（L > λ/2）、居中经黑色绝缘馈电盒与后走线同轴巴伦馈电的紫铜折合有源振子（阻抗约 292 Ω 变换至 50 Ω），以及前端三根逐级缩短的铝质引向器，清晰体现反射器感性滞后与引向器容性超前的行波端射机理。',
        kind: 'image',
        imageSrc: '/src/assets/images/yagi_uda_accurate_1796733035132.jpg',
        svgId: 'yagi-scene',
        alt: '五单元铝合金八木-宇田定向天线实物渲染图，后置最长反射器、中置紫铜折合有源振子与前置三根逐级缩短引向器',
      },
      {
        role: '应用场景',
        figureCode: '图 4.D',
        title: '典型应用：高山点对点中继、数字电视接收与业余卫星追踪',
        caption:
          '单一馈电端口无需复杂功分馈网，即可沿主梁端射方向形成 10–16 dBi 强定向波束与优异前后比，广泛部署于屋顶广播接收、野外 VHF/UHF 应急中继与低轨卫星地面跟踪站。',
        kind: 'svg',
        svgId: 'yagi-scene',
        alt: '高山中继塔点对点通信与屋顶八木天线定向接收应用场景图',
      },
    ],
    distinctive: {
      band: 'VHF / UHF（50 MHz – 2.4 GHz）',
      gain: '9 – 18 dBi（随引向器数增长）',
      polarization: '线极化（交叉双八木可合成圆极化）',
      signature: '仅需单端口馈电，依靠寄生单元互耦感性/容性相位梯度自发形成行波端射，是性价比最高的经典高增益线天线。',
      strengths: [
        '免去复杂馈电网络，结构轻巧抗风载，前后比（F/B）可达 15–25 dB',
        '采用折合振子可抵消多引向器互耦引起的输入电阻塌陷，改善宽带匹配',
      ],
      tradeoff: '谐振耦合决定相对带宽较窄（通常 5%–10%）；单元超过 15 节后增益增长显著饱和。',
    },
  },

  'helical-axial': {
    id: 'helical-axial',
    chapter: 4,
    sectionAnchor: '4.5',
    sectionRef: '§4.5',
    family: '线天线与宽带阵',
    nameZh: '轴向模圆极化螺旋天线',
    nameEn: 'Axial-Mode Circularly Polarized Helical Antenna',
    readingGuide: '在下方 S6 螺旋天线沙盒开启 3D 行波电流动画，对比周长 C ≈ 1λ 的轴向模端射圆极化与电小法向模的物理差异。',
    plates: [
      {
        role: '实物渲染',
        figureCode: '图 4.E',
        title: '圆形铝质反射底板与六匝紫铜管轴向模右旋圆极化（RHCP）螺旋',
        caption:
          '抛光紫铜管绕制于低损耗透明 PTFE 支架上，单匝周长 C ≈ 1.0λ、螺距 S ≈ 0.25λ，底部配直径约 0.8λ 的拉丝铝反射底板与镀金 SMA 同轴馈电口，绕向直接决定右旋或左旋圆极化。',
        kind: 'image',
        imageSrc: '/src/assets/images/antenna_helical_axial_1796729115408.jpg',
        svgId: 'helical-hardware',
        alt: '金属圆形反射底板与六匝铜管绕制的轴向模右旋圆极化螺旋天线实物渲染图',
      },
      {
        role: '应用场景',
        figureCode: '图 4.F',
        title: '典型应用场景：科研楼顶双轴低轨卫星（LEO）圆极化轴向模螺旋测控站',
        caption:
          '架设于楼顶双轴伺服跟踪云台的双螺旋阵面斜指高空，轴向模螺旋天生发射宽带纯圆极化端射波束，穿越电离层发生法拉第旋转或卫星高速过境翻滚时几乎无极化失配损耗，是低轨遥测与深空测控的经典地面站构型。',
        kind: 'image',
        imageSrc: '/src/assets/images/helical_scene_satcom_1796736408736.jpg',
        svgId: 'helical-scene',
        hasSchematicToggle: true,
        alt: '高校科研楼顶混凝土台座上双轴跟踪云台搭载的双副铜管轴向模螺旋卫星测控天线实景照片',
      },
    ],
    distinctive: {
      band: 'UHF / L / S 频段（300 MHz – 3 GHz）',
      gain: '10 – 16 dBic（随圈数 N 增长）',
      polarization: '纯圆极化（RHCP / LHCP，轴比 AR < 1.5 dB）',
      signature: '依靠汉森-伍德亚德行波相速自平衡条件，单根铜管绕成螺旋即可稳定输出近 1.7:1 倍频程宽带纯圆极化端射波束。',
      strengths: [
        '圆极化天然免疫电离层法拉第旋转及卫星姿态翻滚带来的极化损耗',
        '行波电流机制使输入阻抗在宽频带内稳定于纯阻约 140 Ω，调试容差极大',
      ],
      tradeoff: '高增益螺旋需较长轴向长度（L = NS），在低频段（< 300 MHz）机械体积、支架刚度与风阻偏大。',
    },
  },

  'log-periodic': {
    id: 'log-periodic',
    chapter: 4,
    sectionAnchor: '4.6',
    sectionRef: '§4.6',
    family: '线天线与宽带阵',
    nameZh: '对数周期偶极子阵（LPDA）',
    nameEn: 'Log-Periodic Dipole Array (LPDA)',
    readingGuide: '在下方 S7 LPDA 扫频沙盒点击“自动扫频”，直观查看不同频率下沿等比振子列滑动的“λ/2 活动辐射区”。',
    plates: [
      {
        role: '实物渲染',
        figureCode: '图 4.G',
        title: '阳极氧化铝合金双馈杆阶梯式对数周期偶极子天线（LPDA）',
        caption:
          '两根平行铝方管兼作交叉倒相集合馈线，沿轴线按固定比例因子 τ = Lₙ₊₁ / Lₙ 依次排布从长到短的偶极子振子，射频信号由前端最短振子顶端的镀金 SMA 端口馈入。',
        kind: 'image',
        imageSrc: '/src/assets/images/antenna_log_periodic_1796729116678.jpg',
        svgId: 'lpda-scene',
        alt: '精密铝合金双馈杆阶梯式对数周期偶极子阵 LPDA 实物渲染图，展示等比缩短振子与前端镀金接口',
      },
      {
        role: '应用场景',
        figureCode: '图 4.H',
        title: '典型应用场景：3 米法半电波暗室 EMC 宽带辐射骚扰全频段扫频测试',
        caption:
          '墙顶铺满深蓝尖劈吸波泡棉、地面保留金属反射地板的 3 米法 EMC 半暗室内，非金属玻璃钢三脚架上的阶梯 LPDA 对准木质转台上的待测设备（EUT）；借助随频率沿振子列自动滑动的“λ/2 活动区”，单副天线即可连续完成 30 MHz–3 GHz 扫频认证。',
        kind: 'image',
        imageSrc: '/src/assets/images/lpda_scene_emc_1796736411381.jpg',
        svgId: 'lpda-scene',
        hasSchematicToggle: true,
        alt: '3米法半电波暗室内玻璃钢三脚架架设的对数周期偶极子天线 LPDA 对准转台待测设备 EUT 进行 EMC 扫频测试实景照片',
      },
    ],
    distinctive: {
      band: 'HF / VHF / UHF / 微波（30 MHz – 6 GHz，单只可达 10:1）',
      gain: '7 – 11 dBi（全频段高度平坦）',
      polarization: '线极化（交叉双 LPDA 支持双极化）',
      signature: '以几何“自相似缩放”突破单频谐振枷锁——频率变化时辐射活动区在阵列上平移而非失配，实现跨倍频程近乎恒定的方向图与驻波。',
      strengths: [
        '单副天线覆盖数个倍频程，免去频繁更换测试天线，EMC 认证与频谱监测效率极高',
        '全频带增益与驻波比（VSWR < 2.0）波动极小，前后比稳定',
      ],
      tradeoff: '同一时刻仅局部振子参与辐射，口径利用率低于同尺寸八木天线，故峰值增益适中；且相位中心随频率沿轴线移动，超宽带脉冲存在色散。',
    },
  },

  'phased-array': {
    id: 'phased-array',
    chapter: 5,
    sectionAnchor: '5.9',
    sectionRef: '§5.5 · §5.9',
    family: '相控阵与口径天线',
    nameZh: '瓦片式有源相控阵天线（AESA）',
    nameEn: 'Active Electronically Scanned Array (AESA)',
    readingGuide: '结合下方 D10 推导与 S7 u-v 空间可见区、S5 16×16 平面阵沙盒，观察阵元间距如何锁死 ±60° 无栅瓣扫描锥。',
    plates: [
      {
        role: '实物渲染',
        figureCode: '图 5.A',
        title: 'X 波段模块化瓦片式有源相控阵子阵与背板散热鳍片',
        caption:
          '精密金属框体内部按半波长网格集成多通道陶瓷微带辐射瓦片，每单元背后直连独立的氮化镓（GaN）T/R 收发与数字移相芯片，底部配高密度液/风冷散热鳍片与波控合路背板。',
        kind: 'image',
        imageSrc: '/src/assets/images/antenna_phased_array_1796728138931.jpg',
        svgId: 'aesa-scene',
        alt: 'X 波段模块化瓦片式有源相控阵 AESA 子阵实物渲染图，展示均匀镀金陶瓷辐射网格与散热鳍片',
      },
      {
        role: '应用场景',
        figureCode: '图 5.B',
        title: '典型应用场景：远洋科考船无机械转动平板式低轨卫星（LEO）有源相控阵终端',
        caption:
          '固定安装于远洋船舷护栏上的超薄固态平板有源相控阵终端，在船体随海浪纵横摇摆时无需任何机械转台，微秒级动态刷新阵面相位梯度即可在 ±60° 扫描锥内持续死锁过境低轨宽带卫星，实现高速海上回传。',
        kind: 'image',
        imageSrc: '/src/assets/images/aesa_scene_radar_1796736411178.jpg',
        svgId: 'aesa-scene',
        hasSchematicToggle: true,
        alt: '远洋科考船上层甲板安装的白色超薄固态平板有源相控阵 AESA 低轨卫星宽带通信终端实景照片',
      },
    ],
    distinctive: {
      band: 'S / C / X / Ku / Ka 频段（2 – 40 GHz）',
      gain: '22 – 42 dBi（随单元数 N 线性增长）',
      polarization: '双线极化 / 电控可重构圆极化',
      signature: '以“数字移相”取代“机械转动”，将波束切换速度压缩至微秒级，并赋予阵面同时多波束、自适应零陷抗干扰与优雅降级能力。',
      strengths: [
        '微秒级波束捷变与时空资源动态调度，一部阵面可同时执行搜索、跟踪与通信',
        '分布式 T/R 放大器架构避免高压行波管单点故障，10% 单元失效仍可维持工作',
      ],
      tradeoff: '单元间距受 d ≤ λ/(1+sinθ_max) 栅瓣约束导致高密度热流集中，且大扫描角下投影口径余弦衰减与有源驻波恶化。',
    },
  },

  'pyramidal-horn': {
    id: 'pyramidal-horn',
    chapter: 6,
    sectionAnchor: '6.3',
    sectionRef: '§6.3',
    family: '相控阵与口径天线',
    nameZh: '标准增益角锥 / 脊波导喇叭天线',
    nameEn: 'Standard-Gain Pyramidal & Ridged Horn Antenna',
    readingGuide: '在下方 S3 喇叭设计台切至 G2 固定长度模式，验证为什么盲目张大喇叭口面会因边缘二次相位滞后反而导致增益掉头向下。',
    plates: [
      {
        role: '实物渲染',
        figureCode: '图 6.A',
        title: '全封闭 CNC 精加工黄铜 WR-90 标准增益角锥喇叭与波导-同轴转换器',
        caption:
          '四壁完全封闭无缝的黄铜角锥渐扩腔体由矩形波导喉部平滑张开至前方标准矩形口径，尾端经四螺栓方形标准法兰衔接 WR-90 波导-同轴转换器，顶部宽壁垂直激励的镀金 SMA 接口将 50 Ω 导行波平滑过渡为 377 Ω 自由空间波。',
        kind: 'image',
        imageSrc: '/src/assets/images/pyramidal_horn_accurate_1796733037275.jpg',
        svgId: 'horn-scene',
        alt: '全封闭四壁 CNC 精密加工黄铜 WR-90 标准增益角锥喇叭与四螺栓法兰、宽壁垂直 SMA 波导同轴转换器实物渲染图',
      },
      {
        role: '应用场景',
        figureCode: '图 6.B',
        title: '典型应用：微波暗室绝对增益标定、EMC 辐射测试与大口径初级馈源',
        caption:
          '标准角锥喇叭凭借可由菲涅耳积分精确解析计算的增益曲线，作为各国计量院与微波暗室比较法测量待测天线（AUT）的黄金基准，同时广泛用作大型抛物面初级馈源。',
        kind: 'svg',
        svgId: 'horn-scene',
        alt: '角锥喇叭天线用于暗室增益比对校准与照明抛物面反射面的应用场景示意图',
      },
    ],
    distinctive: {
      band: 'L – W 频段（1 – 110 GHz）',
      gain: '10 – 25 dBi（标定精度可达 ±0.2 dB）',
      polarization: '高纯度线极化（交叉极化隔离 > 30 dB）',
      signature: '全金属无介质谐振结构带来近 100% 辐射效率与极高解析可预测性，是微波计量界的“增益基准尺”。',
      strengths: [
        '加脊喇叭单只即可覆盖 10:1 超宽倍频程，适配宽带扫频与 EMC 认证测试',
        '无脆弱介质基板，承受千瓦级峰值脉冲功率，口径相位中心极其稳定',
      ],
      tradeoff: '为抑制口径边缘二次相位误差（s ≤ 0.25，t ≤ 0.375），欲突破 25 dBi 增益时喇叭轴向长度会呈平方级暴增，须改用反射面或透镜。',
    },
  },

  'parabolic-dish': {
    id: 'parabolic-dish',
    chapter: 6,
    sectionAnchor: '6.4',
    sectionRef: '§6.4 · §6.5',
    family: '相控阵与口径天线',
    nameZh: '抛物面与卡塞格伦双反射面天线',
    nameEn: 'Parabolic & Cassegrain Reflector Antenna',
    readingGuide: '结合下方 S4 抛物面六环效率链与 6.5 节 S6 双反射面追迹，定量平衡溢漏效率与照射效率的 −11 dB 黄金锥削点。',
    plates: [
      {
        role: '结构剖视',
        figureCode: '图 6.C',
        title: '卡塞格伦双反射面（主抛物面 + 副双曲面）等光程射线光学剖面',
        caption:
          '位于主面顶点的波纹馈源先照射焦点处的双曲面副反射器，再经主抛物面反射为严格等相平面波；所有路径满足几何等光程（F₁P + PQ = 常数），并显著缩短后端低噪放馈线。',
        kind: 'svg',
        svgId: 'dish-optics',
        alt: '卡塞格伦双反射面主抛物面、副双曲面与波纹喇叭馈源的等光程射线光学示意图',
      },
      {
        role: '应用场景',
        figureCode: '图 6.D',
        title: '实际应用实景：高海拔射电天文与深空测控卡塞格伦大口径天线',
        caption:
          '高海拔干燥空气极大削减毫米波水汽吸收，大型分块精密铝合金反射面仰望深空，以 50–70 dBi 极高增益和超低系统噪声温度捕捉数亿公里外深空探测器的微弱遥测信号。',
        kind: 'image',
        imageSrc: '/src/assets/images/antenna_parabolic_dish_1796728140899.jpg',
        svgId: 'dish-optics',
        alt: '高海拔山脊射电天文台白色大型卡塞格伦抛物面反射面天线实景照片',
      },
    ],
    distinctive: {
      band: 'L / S / X / Ku / Ka / 毫米波（1 – 300 GHz）',
      gain: '30 – 75 dBi（HPBW 可窄至 0.05°）',
      polarization: '由初级馈源决定（双线 / 双圆极化兼容）',
      signature: '依托纯几何光学无源聚焦，以极低单位口径造价轻松跨越 50 dBi 超高增益门槛，是深空测控与射电天文的不可替代主力。',
      strengths: [
        '卡塞格伦倒置光路让溢出能量朝向冷天空（~3 K）而非暖大地（~290 K），极大提升 G/T 品质因数',
        '重型制冷接收机可直接安放于主面背部机舱，免除高损耗长波导与副撑杆承重难题',
      ],
      tradeoff: '副面与撑杆遮挡会抬高近轴第一旁瓣；面形均方根误差必须控制在 λ/20 以内（鲁兹公式），否则高频效率急剧崩塌。',
    },
  },

  'offset-parabolic': {
    id: 'offset-parabolic',
    chapter: 6,
    sectionAnchor: '6.5',
    sectionRef: '§6.5',
    family: '相控阵与口径天线',
    nameZh: '偏置抛物面卫星接收天线',
    nameEn: 'Offset Parabolic Reflector Antenna',
    readingGuide: '在下方 S6 双反射面与偏置光路追迹台中切至“偏置抛物面”，验证截去母抛物面一角如何让遮挡效率 η_b 直接回归 100%。',
    plates: [
      {
        role: '应用场景',
        figureCode: '图 6.E',
        title: '实际应用实景：屋顶 Ku 频段零遮挡偏置抛物面与下悬臂 LNB 馈源',
        caption:
          '从完整母抛物面中截取上方非对称椭圆区域作为反射面，单一弯曲下悬臂将 Ku 频段低噪声下变频馈源（LNB）支承于出射波束正下方，完全消除中心三脚撑杆与馈源阴影遮挡，且碟面近乎直立不易积雪积水。',
        kind: 'image',
        imageSrc: '/src/assets/images/offset_parabolic_dish_1796733940023.jpg',
        svgId: 'offset-dish-scene',
        alt: '城市天台安装的白色 Ku 频段偏置抛物面卫星接收天线实景照片，展示零遮挡单下悬臂 LNB 馈源结构',
      },
      {
        role: '结构剖视',
        figureCode: '图 6.F',
        title: '几何机理与部署：母抛物面截角零遮挡光路与卫星广播 / VSAT 链路',
        caption:
          '虚线所示的母抛物面下半部被截去，馈源位于母抛物面焦点 F 却完全避开平行出射平面波束，不仅让中小口径天线免受遮挡效率损失，也将第一旁瓣大幅压低 4–6 dB，满足严苛的卫星轨道邻星干扰规范。',
        kind: 'svg',
        svgId: 'offset-dish-scene',
        alt: '偏置抛物面母面截角零遮挡光学原理与 Ku/Ka 卫星广播接收部署示意图',
      },
    ],
    distinctive: {
      band: 'C / Ku / Ka 频段（4 – 40 GHz）',
      gain: '32 – 48 dBi（中小口径 0.6 – 2.4 m 效率极高）',
      polarization: '双线极化 / 圆极化（需关注偏置引入的轻微交叉极化）',
      signature: '以巧妙的非对称母抛物面截角彻底清零馈源与撑杆遮挡（η_b = 100%），成为家用卫星锅、VSAT 站及微波紧缩场反射面的绝对主流。',
      strengths: [
        '中小口径下彻底避免馈源遮挡引起的增益跌落与近轴旁瓣抬升，驻波回波也显著降低',
        '高仰角接收卫星时反射面仍近似竖直，天然抗积雪、冰冻与雨水滞留，机械维护简单',
      ],
      tradeoff: '非对称几何会在主平面外诱发一定交叉极化瓣（线极化下呈对称双瓣，圆极化下表现为轻微波束斜视），需用多模/波纹馈源抑制。',
    },
  },

  'slotted-waveguide': {
    id: 'slotted-waveguide',
    chapter: 6,
    sectionAnchor: '6.5',
    sectionRef: '§6.5',
    family: '相控阵与口径天线',
    nameZh: 'WR-90 波导宽边纵缝阵列天线',
    nameEn: 'WR-90 Broad-Wall Longitudinal Slotted Waveguide Array',
    readingGuide: '在下方 S7 WR-90 波导缝隙频扫沙盒中微调工作频率离开 10 GHz，直观观察波导色散如何把一条全金属波导变成无移相器的频扫雷达。',
    plates: [
      {
        role: '实物渲染',
        figureCode: '图 6.G',
        title: 'CNC 精密铣削铝合金 WR-90 矩形波导宽边纵缝阵与四螺栓标准法兰',
        caption:
          '全金属矩形 WR-90 导波管宽壁沿轴线精密铣削出平行纵缝，纵缝切割 TE₁₀ 主模横向壁电流实现高效辐射；端头配四螺栓标准矩形波导法兰，四侧窄壁完整封闭，彻底省去损耗较高的微带功分网络。',
        kind: 'image',
        imageSrc: '/src/assets/images/waveguide_slot_overhead_1796733939788.jpg',
        svgId: 'slot-waveguide-scene',
        alt: 'CNC 精密铣削铝合金 WR-90 矩形波导宽边纵缝阵列天线与四螺栓标准波导法兰实物渲染图',
      },
      {
        role: '应用场景',
        figureCode: '图 6.H',
        title: '物理机理与应用：±x₀ 交替偏置反相补偿、色散频扫与船用旋转导航雷达',
        caption:
          '波导内每隔 λ_g0/2 场强自动反相 180°，将纵缝交替偏置于宽壁中心线左右（±x₀）即可令所有缝隙同相边射；偏离设计中心频时波导色散自动产生线性相移（频扫），广泛应用于船顶旋转扁条导航雷达与机载平板气象雷达。',
        kind: 'svg',
        svgId: 'slot-waveguide-scene',
        alt: 'WR-90 波导宽边交替偏置纵缝同相辐射机理、色散频扫与船用旋转导航雷达应用场景示意图',
      },
    ],
    distinctive: {
      band: 'X / Ku / Ka / W 波段（8 – 94 GHz）',
      gain: '15 – 35 dBi（线阵扇形波束 / 平面缝隙阵铅笔波束）',
      polarization: '极高纯度线极化（E 场垂直于纵缝长边）',
      signature: '把“低损传输波导”与“离散辐射阵元”融为一体，无需任何介质基板或外部功分线，兼具极高口径效率、超低副瓣与高功率容量。',
      strengths: [
        '全金属空腔传输损耗极低，辐射效率轻松超过 85%，可承受数千瓦脉冲雷达功率',
        '精确调控每条缝隙偏离中心线的距离 x₀ 即可直接实现泰勒/切比雪夫低副瓣加权（SLL < −30 dB）',
      ],
      tradeoff: '谐振式驻波缝隙阵带宽较窄（通常 2%–5%），且波导强烈色散会使长阵在大带宽信号下出现明显波束斜视（Beam Squint）。',
    },
  },

  'microstrip-patch': {
    id: 'microstrip-patch',
    chapter: 7,
    sectionAnchor: '7.1',
    sectionRef: '§7.1 · §7.3',
    family: '平面终端与现代系统',
    nameZh: '凹槽馈电微带贴片与平面阵列',
    nameEn: 'Inset-Fed Microstrip Patch & Planar Array',
    readingGuide: '结合下方 D1 传输线推导与 S1 2.45 GHz 贴片设计器，把图中凹槽切入深度与 λ/4 变换器落实到毫米级 PCB 尺寸。',
    plates: [
      {
        role: '实物渲染',
        figureCode: '图 7.A',
        title: 'Rogers 聚四氟乙烯基板严格对称 2×2 同向凹槽馈电微带贴片阵列',
        caption:
          '低损耗白色 PTFE 基板上光刻 4 个完全同向、等尺寸的半波长矩形铜贴片，每片下缘切入等深凹槽将约 200 Ω 边缘阻抗降阶匹配，经严格左右对称、无短接过孔的阶梯 λ/4 阻抗变换并行功分微带线汇入底部边沿镀金 SMA 同轴接口。',
        kind: 'image',
        imageSrc: '/src/assets/images/microstrip_patch_accurate_1796733036870.jpg',
        svgId: 'patch-scene',
        alt: 'Rogers 白色 PTFE 基板上严格左右对称的 2x2 同向凹槽馈电铜质微带贴片阵列与边沿镀金 SMA 接口实物渲染图',
      },
      {
        role: '应用场景',
        figureCode: '图 7.B',
        title: '典型应用：车载 77 GHz 毫米波雷达、北斗/GPS 导航与无人机共形蒙皮',
        caption:
          '微带贴片厚度通常不足波长 5%，可直接贴附于汽车保险杠内侧、无人机翼面或卫星太阳翼表面而不破坏气动外形，并能与射频前端芯片共板大规模低成本批量生产。',
        kind: 'svg',
        svgId: 'patch-scene',
        alt: '车载 77GHz 毫米波防撞雷达与无人机共形贴片蒙皮应用场景示意图',
      },
    ],
    distinctive: {
      band: 'L 频段至毫米波（1 – 100 GHz）',
      gain: '单贴片 6 – 8 dBi；阵列 12 – 26 dBi',
      polarization: '线极化 / 切角双馈圆极化',
      signature: '以现代 PCB 光刻工艺把天线与馈网压缩进毫米级薄片，是唯一能与微波集成电路（MMIC）同板共形量产的平面辐射架构。',
      strengths: [
        '超低剖面、极轻质量、机械共形能力强，天然具备背向金属地屏蔽',
        '凹槽馈电、切角圆极化与并行功分网络均可在一次光刻中高精度复现，一致性极佳',
      ],
      tradeoff: '薄高介电基板构成高 Q 谐振腔，固有相对带宽仅 2%–5%，且毫米波大阵列的微带馈线损耗与表面波损耗需严格管控。',
    },
  },

  'pifa-terminal': {
    id: 'pifa-terminal',
    chapter: 7,
    sectionAnchor: '7.5',
    sectionRef: '§7.4 · §7.5',
    family: '平面终端与现代系统',
    nameZh: '终端倒 F 天线（PIFA）与多频金属边框',
    nameEn: 'Planar Inverted-F Antenna (PIFA) & Smartphone Rim',
    readingGuide: '在下方 S7 终端前沿实验台调节净空区宽度与短路脚位置，观察为什么手机金属中框上必须留下几条黑色“注塑断点”。',
    plates: [
      {
        role: '实物渲染',
        figureCode: '图 7.C',
        title: '智能手机分段金属中框、主板参考地与镀金 λ/4 倒 F 天线微距剖视',
        caption:
          '微距视角清晰呈现 CNC 铝合金边框上的黑色纳米注塑介质断点、绿色多层主板地平面，以及带垂直短路针、IPEX 微型同轴馈电口和多频枝节的镀金倒 F 平面辐射片。',
        kind: 'image',
        imageSrc: '/src/assets/images/antenna_pifa_smartphone_1796729117439.jpg',
        svgId: 'pifa-hardware',
        alt: '旗舰智能手机分段金属边框、绿色 PCB 参考地与镀金倒 F 平面天线 PIFA 短路针微距实物渲染图',
      },
      {
        role: '应用场景',
        figureCode: '图 7.D',
        title: '典型应用：5G 全面屏手机 4×4 MIMO 边框布局与智能手表低 SAR 通信',
        caption:
          '全面屏挤压净空区至不足 1.5 mm，现代手机将中框分段开缝复用为多组解耦 PIFA/LDS 辐射体，依托背板金属屏蔽将朝向人体头部的电磁比吸收率（SAR）控制在安全限值之内。',
        kind: 'svg',
        svgId: 'pifa-scene',
        alt: '5G 全面屏手机金属边框多天线 MIMO 分集布局与人体头部低 SAR 辐射方向示意图',
      },
    ],
    distinctive: {
      band: 'Sub-6 GHz / Wi-Fi / 蓝牙 / GNSS（0.7 – 6 GHz）',
      gain: '−1 – +3 dBi（侧重全向覆盖与总辐射效率）',
      polarization: '混合极化（适应手持任意姿态）',
      signature: '用一道短路针将贴片谐振长度腰斩至 λ/4，并在主板接地层护航下兼顾极小净空体积、多频复合谐振与超低人体头部 SAR 值。',
      strengths: [
        '相比传统 λ/2 贴片面积缩小 50%，完美适配手机、耳机与智能手表极限堆叠空间',
        '主板参考地天然阻挡背向辐射，显著降低贴耳通话时的脑部 SAR 吸收与手握失谐',
      ],
      tradeoff: '多根天线挤在数厘米边框内互耦剧烈，必须借助中和线、去耦网络或特征模分析（CMA）保障隔离度与包络相关系数（ECC < 0.1）。',
    },
  },

  'massive-mimo': {
    id: 'massive-mimo',
    chapter: 8,
    sectionAnchor: '8.1',
    sectionRef: '§8.1',
    family: '平面终端与现代系统',
    nameZh: '5G 64T64R Massive MIMO 有源基站（AAU）',
    nameEn: '5G 64T64R Massive MIMO Active Antenna Unit',
    readingGuide: '结合下方 D1 奇异值分解与 S1 MIMO 空间管道实验台，理解铁塔上一块白色 AAU 如何同时服务高楼与街道上的多路用户。',
    plates: [
      {
        role: '应用场景',
        figureCode: '图 8.A',
        title: '城市实景部署：高楼天台 5G 三扇区 64T64R Massive MIMO AAU 宏基站',
        caption:
          '三面白色一体化有源天线单元（AAU）以 120° 扇区角架设于楼顶镀锌钢塔，内部高度集成 64 路收发信机、±45° 双极化振子阵面与光纤前传接口，俯瞰并覆盖整片高楼城区。',
        kind: 'image',
        imageSrc: '/src/assets/images/antenna_mimo_tower_1796729117971.jpg',
        svgId: 'mimo-scene',
        alt: '城市楼顶钢塔部署的三扇区白色 5G 64T64R Massive MIMO 有源天线单元 AAU 宏基站实景照片',
      },
      {
        role: '结构剖视',
        figureCode: '图 8.B',
        title: '工作机理：水平与俯仰二维同步 3D 多用户波束赋形与空分复用',
        caption:
          'AAU 根据上行信道估计矩阵 H 实时计算预编码权值，在同频同时隙向高层室内、中层办公区与地面车联网终端独立发射互不串扰的 3D 窄波束，将单小区频谱效率提升 5–10 倍。',
        kind: 'svg',
        svgId: 'mimo-scene',
        alt: '城市 5G 宏基站 Massive MIMO 三维多用户波束赋形覆盖高楼与街道场景示意图',
      },
    ],
    distinctive: {
      band: '5G n78 / n79 / 毫米波（3.5 GHz、4.9 GHz、28 GHz）',
      gain: '单单元 ~7 dBi；64T 赋形业务波束 24 – 26 dBi',
      polarization: '±45° 双极化正交分集',
      signature: '将天线阵面、射频功放与数字波束赋形融为一体（AAU），把电磁波从“全向广播”升级为“面向每个用户的三维精准光束”。',
      strengths: [
        '64 通道 ±45° 正交双极化充分挖掘空间自由度，多用户空分复用（MU-MIMO）令频谱效率暴涨 5–10 倍',
        '俯仰角自适应三维覆盖彻底解决传统高楼“灯下黑”与高层导频干扰难题',
      ],
      tradeoff: '高密度数字基带与功放带来百瓦级功耗与自然散热挑战，且导频污染与通道幅相温漂要求实时自校准算法。',
    },
  },

  'anechoic-chamber': {
    id: 'anechoic-chamber',
    chapter: 8,
    sectionAnchor: '8.4',
    sectionRef: '§8.4 · §8.5',
    family: '平面终端与现代系统',
    nameZh: '微波全电波暗室与多体制 OTA 天线测量',
    nameEn: 'Full Anechoic Chamber & Multi-Range OTA Measurement',
    readingGuide: '对照下方 D5/D6 与 S5 暗室静区、S6 平面近场 2D FFT 扫描台，比较远场、紧缩场与近场变换三种工程测试体制。',
    plates: [
      {
        role: '工程实测',
        figureCode: '图 8.C',
        title: '实测实景：全电波暗室尖劈吸波材料与转台 64T64R 阵面 OTA 标定',
        caption:
          '脱去天线罩的 64T64R ±45° 双极化阵面架设于低散射精密二维转台中心，四周深蓝碳载尖劈吸波泡棉将壁面反射压低至 −45 dB 以下，精确空口（OTA）标定 EIRP、三维方向图与 TRP。',
        kind: 'image',
        imageSrc: '/src/assets/images/antenna_mimo_chamber_1796728141527.jpg',
        svgId: 'chamber-scene',
        alt: '微波全电波暗室尖劈吸波材料与转台上 5G Massive MIMO 64T64R 双极化阵列 OTA 实测实景照片',
      },
      {
        role: '应用场景',
        figureCode: '图 8.D',
        title: '三大暗室测量体制对比：远场（2D²/λ）、紧缩场（CATR）与平面近场扫描',
        caption:
          '小口径天线直接采用 R ≥ 2D²/λ 远场暗室；大口径高频天线则改用锯齿边抛物反射面（CATR）在数米内生成平面波静区，或用近场探头扫描 3–5λ 处的复电场再经 2D FFT 反演远场。',
        kind: 'svg',
        svgId: 'chamber-scene',
        alt: '微波暗室远场测量、紧缩场抛物面准直静区与平面近场扫描三种天线测量体制对比拓扑图',
      },
    ],
    distinctive: {
      band: '全微波至太赫兹频段（100 MHz – 300 GHz）',
      gain: '静区反射电平 −40 至 −60 dB（测量不确定度 ±0.3 dB）',
      polarization: '全极化矢量幅度与相位同步标定',
      signature: '用电磁吸波尖劈在室内“复刻无限自由空间”，将无源端口测不出的整机有源阵列方向图与总辐射功率（TRP/EIS）精准定标。',
      strengths: [
        '有源一体化天线（AAU / 手机 AiP）已无外露 50 Ω 射频接口，暗室 OTA 是唯一法定整机验收手段',
        '平面/球面近场扫描配合二维傅里叶变换，可在紧凑实验室高精度重建百米级远场方向图',
      ],
      tradeoff: '低频段吸波尖劈厚度需 ≥ λ/4（可达数米），且紧缩场大型精密反射面与高精度探头导轨造价极高。',
    },
  },

  'ris-metasurface': {
    id: 'ris-metasurface',
    chapter: 12,
    sectionAnchor: '12.5',
    sectionRef: '§12.5',
    family: '平面终端与现代系统',
    nameZh: '可重构智能电磁超表面（RIS）',
    nameEn: 'Reconfigurable Intelligent Surface (RIS / Programmable Metasurface)',
    readingGuide: '结合下方 S7 毫米波与 RIS 级联链路实验台，对比 1-bit / 2-bit PIN 量化损耗，验证乘积路径律 (A / 4πd₁d₂)² 何时能打通拐角盲区。',
    plates: [
      {
        role: '实物渲染',
        figureCode: '图 12.A',
        title: '12×12 PIN 二极管可编程电磁超表面（RIS）阵列与偏置控制排线',
        caption:
          '深绿低损耗高频微波基板上规则排布 144 个亚波长镀金开槽铜贴片超原子单元，每个单元中央均精准焊接一颗贴片 PIN 二极管，通过底部多芯偏置排线连接 FPGA 实时独立切换各单元反射相位（0° / 180° 或多比特步进）。',
        kind: 'image',
        imageSrc: '/src/assets/images/ris_metasurface_array_1796733939827.jpg',
        svgId: 'ris-scene',
        alt: '12x12 PIN 二极管可编程智能反射超表面 RIS 微波板卡、镀金超原子网格与偏置控制排线实物渲染图',
      },
      {
        role: '应用场景',
        figureCode: '图 12.B',
        title: '典型应用：6G 毫米波建筑拐角非视距（NLOS）补盲与广义斯涅耳异常反射',
        caption:
          '无需射频功放、混频器或昂贵光纤回传，仅靠毫瓦级偏置控制沿面板施加线性相位梯度 ∂Φ/∂x，即可打破“反射角等于入射角”的经典定式，把被高楼遮挡的 28 GHz 毫米波精准折射绕过街角送达盲区终端。',
        kind: 'svg',
        svgId: 'ris-scene',
        alt: '可重构智能超表面 RIS 广义斯涅耳定律相位调控与 6G 城市拐角毫米波 NLOS 补盲应用场景示意图',
      },
    ],
    distinctive: {
      band: '5G/6G Sub-6 GHz · 28 GHz 毫米波 · 太赫兹',
      gain: '级联阵列增益随单元数呈 N² 增长（受 1-bit 3.92 dB / 2-bit 0.91 dB 量化损耗制约）',
      polarization: '单/双线极化或可重构极化转换',
      signature: '把“被动随机的无线传播环境”转变为“软件可编程的电磁反射面”，以极低功耗和零射频链路开销改写城市毫米波盲区覆盖范式。',
      strengths: [
        '免除昂贵的射频功放、ADC/DAC 与有源中继热噪声放大，整板静态功耗低至瓦级且可贴附建筑玻璃幕墙',
        '支持 1-bit / 2-bit 实时数字编码，微秒级重塑反射波束指向以跟踪移动盲区用户',
      ],
      tradeoff: '无源反射服从双程“乘积路径衰减” (A / 4πd₁d₂)²，须布设于靠近发射端或接收端一侧并具备足够物理面积（接近第一菲涅耳区 r₁²）才能兑现显著增益。',
    },
  },
};

export const ANTENNA_GALLERY_LIST: AntennaShowcaseEntry[] = Object.values(ANTENNA_GALLERY_CATALOG);

export const ANTENNA_FAMILIES = [
  '基本辐射源',
  '线天线与宽带阵',
  '相控阵与口径天线',
  '平面终端与现代系统',
] as const;

export function getAntennasByChapter(chapter: number): AntennaShowcaseEntry[] {
  return ANTENNA_GALLERY_LIST.filter((entry) => entry.chapter === chapter);
}

export function getAntennaById(id: string): AntennaShowcaseEntry | undefined {
  return ANTENNA_GALLERY_CATALOG[id];
}

export function getPrimaryImagePlate(entry: AntennaShowcaseEntry): AntennaVisualPlate {
  return entry.plates.find((p) => p.kind === 'image' && p.imageSrc) ?? entry.plates[0];
}
