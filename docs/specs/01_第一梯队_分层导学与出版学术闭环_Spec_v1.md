# 第一梯队 Spec v1.0：分层导学与出版学术闭环

> **所属总纲**：[`00_全书升维优化总纲与三梯队演进路线_Spec_v1.md`](./00_全书升维优化总纲与三梯队演进路线_Spec_v1.md)
> **梯队定位**：高教学采纳回报、零架构破坏、直接补齐国家级一流数字教材出版规范与教学习闭环。
> **包含项目**：`T1.1` 学时分层导学体系、`T1.2` 方法论能力诊断画像与档案导入导出、`T1.3` 国家重大工程案例与电磁伦理融入、`T1.4` 出版级学术附录 D/E 与全书 GB/T 排版终校。

---

## T1.1 学时分层导学体系（P0 · MUST）

### 1. 业务与教学目标
不同院校开设《天线与电波传播》的课时差异显著（48 学时本科必修、64 学时本科拔高/研究生衔接、一线射频工程师速查）。本模块需在不删减任何正文深度的前提下，提供清晰、可切换的**导学路线视图**，让师生一眼区分“必学核心”“拔高拓展”与“工程速查重点”。

### 2. 数据结构设计（`src/data/studyTrackData.ts`）

```typescript
import type { ActiveChapter } from './bookCatalog.ts';

export type StudyTrackId = 'core48' | 'advanced64' | 'engineering';

export type SectionTier = 'required' | 'recommended' | 'optional';

export interface StudyTrackMeta {
  id: StudyTrackId;
  label: string;
  shortLabel: string;
  targetHours: string;
  audience: string;
  guidanceNote: string;
}

export interface ChapterTrackPlan {
  chapter: ActiveChapter;
  /** 本章在该路线下的建议学时 */
  hours: Record<StudyTrackId, number>;
  /** 各小节（按 bookCatalog.ts 中 sections[].num 索引）的分层等级 */
  sectionTiers: Record<string, Record<StudyTrackId, SectionTier>>;
}
```

### 3. 全书 12 章学时分配硬性基准（黄金约束）
- `core48` 全书 12 章学时总和 **MUST 严格等于 48 学时**；
- `advanced64` 全书 12 章学时总和 **MUST 严格等于 64 学时**；
- `engineering` 不按课堂学时折算（`hours` 标注为建议速查分钟数或 `0` 表示按需查阅，优先高亮所有“综合设计实验、公式与参数速查、误差与预算”小节）。

| 章号 | 章节名称 | 48 学时（核心必修） | 64 学时（拔高完整） | 48 学时下可标记为 `optional`（选学）的小节 |
|---:|---|---:|---:|---|
| 1 | 导论与电磁辐射 | 2 | 3 | 1.5（一维 FDTD 数值细节） |
| 2 | 电磁辐射基础 | 4 | 5 | 2.5（高阶截断误差展开）、2.6（磁环对偶完整推导） |
| 3 | 天线的度量衡 | 4 | 5 | 3.7（雷达方程扩展） |
| 4 | 线天线 | 5 | 6 | 4.3（互阻抗感应电动势推导）、4.6（螺旋/对数周期）、4.7（Chu 极限推导） |
| 5 | 阵列天线 | 7 | 10 | 5.10（互耦量化误差）、5.12（前沿拓展）、5.13（跨领域专题） |
| 6 | 口径天线 | 4 | 6 | 6.6（Ruze 推导细节）、6.7（卡塞格伦双反射面） |
| 7 | 微带与平面天线 | 4 | 5 | 7.5（表面波细节）、7.6（毫米波 AiP） |
| 8 | 现代天线工程 | 4 | 6 | 8.3（LMS 收敛步长）、8.4（三类全波算法对比细节） |
| 9 | 自由空间与近地传播 | 4 | 5 | 9.7（地波传播细节） |
| 10 | 大气、对流层与星地传播 | 3 | 4 | 10.4（亮温推导细节）、10.5（LEO 轨道几何） |
| 11 | 电离层与天波传播 | 3 | 4 | 11.6（空间天气与电离层闪烁） |
| 12 | 复杂环境与移动无线信道 | 4 | 5 | 12.6（毫米波稀疏信道与 RIS） |
| **合计** | **全两篇 12 章** | **48** | **64** | 48 学时仍完整覆盖上篇核心天线与下篇四大传播机制 |

