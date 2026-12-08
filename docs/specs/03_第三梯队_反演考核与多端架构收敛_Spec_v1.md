# 第三梯队 Spec v1.0：反演考核与多端架构收敛

> **所属总纲**：[`00_全书升维优化总纲与三梯队演进路线_Spec_v1.md`](./00_全书升维优化总纲与三梯队演进路线_Spec_v1.md)
> **梯队定位**：面向 AI 时代课程考核防作弊与复杂场景部署，落地参数随机化约束反演考核系统、全书精准锚点直达、无网教室 PWA 离线能力、移动端触控优化，以及第 5 章原生 React 架构收敛蓝图。
> **包含项目**：`T3.1` 防 AI 代写的参数随机化约束反演考核系统、`T3.2` 全书检索精确小节锚点直达、`T3.3` PWA 离线缓存与平板/移动端触控专项适配、`T3.4` 第 5 章原生 React 收敛迁移方案。

---

## T3.1 “防 AI 直接代写”的参数随机化约束反演考核系统（P0 · MUST）

### 1. 考核痛点与设计思路
传统固定数值计算题极易被通用大模型一键代写。在数字教材中，抗代写的根本方法不是限制联网，而是将考核升级为**“一人一题 + 交互帕累托寻优 + 物理极限判伪”**三重验证：
1. **确定性一人一题（Seeded PRNG）**：输入学号/姓名或课堂口令（仅在本地做哈希，不上传服务器），利用确定性伪随机数生成器（Mulberry32）为每位学生生成独一无二且保证有解（或刻意设置物理违例陷阱）的工程约束组；
2. **多目标约束反演**：学生必须在交互计算沙盒中反复权衡多个互斥参数（如主瓣宽度 vs 副瓣电平 vs 栅瓣边界，或发射功率 vs 口径 vs 降雨可用度），找到同时满足 3–4 条不等式约束的可行解；
3. **不可行任务判伪（物理极限检验）**：题库中按固定比例（约 20%）混入**物理上不可实现**的约束组合（如违背 Chu 极限、违背无栅瓣空间采样界、违背热噪声香农极限），要求学生不能盲目调参，而必须点击「判定为物理不可行」并精准指出所违背的物理定律与定量缺口。

### 2. 确定性种子与核心考核引擎（`src/utils/inversionAssessment.ts`）

#### 2.1 确定性哈希与 PRNG（零外部依赖）
- 使用 FNV-1a 32 位哈希将 `seedInput = "${studentSeed.trim().toLowerCase()}::${taskTemplateId}::v1"` 映射为无符号 32 位整数 `seed32`；
- 使用 Mulberry32 生成 $[0, 1)$ 均匀随机序列，确保同一学号在不同设备、不同时间打开均生成**完全一致**的题目参数，便于教师按学号复核！

#### 2.2 首批 4 套代表性反演考核模板（覆盖天线与传播核心）

| 模板 ID | 对应章节 | 反演任务描述 | 约束条件（随机化生成） | 内置物理极限陷阱条件 |
|---|---|---|---|---|
| **INV-CH04** | 第 4 章 | 电小天线封装与带宽反演 | 给定中心频率 $f_0 \in [400, 950]\,\mathrm{MHz}$、最大外接球半径 $a$ 与目标相对带宽 $\mathrm{FBW}_{\mathrm{req}}$，求最小可行 $ka$ 与匹配品质因数上限 | 当题目要求 $\mathrm{FBW}_{\mathrm{req}}$ 超出 Chu 极限 $Q_{\min} = 1/(ka)^3 + 1/(ka)$ 所允许的 $\mathrm{VSWR}=s=2$ 最大无损相对带宽 $\mathrm{FBW}_{\max} = \frac{s-1}{Q_{\min}\sqrt{s}} = \frac{1}{\sqrt{2}\,Q_{\min}}$ 时，触发不可行判伪 |
| **INV-CH05** | 第 5 章 | 相控阵无栅瓣低副瓣综合 | 给定最大扫描角 $\theta_{\max} \in [35^\circ, 60^\circ]$、最大主瓣半功率宽度 $\mathrm{HPBW}_{\max}$、最高副瓣电平 $\mathrm{SLL}_{\max} \in [-30, -18]\,\mathrm{dB}$ 与最大允许阵元数 $N_{\max}$，确定 $(N, d/\lambda, \text{加权窗})$ | 当给定 $N_{\max}$ 与无栅瓣间距上限 $d/\lambda < 1/(1+|\sin\theta_{\max}|)$ 决定的最大总口径仍无法同时满足 $\mathrm{HPBW}_{\max}$ 与 $\mathrm{SLL}_{\max}$ 时，触发不可行判伪 |
| **INV-CH07** | 第 7 章 | $K_{\mathrm{a}}$ / 5G 微带贴片尺寸与带宽反演 | 给定工作频点 $f_0 \in [2.4, 5.8]\,\mathrm{GHz}$、目标回波损耗 $|S_{11}| \le -15\,\mathrm{dB}$、基片介电常数 $\varepsilon_{\mathrm{r}}$ 候选集与厚度上限 $h_{\max}$，反演贴片长度 $L$、宽度 $W$ 与馈点位置 $y_0$ | 当限定极高 $\varepsilon_{\mathrm{r}}$ 与超薄 $h_{\max}$ 却要求宽阻抗带宽（超过贴片腔模理论带宽上限）时，触发不可行判伪 |
| **INV-CH10** | 第 10 章 | $K_{\mathrm{a}}$ 频段星地雨衰可用度链路反演 | 给定仰角 $\theta_{\mathrm{el}} \in [20^\circ, 55^\circ]$、年降雨率 $R_{0.01} \in [25, 85]\,\mathrm{mm/h}$、链路可用度 $99.9\%$ 与最小解调门限 $E_{\mathrm{b}}/N_0$，在功放上限与口径上限内反演 $(P_{\mathrm{t}}, D_{\mathrm{rx}}, \text{编码调制阶数})$ | 当最大功放与最大口径在 $R_{0.01}$ 引起的雨衰 + 天空噪声恶化双重惩罚下仍无法闭合最小余量 $M \ge 0\,\mathrm{dB}$ 时，触发不可行判伪 |

#### 2.3 校验码与提交摘要
- 学生达成可行解或准确完成物理不可行判伪后，系统基于 `(studentSeed, taskTemplateId, paramsHash, passed)` 生成 8 位可核验校验指纹（如 `EM5-9A4C-2F1E`），可一键复制或并入 T2.3 实验报告及 T1.2 JSON 学习档案；
- 教师端在附录 F《教师授课指南》内置「反演考核校验器」：输入学生学号与提交的 8 位指纹及参数，即可本地复算真伪与是否满足约束（纯前端确定性核验，无需搭建教务服务器）。

### 3. 验收标准
- **单元测试（`src/utils/inversionAssessment.test.ts`）**：
  - 确定性验证：同一 `(studentSeed, taskId)` 重复调用 100 次输出完全一致；不同学号生成参数分布合理且严格落入物理有效域；
  - 可行解验证：对每个模板的常规任务，自动求解器能找到通过所有约束的合法解；
  - 不可行陷阱验证：当显式触发违例参数组时，评估函数准确返回 `feasible: false` 并指明对应物理极限 ID（`CHU_LIMIT` / `GRATING_LOBE_BOUND` / `PATCH_BW_LIMIT` / `LINK_MARGIN_DEFICIT`）；
  - 校验指纹篡改检测：修改任意提交参数 1% 均导致指纹校验失败。

---

## T3.2 全书检索精确锚点直达（P0 · MUST）

### 1. 现状痛点（基于代码实查）
目前在 `BookFrontMatter.tsx`（总目录小节按钮、全书索引卡片）与 `GlobalSearchModal.tsx` 点击任意条目时，仅调用 `onSelectChapter(item.chapter)` 跳转到该章顶部，未能精准滚定位到目标小节。其根源在于 12 章 DOM 锚点命名不统一：
- 第 1、6、7 章：`sec-1.0`..`sec-1.9`、`sec-6.0`..`sec-6.5` / `sec-6.W` / `sec-6.R`、`sec-7.0`..`sec-7.5` / `sec-7.W` / `sec-7.R`；
- 第 2、3、4、8、9、10、11、12 章：`s2-0`..`s2-6` / `s2-w` / `s2-r` 等；
- 第 5 章（iframe 内）：`s5-0`..`s5-14`（带 `data-n="5.0"`..`data-n="5.14"`）。

### 2. 统一锚点解析与直达协议（`src/utils/sectionAnchorResolver.ts`）
1. **统一路由签名为**：
   ```typescript
   onSelectChapter: (ch: ActiveChapter, sectionNum?: string) => void;
   ```
2. **纯函数锚点解析器 `resolveSectionDomIds(chapter, sectionNum): string[]`**：
   - 依据 `chapter` 与 `sectionNum`（如 `'6.2'`、`'9.5'`、`'5.11'`），返回按优先级排列的候选 DOM ID 列表（覆盖 `sec-{ch}.{sub}`、`s{ch}-{sub}`、以及章节综合实验/回顾映射表）；
   - 同时为所有章节的 `<section>` 补充标准语义属性 `data-section-num="X.Y"`，使解析器可一次命中、彻底消除命名分歧。