> **注**：`core48` 与 `advanced64` 中，每章 `required` 小节占比应保持合理梯度；`advanced64` 除个别拓展小节外均设为 `required` 或 `recommended`。`sectionTiers` 中的键名 MUST 与 `BOOK_CHAPTERS[i].sections[].num` 一一对应（由单元测试自动校验覆盖率 100%）。

### 4. 状态持久化与交互设计
- **存储键**：`em_study_track_v1`，默认值 `'advanced64'`（不隐藏任何章节，保持完整阅读体验）。
- **上下文暴露**：在 `PublicationContext` 中新增 `studyTrack: StudyTrackId` 与 `onChangeStudyTrack: (track: StudyTrackId) => void`。
- **界面呈现（遵循 R5 零药丸纪律）**：
  1. **扉页总目录区（`BookFrontMatter.tsx` `#toc`）**：在既有“按篇幅筛选（全书/上篇/下篇）”分段控件旁，增设简洁分段切换器：`48 学时核心`｜`64 学时完整`｜`工程速查`。切换后：
     - 每章元信息行自动显示当前路线建议学时（如 `建议 7 学时`）；
     - 展开章内小节网格时，每个小节编号旁以极简印刷记号区分：`● 必学`（深墨实心点）/ `◐ 推荐` / `○ 选学`（浅灰弱化文字，但仍可点击阅读，绝不禁用或隐藏正文）。
  2. **章内左侧/顶部目录**：对当前路线标注为 `optional` 的小节显示柔和降权样式与小字标记“选”，方便学生课堂跟读；第 5 章通过 `postMessage({ type: 'em-study-track', track })` 同步标记。
  3. **编目信息卡（`BookFrontMatter.tsx` `#preface`）**：动态联动显示当前所选路线及总学时。

### 5. 验收标准
- **单元测试（`src/utils/studyTrack.test.ts`）**：
  - 断言 `sum(hours.core48) === 48` 且 `sum(hours.advanced64) === 64`；
  - 断言全书 12 章所有小节编号在 `STUDY_TRACK_PLANS` 中零缺失、零冗余；
  - 断言 `loadStudyTrack` 对非法/缺失 `localStorage` 值安全回退 `'advanced64'`。
- **浏览器端到端检查**：切换三档路线后刷新页面，所选路线保持持久化；浅/深主题下目录标记清晰可读、无拥挤折行。

---

## T1.2 方法论能力诊断画像与学习档案导入导出（P0 · MUST）

### 1. 业务与教学目标
既有“学习档案（`#archive`）”仅统计章节翻阅数与总自测数，缺乏**面向能力维度的学习诊断**，且浏览器清缓存或更换设备即丢失全部学习记录。本模块建立两项闭环：
1. **基于 T1–T8 方法论与全书三大主线的实时诊断引擎**；
2. **标准 JSON 个人学习档案一键导出与校验导入**（零后端即可跨电脑/平板迁移学习记录，便于提交课程学习档案）。

### 2. 能力诊断算法规范（纯函数：`src/utils/learningDiagnostics.ts`）

#### 2.1 输入数据源（只读聚合既有存储）
对每一章 $c \in \{1,\dots,12\}$，计算单章综合掌握度 $s_c \in [0, 1]$：
$$s_c = 0.25\,v_c + 0.30\,r_c + 0.25\,m_c + 0.20\,t_c$$
其中各分项均严格归一化到 $[0, 1]$：
- $v_c$（阅读完备度）：已标记读完 $= 1.0$；已翻阅且有交互记录 $= 0.5$；仅翻阅 $= 0.25$；未开始 $= 0$。
- $r_c$（复习卡片掌握率）：`masteredCount / totalCards`（来自 `em_srs_mastery_chNN_v1` 与 `ALL_CHAPTER_REVIEW_BUNDLES[c].cards.length`）。
- $m_c$（随堂自测与预测关卡完成率）：复用 `bookCatalog.ts` 中 `readChapterActivity()` 返回的 `mcDoneCount + gatesDoneCount`，计算 $\min\bigl(1, (\text{mcDoneCount} + \text{gatesDoneCount}) / N_{\text{check},c}\bigr)$（其中 $N_{\text{check},c} \ge 1$ 为独立导出的各章实测题目与关卡总数校准表，避免除零或硬编码）。
- $t_c$（跨课程方法论迁移思辨完成项）：该章在 `em_method_transfer_v1` 中已完成 $= 1.0$，否则 $= 0$。