3. **跨章节跳转与平滑聚焦**：
   - `App.tsx` 维护 `pendingAnchor: { chapter: ActiveChapter; section: string } | null`；
   - 普通章节（Ch01–04, Ch06–12）挂载完成后通过 `requestAnimationFrame` + 最多 3 次短重试查找目标元素并 `scrollIntoView({ behavior: 'smooth', block: 'start' })`，为目标标题添加 1.8 s 柔和高亮底纹动画（`anchor-flash`），随后清空 `pendingAnchor`；
   - **第 5 章（iframe）**：通过 `postMessage({ type: 'em-scroll-section', section: '5.6' }, '*')` 通知 iframe 内部定位；若 iframe 尚未加载完成，暂存目标节号并在 `onLoad` 回调触发后立即滚动定位。

### 3. 验收标准
- **单元测试（`src/utils/sectionAnchorResolver.test.ts`）**：遍历 `BOOK_CHAPTERS` 全部 106 个小节及 `BOOK_SEARCH_INDEX` 全部条目，验证 100% 映射到真实存在的 DOM ID；
- **浏览器端到端检查**：在 `Ctrl+K` 检索框搜索 `Ruze`（Ch06 §6.6）、`栅瓣`（Ch05 §5.6）、`法拉第旋转`（Ch11 §11.5），点击后均直接滚至对应小节并显示短时定位高亮。

---

## T3.3 PWA 离线无网教室支持与平板/移动端触控适配（P1 · SHOULD）

### 1. PWA 离线架构（严格遵循 Vite `vite-plugin-pwa` 规范）
针对大学阶梯教室、电磁暗室实验室等弱网或断网教学环境，将全书打包为可离线安装的标准 Progressive Web App：

1. **构建配置（`vite.config.ts`）**：
   - 接入 `VitePWA({ registerType: 'autoUpdate', ... })`；
   - `manifest` 必须包含完整合规字段：
     - `id: '/'`, `start_url: '/'`, `scope: '/'`, `display: 'standalone'`；
     - `name: '天线与电波传播 · 交互式数字教材'`；
     - `short_name: '天线与传播'`（5 汉字，严格 $\le 12$ 字符防截断）；
     - `theme_color: '#f8f6f1'`（浅纸色基调），`background_color: '#f8f6f1'`；
     - `icons`：至少提供 `pwa-192x192.png`（`purpose: 'any'`）、`pwa-512x512.png`（`purpose: 'any'`）以及留出 12% 安全边距的 `pwa-maskable-512x512.png`（`purpose: 'maskable'`），严禁混写 `'any maskable'`；
   - `index.html` 补充 `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`（180×180 PNG，满足 iOS Safari 规范）及 `mobile-web-app-capable` 元标签；
   - `tsconfig.json` 添加 `"vite-plugin-pwa/client"` 类型声明；
   - `devOptions: { enabled: true, type: 'module' }`，支持开发与预览环境验证。
2. **Workbox 预缓存预算与排除清单**：
   - `globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}']`；
   - **明确排除** `globIgnores: ['assets/aistudio/**']`（历史规划稿不占用用户离线缓存配额）；
   - 确保 KaTeX 字体（`.woff2`）与 `/ch05/index.html` 及其内联/静态依赖完整预缓存，实现 100% 断网可阅读、可算图、可交互；
   - 离线预缓存总预算控制在 **$\le 8\,\mathrm{MB}$**。
3. **应用内安装入口与断网提示（克制融入）**：
   - 实现 `usePWAInstall.ts` 与 `PWAInstallButton.tsx`，挂载于扉页顶栏右侧（或学习档案工具条）：
     - 已在 `standalone` 模式运行时自动隐藏；
     - Chromium/桌面/Android 捕获 `beforeinstallprompt` 提供一键安装；
     - iOS Safari 提供简洁中文指引弹窗（“点击底部分享图标 → 添加到主屏幕”）；
   - 实现 `useOnlineStatus.ts`：仅在 `navigator.onLine === false` 时在页面左下角显示极简纸墨风格离线提示条（“离线阅读模式 · 本地计算引擎运行正常”），联网时完全不渲染任何状态徽章（遵守 Clean UI 准则）。