> **设计说明**：权重之和 $0.25 + 0.30 + 0.25 + 0.20 = 1.00$，纯确定性算术，无任何黑箱评分。

#### 2.2 八大方法论（T1–T8）聚合得分
对每一项方法论 $M \in \{\text{T1},\dots,\text{T8}\}$：
- 令 $\mathcal{C}(M) = \{c \mid M \in \text{CHAPTER\_METHODOLOGIES}[c].\text{methodIds}\}$；
- 得分 $S(M) = \frac{1}{|\mathcal{C}(M)|}\sum_{c \in \mathcal{C}(M)} s_c \in [0, 1]$，展示为百分制整数 $\mathrm{round}(100\cdot S(M))$；
- 同时按 `THREE_BOOK_HIGHWAYS` 三条主线计算三条主线平均掌握度 $S_{\mathrm{hw}}$。

#### 2.3 薄弱环节识别与精准推荐
- 筛选得分最低的前 2 项方法论（若全书尚未开始，则默认推荐从第 1 章 T3/T8 起步）；
- 对每项薄弱方法论，自动定位其覆盖章节中 $s_c$ 最低的章节及对应 `mappings[0].chapterSection`，生成可点击直达的“建议优先复习”清单（最多 3 条，清晰说明原因，如“第 6 章复习卡片尚未掌握，涉及 T4 二维傅里叶口径对偶”）。

### 3. 个人学习档案 JSON 导出/导入协议（`src/utils/archiveCodec.ts`）

```typescript
export interface BookArchiveEnvelopeV1 {
  schema: 'em-textbook-archive';
  schemaVersion: 1;
  exportedAt: string; // ISO-8601 UTC
  bookEdition: string;
  studyTrack: StudyTrackId;
  readerState: BookReaderState;
  transferCompleted: number[]; // 1..12
  chapterProgress: Partial<Record<ActiveChapter, Record<string, unknown>>>;
  srsMastery: Partial<Record<ActiveChapter, string[]>>;
  /** 预留给第三梯队反演考核的可选扩展字段 */
  inversionRecords?: Record<string, unknown>;
}
```

#### 安全校验与容错要求（MUST）
1. **严格白名单解析**：导入 JSON 时**必须**验证 `schema === 'em-textbook-archive'`、`schemaVersion === 1`，仅提取白名单字段，丢弃未知字段与原型污染键（`__proto__`、`constructor`、`prototype`），绝不直接将任意对象写入 `localStorage`。
2. **两种合并模式**：导入前弹出简洁确认面板，显示档案导出时间、涵盖章数与自测数，提供两种模式：
   - **合并导入（默认推荐）**：对 `visitedChapters`、`completedChapters`、`bookmarks`、`transferCompleted`、`srsMastery` 取并集，避免误覆盖本机新进度；
   - **覆盖导入**：清空已有学习记录后整体还原。
3. **文件命名**：导出文件名固定为 `antenna-em-archive-YYYYMMDD.json`。

### 4. 可视化呈现规范（`BookFrontMatter.tsx` `#archive` 升级）
- 在学习档案区新增「方法论与知识主线诊断」双栏面板：
  - **左栏（SVG 8 轴能力雷达图 / 横向条形对照图）**：采用精细坐标网线与 `--c-beam` 语义主色绘制 T1–T8 掌握度分布（配完整数值标签，满足无障碍可读性），下方列出全书三大主线掌握条；
  - **右栏（诊断建议与档案工具）**：展示 1–3 条精准回看建议（点击按钮跳转对应章节），以及 `导出学习档案 (.json)` 与 `导入学习档案` 按钮。
- 严禁使用仪表盘浮夸发光特效，严格保持纸墨学术报表风格。

### 5. 验收标准
- **单元测试（`src/utils/learningDiagnostics.test.ts`、`src/utils/archiveCodec.test.ts`）**：
  - 黄金用例 1：空存储状态下所有 T1–T8 得分为 0，推荐列表返回初始起步建议；
  - 黄金用例 2：全 12 章满分状态下所有 T1–T8 得分严格等于 100；
  - 黄金用例 3：仅完成第 5 章时，覆盖 T1–T8 的得分按 $1/|\mathcal{C}(M)|$ 精确匹配理论值（误差 0）；
  - 编解码用例：正常往返（export → parse → import）无损一致；畸形 JSON、错误 `schemaVersion`、含 `__proto__` 载荷与超长字符串（> 2 MB）均被安全拒绝并返回可读中文错误提示。

---

## T1.3 国家重大工程案例与电磁伦理自然融入（P1 · SHOULD）

### 1. 业务与教学目标
避免生硬说教，将我国在射电天文、卫星导航、空天地通信及电磁兼容与安全领域的真实工程参数，直接嵌入相关章节的物理模型与交互预设中，让学生在亲手调节参数时切身体会国家重大工程背后的电磁极限与工程伦理责任。

### 2. 案例规划与科学参数核验表（共 5 处高契合度融入）

| 编号 | 落位章节与小节 | 工程主题 | 核心物理量与真实参数（须严格核验） | 交互方式与教学要点 |
|---|---|---|---|---|
| **E1** | 第 1 章 §1.1 / §1.6 | 无线电频谱规划与电磁暴露安全（SAR / GB 8702） | 我国《电磁环境控制限值》（GB 8702—2014）公众暴露电场有效值限值（30 MHz–3 GHz 频段 $E_{\mathrm{rms}} \le 12\,\mathrm{V/m}$，等效功率密度 $0.4\,\mathrm{W/m}^2$）；移动终端比吸收率 $\mathrm{SAR} \le 2.0\,\mathrm{W/kg}$（10 g 组织均值） | 在 §1.1 频谱或 §1.6 能量传递旁增加「工程伦理与规范专栏」：用远场关系 $S = E_{\mathrm{rms}}^2/\eta_0 = |E_0|^2/(2\eta_0)$ 演示电磁暴露定量核算，澄清“电离辐射 vs 非电离射频热效应”科学边界，强调频谱作为国家稀缺战略资源的合规使用。 |
| **E2** | 第 5 章 §5.9 / §5.12 | 低轨卫星互联网 / 5G-A 大规模相控阵 | $K_{\mathrm{a}}$ 频段星载/终端平面相控阵（如 $f = 28\,\mathrm{GHz}$，$\lambda = 10.7069\,\mathrm{mm}$，半波长间距 $d = 5.3534\,\mathrm{mm}$，$16\times 16$ 单元，扫描范围 $\pm 60^\circ$） | 在平面阵沙盒新增一键工程预设「$K_{\mathrm{a}}$ 频段低轨终端相控阵」，直接观察 $\pm 60^\circ$ 扫描增益跌落 $\cos^{1.2}\theta_0$、有效口径投影与栅瓣边界。 |
| **E3** | 第 6 章 §6.6 | FAST 500 m 口径球面射电望远镜主动反射面 | 物理口径 $D = 500\,\mathrm{m}$，瞬时照明抛物面口径 $D_{\mathrm{eff}} = 300\,\mathrm{m}$，工作频段 $70\,\mathrm{MHz}$–$3\,\mathrm{GHz}$；3 GHz（CODATA 精确波长 $\lambda = 99.9308\,\mathrm{mm}$）下主动促动器将面形均方根误差控制在 $\sigma = 5\,\mathrm{mm}$（约 $\lambda/20$），按 Ruze 公式 $\eta_{\mathrm{rms}} = \exp[-(4\pi\sigma/\lambda)^2] = \exp(-0.3953) \approx 0.6735$（损耗约 $1.72\,\mathrm{dB}$） | 在 §6.6 Ruze 沙盒新增一键预设「FAST 300 m 有效口径（3 GHz）」，让学生亲手把 $\sigma$ 从 $2\,\mathrm{mm}$ 拉到 $10\,\mathrm{mm}$，体会为何百米级天线必须依赖主动促动器实时校准面形。 |
| **E4** | 第 7 章 §7.4 / §7.6 | 终端天线低 SAR 与合规抗干扰设计 | 手机多频段 PIFA / 贴片在人手/人头介电加载下（人体组织等效 $\varepsilon_{\mathrm{r}} \approx 40$）谐振频偏与效率跌落，以及向背离人体方向整形辐射的伦理与工程考量 | 在 §7.6 旁增设结构化工程案例框「终端人体加载、SAR 约束与绿色低功耗辐射」，与 §7.5 基片介质加载形成物理呼应。 |
| **E5** | 第 11 章 §11.5 | 北斗三号（BDS-3）多频信号消电离层定位 | 北斗三号公开服务频点：$B1C = 1575.42\,\mathrm{MHz}$、$B2a = 1176.45\,\mathrm{MHz}$、$B3I = 1268.52\,\mathrm{MHz}$；一阶电离层群延迟 $\Delta L_{\mathrm{iono}} = \frac{40.3}{f^2}\mathrm{TEC}$（国际单位制：$f$ 单位 $\mathrm{Hz}$，$\mathrm{TEC}$ 单位 $\mathrm{el/m}^2$，$1\,\mathrm{TECU}=10^{16}\,\mathrm{el/m}^2$）；以 $\mathrm{TEC} = 50\,\mathrm{TECU}$ 计算，$B1C$ 误差为 $8.1186\,\mathrm{m}$，$B2a$ 误差为 $14.5589\,\mathrm{m}$，无电离层线性组合系数 $\frac{f_1^2}{f_1^2 - f_2^2} \approx 2.2606$ 与 $-\frac{f_2^2}{f_1^2 - f_2^2} \approx -1.2606$ 精确消去一阶误差 | 在 §11.5 双频 GNSS 校正沙盒新增一键预设「北斗三号 B1C + B2a 双频消电离层」，直接输出单频误差、组合残差与电离层延迟消去效果。 |