### 2. 平板（iPad 768px）与移动端（390px）触控专项适配
1. **触控热区标准**：所有滑块拇指（`input[type="range"]::-webkit-slider-thumb`）、分段按钮、章节翻页键与知识图谱节点在 `@media (pointer: coarse)` 下最小点击热区 **$\ge 44\times 44\,\mathrm{px}$**。
2. **公式与表格防溢出**：所有居中展示公式（`.katex-display`）与数据表格外层强制 `overflow-x: auto; -webkit-overflow-scrolling: touch;`，严禁撑破移动视口导致整页水平滚动。
3. **SVG 交互画布手势防冲突**：可拖动游标的 SVG 画布绑定 `touch-action: pan-y`（水平拖拽游标时避免误触左右翻页）并统一改用 Pointer Events（`onPointerDown` / `onPointerMove` / `setPointerCapture`），兼容 Apple Pencil 与手指触控。
4. **响应式抽屉导航**：视口宽度 $< 960\,\mathrm{px}$ 时，各章常驻左侧目录自动收敛为顶部“本章目录”抽屉按钮，释放主阅读与沙盒列宽。

---

## T3.4 第 5 章原生 React 收敛迁移蓝图（P2 · 可选分阶段执行）

### 1. 迁移背景与利弊评估
- **现状**：第 5 章（`Chapter05.tsx` + `/public/ch05/index.html`）通过 `iframe` 托管原版旗舰静态页面，借助 React Portal 挂载统一知识图谱、复习卡片与方法论桥梁，并通过 `MutationObserver` + `postMessage` 同步主题与行内公式。
- **保留 iframe 的优势**：当前 11 个阵列沙盒与 10 组推导已完全稳定、零回归风险。
- **收敛为原生 React 的收益**：
  1. 彻底消除 `iframe` 高度滚动隔离、跨文档样式注入与 `MutationObserver` 性能开销；
  2. 原生共享 `PublicationContext`（导学路线、演示模式、实验报告导出、锚点直达、暗色主题无闪烁）；
  3. 统一将第 5 章阵列物理计算内核抽离至 `src/kernel/array/`，直接被第 8 章（自适应阵列）、T2.1（AI 物理引导反演）、T2.2（6G 近场聚焦）与 T3.1（相控阵反演考核）复用，彻底消灭重复公式代码。

### 2. 零回归分步迁移路线（3 个独立可回滚里程碑）

| 阶段 | 交付内容 | 验证门控与回滚策略 |
|---|---|---|
| **Phase A：内核抽离与黄金值锁定** | 将 `/public/ch05/index.html` 中全部阵列物理公式（二元阵、$N$ 元 ULA 阵因子、可见区、波束展宽、栅瓣判据、方向性系数数值积分、Dolph-Chebyshev / Taylor 综合、平面阵 $u$-$v$ 映射、互耦与移相量化、零点约束）抽离为纯 Float64 模块 `src/kernel/array/*.ts`，并编写 `src/kernel/ch05.test.ts` 覆盖全章 16 项黄金基准（如均匀阵第一副瓣 $-13.26\,\mathrm{dB}$、$-30\,\mathrm{dB}$ 切比雪夫权值等）。 | 不改动现有 `Chapter05.tsx` 界面；16 项黄金基准全部误差 $< 10^{-4}$ 方可进入 Phase B。 |
| **Phase B：原生章节组件与 11 沙盒重建** | 编写 `src/chapters/Chapter05Native.tsx` 与模块化沙盒组件（`src/components/ch05/*`），100% 复刻原版 §5.0–§5.14 文案、10 组推导与 11 个交互画布；原生读取并无缝兼容旧版 `localStorage['ch05.state']` 格式。 | 在开发/测试期通过特性开关（`?ch05=native`）并排比对原版 iframe 与原生版：16 项读数逐一核对、浅/深主题视觉截屏对比、所有预测关卡与自测完整跑通。 |
| **Phase C：切换默认实现与旧资产清理** | 默认路由切换至 `Chapter05Native.tsx`，确认全书 12 章统一渲染管线、PWA 离线体积下降且 Playwright 全量回归通过后，归档移除 `/public/ch05/index.html` 与 `upgradeCh05IframeMath` 桥接代码。 | 切换前保留完整 Git Tag（如 `v2.2-pre-ch05-native`），发现任何异常可一键回退。 |

### 3. 第三梯队验收总清单
- **单元测试**：`inversionAssessment.test.ts`、`sectionAnchorResolver.test.ts`、（若执行 T3.4）`src/kernel/ch05.test.ts` 100% 通过；
- **PWA 专项核验**：检查生成的 `manifest.webmanifest`、`sw.js`、192/512/maskable/apple-touch 图标、无网断网模拟下刷新页面仍可打开全书 12 章与公式字体；
- **多端浏览器巡检**：1440×900（桌面）、768×1024（iPad）、390×844（手机）三视口 × 浅/深双主题全量排查，零水平溢出、零截断、触控热区达标。