### 3. 工程数据统一封装（`src/data/engineeringCasesData.ts`）
- 所有案例的物理常数、频点、标准编号与说明文本集中维护在独立数据模块中，配合统一排版组件 `EngineeringCaseCard.tsx`（左侧细竖线强调、顶部“工程案例 / 规范编号”小号印刷标头，零药丸、无花哨底色）。
- 涉及沙盒预设的 E2、E3、E5 直接复用现有 Float64 物理内核实时计算，不做写死假数。

### 4. 验收标准
- **黄金值核验（单元测试）**：
  - FAST $\sigma = 5\,\mathrm{mm}, f = 3\,\mathrm{GHz}$（$\lambda = 99.9308\,\mathrm{mm}$）时 Ruze 效率 $= 0.6735 \pm 0.0005$（$-1.717\,\mathrm{dB} \pm 0.005\,\mathrm{dB}$）；
  - 北斗三号 $B1C = 1575.42\,\mathrm{MHz}, B2a = 1176.45\,\mathrm{MHz}, \mathrm{TEC} = 50\,\mathrm{TECU}$ 时，单频群延迟分别为 $8.1186\,\mathrm{m} \pm 0.005\,\mathrm{m}$ 与 $14.5589\,\mathrm{m} \pm 0.005\,\mathrm{m}$，双频一阶组合残差 $< 10^{-9}\,\mathrm{m}$；
  - GB 8702 场强 $E_{\mathrm{rms}} = 12\,\mathrm{V/m}$ 在远场平面波下对应的功率密度：$S = E_{\mathrm{rms}}^2 / \eta_0 = 144 / 376.7303 \approx 0.3822\,\mathrm{W/m}^2$（国标限值取 $0.4\,\mathrm{W/m}^2$，公式中明确区分有效值 $E_{\mathrm{rms}}$ 与幅值 $E_0 = \sqrt{2}E_{\mathrm{rms}}$，严禁混淆）。

---

## T1.4 出版级学术附录 D/E 与全书 GB/T 排版终校（P0 · MUST）

### 1. 附录 D：权威参考文献与国际/国家标准对照表（`src/data/academicAppendixData.ts`）

#### 1.1 著录格式强制要求（MUST）
全部文献严格遵循中国国家标准 **GB/T 7714—2015《信息与文献 参考文献著录规则》**，分为三类展示，且每条均标明**对应本书章节**：

1. **经典教材与专著（不少于 10 部）**：
   - Balanis C A. *Antenna Theory: Analysis and Design*[M]. 4th ed. Hoboken: John Wiley & Sons, 2016.（对应第 1–8 章）
   - Stutzman W L, Thiele G A. *Antenna Theory and Design*[M]. 3rd ed. Hoboken: John Wiley & Sons, 2012.（对应第 2–7 章）
   - Kraus J D, Marhefka R J. *Antennas for All Applications*[M]. 3rd ed. New York: McGraw-Hill, 2002.（对应第 1–6 章）
   - Mailloux R J. *Phased Array Antenna Handbook*[M]. 3rd ed. Norwood: Artech House, 2018.（对应第 5、8 章）
   - Pozar D M. *Microwave Engineering*[M]. 4th ed. Hoboken: John Wiley & Sons, 2011.（对应第 3、7、8 章）
   - Rappaport T S. *Wireless Communications: Principles and Practice*[M]. 2nd ed. Upper Saddle River: Prentice Hall, 2002.（对应第 9、12 章）
   - Goldsmith A. *Wireless Communications*[M]. Cambridge: Cambridge University Press, 2005.（对应第 8、12 章）
   - 魏文元, 宫德明, 陈必森. 天线原理[M]. 北京: 国防工业出版社, 1985.（对应第 1–6 章）
   - 宋铮, 张建华, 黄冶. 天线与电波传播[M]. 第 2 版. 西安: 西安电子科技大学出版社, 2011.（对应第 1–12 章）
   - 谢处方, 饶克谨. 电磁场与电磁波[M]. 第 5 版. 北京: 高等教育出版社, 2019.（对应第 1、2、9 章）
2. **国际与国家工程标准（不少于 10 项）**：
   - IEEE Std 145—2013, *IEEE Standard for Definitions of Terms for Antennas*（第 3 章核心定义权威来源）
   - ITU-R P.525-4, *Calculation of free-space attenuation*（第 3、9 章）
   - ITU-R P.526-15, *Propagation by diffraction*（第 9 章刃形绕射）
   - ITU-R P.453-14, *The radio refractive index: its formula and refractivity data*（第 10 章折射率与 $k=4/3$）
   - ITU-R P.676-13, *Attenuation by atmospheric gases and related effects*（第 10 章氧气/水汽吸收）
   - ITU-R P.838-3, *Specific attenuation model for rain for use in prediction methods*（第 10 章雨衰系数 $k, \alpha$）
   - ITU-R P.618-13, *Propagation data and prediction methods required for the design of Earth-space telecommunication systems*（第 10 章星地链路与可用度）
   - ITU-R P.531-14, *Ionospheric propagation data and prediction methods required for the design of satellite services and systems*（第 11 章电离层群延迟与法拉第旋转）
   - 3GPP TR 38.901, *Study on channel model for frequencies from 0.5 to 100 GHz*（第 8、12 章移动/毫米波信道）
   - GB 8702—2014, 电磁环境控制限值（第 1、7 章电磁安全规范）
   - GB/T 3101—1993 & GB/T 3102.11—1993（全书量符号正斜体规范）
3. **里程碑原始论文（4–6 篇）**：
   - Chu L J. Physical limitations of omni-directional antennas[J]. *Journal of Applied Physics*, 1948, 19(12): 1163–1175.（§4.7）
   - Dolph C L. A current distribution for broadside arrays which optimizes the relationship between beam width and side-lobe level[J]. *Proceedings of the IRE*, 1946, 34(6): 335–348.（§5.8）
   - Ruze J. Antenna tolerance theory—A review[J]. *Proceedings of the IEEE*, 1966, 54(4): 633–640.（§6.6）
   - Friis H T. A note on a simple transmission formula[J]. *Proceedings of the IRE*, 1946, 34(5): 254–256.（§3.6）
   - Clarke R H. A statistical theory of mobile-radio reception[J]. *Bell System Technical Journal*, 1968, 47(6): 957–1000.（§12.4）

### 2. 附录 E：中英文规范术语与缩略语速查表
- **词条规模**：覆盖全书 12 章核心术语与缩略语 **50–60 条**，遵循全国科学技术名词审定委员会规范译名（如统一用“副瓣电平 SLL”“方向性系数 $D$”“包络相关系数 ECC”“菲涅耳区”“最高可用频率 MUF”“智能超表面 RIS”等）。
- **数据结构**：
```typescript
export interface GlossaryEntry {
  id: string;
  abbr?: string;        // 如 HPBW, VSWR, ECC, MUF, TEC
  zh: string;           // 规范中文术语
  en: string;           // 规范英文术语
  symbolTex?: string;   // 对应标准数学符号（遵循 GB/T 3102.11）
  definition: string;   // 一句话精确释义
  chapter: ActiveChapter;
  section: string;      // 如 '3.1', '5.6'
}
```
- **交互要求**：支持按中文/英文/缩略语即时过滤，并支持按“上篇/下篇/全部”筛选，点击条目章节标签可直接跳转该章（并在第三梯队升级为小节直达）。

### 3. 全书残余 GB/T 3102.11 公式与目录一致性终校（MUST）
经代码实查，以下具体缺陷须在第一梯队彻底修正：

1. **`src/data/bookCatalog.ts` 中 `BOOK_SEARCH_INDEX` 的 `formulaTex` 正体化修正**：
   - `idx-2-hertz`：`\frac{1}{jkr}` 全部改为 `\frac{1}{\mathrm{j}kr}`；
   - `idx-3-smith`：`Z_L` 改为 `Z_{\mathrm{L}}`；
   - `idx-3-friis`：`P_r, P_t, G_t, G_r` 改为 `P_{\mathrm{r}}, P_{\mathrm{t}}, G_{\mathrm{t}}, G_{\mathrm{r}}`；
   - `idx-4-dipole`：`R_r` 改为 `R_{\mathrm{r}}`；
   - `idx-5-prod`：`f_e` 改为 `f_{\mathrm{e}}`；
   - `idx-6-ft2d`：`E_a(x',y')\,e^{jk(x'u+y'v)}\,dx'dy'` 改为 `E_{\mathrm{a}}(x',y')\,\mathrm{e}^{\mathrm{j}k(x'u+y'v)}\,\mathrm{d}x'\mathrm{d}y'`；
   - `idx-9-tworay`：`d_b, h_t, h_r` 改为 `d_{\mathrm{b}}, h_{\mathrm{t}}, h_{\mathrm{r}}`；
   - `idx-11-plasma`：`f_p, N_e` 改为 `f_{\mathrm{p}}, N_{\mathrm{e}}`；
   - `idx-11-ray`：`f_c` 改为 `f_{\mathrm{c}}`；
   - `idx-12-pdp`：`B_c, T_c, f_D` 改为 `B_{\mathrm{c}}, T_{\mathrm{c}}, f_{\mathrm{D}}`。
2. **`src/data/bookCatalog.ts` 中文本上标与行内数学渲染统一**：
   - `BOOK_CHAPTERS[1].sections[3]`（`2D²/λ`）、`BOOK_CHAPTERS[8].polarisQuestion`（`r⁻²`、`r⁻⁴`）、`BOOK_CHAPTERS[8].sections[5]`（`d⁻⁴`）以及 `BOOK_SEARCH_INDEX` 摘要中的 `1/r³`、`1/r²`、`(ka)⁻³`、`f⁻²` 均确保经 `<RichText>` / `<MathProse>` 渲染为标准 KaTeX 公式（或使用 `$...$` 显式分隔），消除 Unicode 上标混排。
3. **第 5 章目录与实际小节对齐**：
   - 核实 `public/ch05/index.html` 中 `s5-11`（综合设计实验）、`s5-12`（前沿）、`s5-13`（通用分析方法）、`s5-14`（本章回顾）与 `BOOK_CHAPTERS[4].sections` 的编号标题差异，统一二者描述，为第三梯队精确锚点跳转扫清障碍。

### 4. 第一梯队代码落位与验收清单
- **新增文件**：
  - `src/data/studyTrackData.ts`
  - `src/data/engineeringCasesData.ts`
  - `src/data/academicAppendixData.ts`
  - `src/utils/learningDiagnostics.ts` + `src/utils/learningDiagnostics.test.ts`
  - `src/utils/archiveCodec.ts` + `src/utils/archiveCodec.test.ts`
  - `src/utils/studyTrack.ts` + `src/utils/studyTrack.test.ts`
  - `src/components/EngineeringCaseCard.tsx`
  - `src/publication/LearningDiagnosticsPanel.tsx`
  - `src/publication/AcademicAppendices.tsx`
- **修改文件**：
  - `src/data/bookCatalog.ts`（GB/T 终校 + Ch05 小节对齐）
  - `src/publication/PublicationContext.tsx` & `src/App.tsx`（接入 `studyTrack`）
  - `src/publication/BookFrontMatter.tsx`（目录学时切换器、附录 D/E、诊断画像与档案导入导出）
  - `src/chapters/Chapter01.tsx`、`Chapter05.tsx`、`Chapter06.tsx`、`Chapter07.tsx`、`Chapter11.tsx`（自然融入 E1–E5 工程案例卡片与预设）
- **终验门控**：所有单元测试通过 + `tsc --noEmit` + `npm run lint` + `npm run build` + Playwright 浅/深色桌面与移动端截屏审查。
