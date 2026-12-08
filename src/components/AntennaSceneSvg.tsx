import React from 'react';
import type { AntennaSceneSvgId } from '../data/antennaGalleryData';

interface AntennaSceneSvgProps {
  sceneId: AntennaSceneSvgId;
  className?: string;
}

/**
 * Publication-grade engineering cutaway & real-world application scenario illustrations.
 * Uses CSS variables (--c-paper, --c-panel, --c-ink, --c-ink2, --c-beam, --c-geom, --c-phase, --c-rule)
 * so every plate automatically adapts crisply to Light and Dark editorial themes.
 */
export const AntennaSceneSvg: React.FC<AntennaSceneSvgProps> = ({ sceneId, className }) => {
  const commonProps = {
    viewBox: '0 0 640 480',
    className: className ? `ant-scene-svg ${className}` : 'ant-scene-svg',
    role: 'img' as const,
    'aria-hidden': true,
  };

  switch (sceneId) {
    case 'dipole-hardware':
      return (
        <svg {...commonProps}>
          <defs>
            <linearGradient id="dh-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--c-sunk, #f4f1ea)" />
              <stop offset="100%" stopColor="var(--c-panel, #ebe6dc)" />
            </linearGradient>
            <linearGradient id="dh-cu" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d98c54" />
              <stop offset="50%" stopColor="#b86631" />
              <stop offset="100%" stopColor="#8c471c" />
            </linearGradient>
            <linearGradient id="dh-al" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c7ced6" />
              <stop offset="50%" stopColor="#8d97a4" />
              <stop offset="100%" stopColor="#5c6572" />
            </linearGradient>
          </defs>
          <rect width="640" height="480" fill="url(#dh-bg)" />
          {/* Subtle technical grid */}
          <g stroke="var(--c-rule, rgba(0,0,0,0.08))" strokeWidth="0.8">
            <line x1="320" y1="24" x2="320" y2="456" strokeDasharray="4 4" />
            <line x1="24" y1="240" x2="616" y2="240" strokeDasharray="2 6" opacity="0.5" />
          </g>

          {/* Left: Symmetric Electric Dipole Cutaway */}
          <g transform="translate(0, 0)">
            <text x="160" y="42" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
              对称电偶极子（E 基元）
            </text>
            {/* Upper & Lower Dipole Arms */}
            <rect x="152" y="72" width="16" height="148" rx="6" fill="url(#dh-al)" stroke="var(--c-ink, #1c1917)" strokeOpacity="0.3" />
            <rect x="152" y="254" width="16" height="148" rx="6" fill="url(#dh-al)" stroke="var(--c-ink, #1c1917)" strokeOpacity="0.3" />
            {/* Insulator feed block */}
            <rect x="142" y="218" width="36" height="38" rx="4" fill="var(--c-paper, #fff)" stroke="var(--c-ink2, #57534e)" strokeWidth="1.4" />
            <circle cx="160" cy="228" r="3.5" fill="var(--c-beam, #b45309)" />
            <circle cx="160" cy="246" r="3.5" fill="var(--c-phase, #0f766e)" />
            {/* Coaxial feed + Balun */}
            <rect x="178" y="230" width="68" height="14" rx="2" fill="#475569" />
            <rect x="196" y="226" width="26" height="22" rx="3" fill="url(#dh-cu)" />
            <text x="235" y="218" fill="var(--c-ink2, #57534e)" fontSize="10.5" fontFamily="monospace">50 Ω 巴伦馈入</text>

            {/* Standing wave current distribution I(z) */}
            <path
              d="M 146 76 C 102 128, 86 184, 86 237 C 86 290, 102 346, 146 398"
              fill="none"
              stroke="var(--c-beam, #c2410c)"
              strokeWidth="2.4"
              strokeDasharray="6 3"
            />
            <path
              d="M 146 76 C 102 128, 86 184, 86 237 C 86 290, 102 346, 146 398 L 146 398 L 146 76 Z"
              fill="var(--c-beam, #c2410c)"
              fillOpacity="0.1"
            />
            <text x="72" y="241" textAnchor="end" fill="var(--c-beam, #c2410c)" fontSize="11.5" fontWeight="600">I(z)</text>
            {/* E-field polarity marks */}
            <text x="180" y="92" fill="var(--c-beam, #c2410c)" fontSize="13" fontWeight="700">+</text>
            <text x="180" y="392" fill="var(--c-phase, #0f766e)" fontSize="14" fontWeight="700">−</text>
            <text x="160" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
              驻波电流居中最大 · 端头开路为零
            </text>
          </g>

          {/* Right: Shielded Small Magnetic Loop */}
          <g transform="translate(320, 0)">
            <text x="160" y="42" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
              开缝静电屏蔽小磁环（H 基元）
            </text>
            {/* Outer copper shield loop with top capacitive gap */}
            <path
              d="M 152 104 A 118 118 0 1 0 168 104"
              fill="none"
              stroke="url(#dh-cu)"
              strokeWidth="15"
              strokeLinecap="butt"
            />
            {/* Inner concentric conductor */}
            <path
              d="M 156 104 A 118 118 0 1 0 164 104"
              fill="none"
              stroke="#fde68a"
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
            {/* Top shield break / tuning gap */}
            <rect x="148" y="93" width="24" height="22" rx="3" fill="var(--c-paper, #fff)" stroke="var(--c-beam, #b45309)" strokeWidth="1.4" />
            <line x1="156" y1="98" x2="156" y2="110" stroke="var(--c-beam, #b45309)" strokeWidth="2" />
            <line x1="164" y1="98" x2="164" y2="110" stroke="var(--c-beam, #b45309)" strokeWidth="2" />
            <text x="160" y="82" textAnchor="middle" fill="var(--c-beam, #b45309)" fontSize="10.5" fontFamily="monospace">
              顶部屏蔽开缝 + 调谐电容
            </text>

            {/* Magnetic flux arrows piercing loop */}
            <g stroke="var(--c-phase, #0f766e)" strokeWidth="1.8" fill="none">
              <circle cx="160" cy="222" r="34" strokeDasharray="4 4" opacity="0.65" />
              <circle cx="160" cy="222" r="14" fill="var(--c-phase, #0f766e)" fillOpacity="0.16" />
              <circle cx="160" cy="222" r="3.5" fill="var(--c-phase, #0f766e)" />
            </g>
            <text x="160" y="274" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="11.5" fontWeight="600">
              交变磁通 Φ = ∮ B·dS
            </text>

            {/* Base amplifier / matching box */}
            <rect x="122" y="334" width="76" height="44" rx="5" fill="url(#dh-al)" stroke="var(--c-ink, #1c1917)" strokeOpacity="0.35" />
            <circle cx="160" cy="356" r="8" fill="#d97706" />
            <circle cx="160" cy="356" r="3" fill="#fffbeb" />
            <text x="160" y="396" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="10.5" fontFamily="monospace">
              平衡前置低噪放 / 匹配盒
            </text>
            <text x="160" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
              均匀环流等价磁偶极矩 · 屏蔽近区电场噪声
            </text>
          </g>
        </svg>
      );

    case 'dipole-scene':
      return (
        <svg {...commonProps}>
          <defs>
            <linearGradient id="ds-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e3a5f" stopOpacity="0.14" />
              <stop offset="100%" stopColor="var(--c-sunk, #f4f1ea)" />
            </linearGradient>
          </defs>
          <rect width="640" height="480" fill="url(#ds-sky)" />
          {/* Split two real-world scenarios */}
          <line x1="330" y1="28" x2="330" y2="452" stroke="var(--c-rule, rgba(0,0,0,0.12))" strokeDasharray="4 4" />

          {/* Left Scene: HF Radio Direction Finding (RDF) Null Positioning */}
          <text x="165" y="42" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            场景一：无线电测向（零深精准寻向）
          </text>
          {/* Horizon */}
          <path d="M 20 356 Q 100 326 175 344 T 315 350 L 315 410 L 20 410 Z" fill="var(--c-panel, #e7e2d7)" />
          {/* Distant Transmitter Tower */}
          <g transform="translate(68, 250)">
            <path d="M 0 92 L 14 0 L 28 92 M 5 64 L 23 64 M 9 34 L 19 34" fill="none" stroke="var(--c-ink2, #57534e)" strokeWidth="1.8" />
            <circle cx="14" cy="-2" r="4" fill="var(--c-beam, #c2410c)" />
            <path d="M 28 4 A 24 24 0 0 1 28 32" fill="none" stroke="var(--c-beam, #c2410c)" strokeWidth="1.6" />
            <path d="M 38 -4 A 38 38 0 0 1 38 40" fill="none" stroke="var(--c-beam, #c2410c)" strokeWidth="1.4" opacity="0.7" />
            <text x="14" y="112" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="10.5">未知发射源</text>
          </g>
          {/* RDF Station with Figure-8 Null Pattern */}
          <g transform="translate(226, 240)">
            {/* Figure-8 horizontal pattern */}
            <ellipse cx="0" cy="-42" rx="22" ry="42" fill="var(--c-phase, #0f766e)" fillOpacity="0.16" stroke="var(--c-phase, #0f766e)" strokeWidth="1.8" />
            <ellipse cx="0" cy="42" rx="22" ry="42" fill="var(--c-phase, #0f766e)" fillOpacity="0.16" stroke="var(--c-phase, #0f766e)" strokeWidth="1.8" />
            {/* Null axis pointing to transmitter */}
            <line x1="-112" y1="0" x2="62" y2="0" stroke="var(--c-beam, #c2410c)" strokeWidth="1.8" strokeDasharray="5 3" />
            {/* Loop Icon */}
            <circle cx="0" cy="0" r="14" fill="var(--c-paper, #fff)" stroke="#b86631" strokeWidth="3.5" />
            <text x="-58" y="-8" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="10.5" fontWeight="700">锐利零深 (Null)</text>
            <text x="0" y="106" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="10.5">旋转磁环测向站</text>
          </g>
          <text x="165" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            利用环轴向 0 响应比主瓣峰值精度高 10 倍以上
          </text>

          {/* Right Scene: 13.56 MHz Smartphone NFC Near-Field Magnetic Coupling */}
          <text x="485" y="42" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            场景二：13.56 MHz NFC 近场磁耦合
          </text>
          {/* Reader Terminal */}
          <g transform="translate(415, 290)">
            <rect x="0" y="0" width="140" height="72" rx="10" fill="var(--c-panel, #e7e2d7)" stroke="var(--c-ink2, #57534e)" strokeWidth="1.6" />
            <rect x="24" y="14" width="92" height="44" rx="6" fill="none" stroke="#b86631" strokeWidth="2.4" />
            <rect x="31" y="20" width="78" height="32" rx="4" fill="none" stroke="#b86631" strokeWidth="1.8" />
            <text x="70" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="11" fontFamily="monospace">读卡器平面环</text>
          </g>
          {/* Smartphone with PCB loop coil */}
          <g transform="translate(432, 114)">
            <rect x="0" y="0" width="106" height="82" rx="12" fill="var(--c-paper, #fff)" stroke="var(--c-ink, #1c1917)" strokeWidth="1.8" />
            <rect x="16" y="14" width="74" height="54" rx="5" fill="none" stroke="var(--c-phase, #0f766e)" strokeWidth="2.2" />
            <rect x="23" y="21" width="60" height="40" rx="3" fill="none" stroke="var(--c-phase, #0f766e)" strokeWidth="1.6" />
            <text x="53" y="45" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="10.5" fontWeight="700">手机 NFC 线圈</text>
          </g>
          {/* Coupled Magnetic Flux Lines */}
          <g fill="none" stroke="var(--c-beam, #c2410c)" strokeWidth="1.8">
            <path d="M 485 186 C 485 220, 485 266, 485 306" />
            <path d="M 455 190 C 430 232, 430 264, 455 304" strokeDasharray="4 3" />
            <path d="M 515 190 C 540 232, 540 264, 515 304" strokeDasharray="4 3" />
          </g>
          <text x="556" y="248" fill="var(--c-beam, #c2410c)" fontSize="11" fontWeight="600">准静态磁场 H</text>
          <text x="556" y="264" fill="var(--c-ink2, #57534e)" fontSize="10">r ≪ λ / 2π</text>
          <text x="485" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            互感耦合能量局限于数厘米 · 天然防窃听
          </text>
        </svg>
      );

    case 'yagi-scene':
      return (
        <svg {...commonProps}>
          <defs>
            <linearGradient id="ys-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f4c81" stopOpacity="0.16" />
              <stop offset="100%" stopColor="var(--c-sunk, #f4f1ea)" />
            </linearGradient>
            <linearGradient id="ys-beam" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--c-beam, #c2410c)" stopOpacity="0.45" />
              <stop offset="100%" stopColor="var(--c-beam, #c2410c)" stopOpacity="0.03" />
            </linearGradient>
          </defs>
          <rect width="640" height="480" fill="url(#ys-sky)" />
          {/* Mountain terrain */}
          <path d="M 0 380 L 95 290 L 185 352 L 320 390 L 470 320 L 580 268 L 640 315 L 640 480 L 0 480 Z" fill="var(--c-panel, #e6e0d4)" />
          <path d="M 0 415 L 150 365 L 340 412 L 520 362 L 640 398 L 640 480 L 0 480 Z" fill="var(--c-sunk, #dcd5c7)" opacity="0.7" />

          <text x="320" y="38" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13.5" fontWeight="700">
            典型应用：跨山 VHF/UHF 点对点中继链路与屋顶电视定向接收
          </text>

          {/* Left Hilltop Relay Mast with Yagi */}
          <g transform="translate(88, 178)">
            <line x1="12" y1="0" x2="12" y2="122" stroke="var(--c-ink2, #57534e)" strokeWidth="3.5" />
            <line x1="0" y1="122" x2="24" y2="122" stroke="var(--c-ink2, #57534e)" strokeWidth="2.5" />
            {/* Yagi boom pointing right */}
            <g transform="translate(12, 20)">
              <line x1="-18" y1="0" x2="54" y2="0" stroke="var(--c-ink, #1c1917)" strokeWidth="2.8" />
              <line x1="-12" y1="-22" x2="-12" y2="22" stroke="var(--c-ink, #1c1917)" strokeWidth="2.5" />
              <line x1="2" y1="-19" x2="2" y2="19" stroke="#b86631" strokeWidth="3.2" />
              <line x1="18" y1="-16" x2="18" y2="16" stroke="var(--c-ink, #1c1917)" strokeWidth="2.2" />
              <line x1="34" y1="-15" x2="34" y2="15" stroke="var(--c-ink, #1c1917)" strokeWidth="2.2" />
              <line x1="50" y1="-14" x2="50" y2="14" stroke="var(--c-ink, #1c1917)" strokeWidth="2.2" />
            </g>
            <text x="12" y="142" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="11" fontWeight="600">山顶中继站</text>
          </g>

          {/* End-fire Directional Beam Cone & Back Lobe Suppression */}
          <path d="M 156 198 C 260 156, 390 154, 520 176 L 520 220 C 390 242, 260 240, 156 198 Z" fill="url(#ys-beam)" />
          <path d="M 156 198 C 270 170, 390 170, 514 198" fill="none" stroke="var(--c-beam, #c2410c)" strokeWidth="2" strokeDasharray="7 4" />
          {/* Small suppressed back lobe */}
          <ellipse cx="76" cy="198" rx="14" ry="8" fill="var(--c-phase, #0f766e)" fillOpacity="0.2" stroke="var(--c-phase, #0f766e)" strokeWidth="1.2" />
          <text x="330" y="152" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="11.5" fontWeight="700">
            端射高增益主瓣（10 – 16 dBi · 强前后比抑多径）
          </text>
          <text x="56" y="176" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="10">背瓣抑制</text>

          {/* Right Rooftop / Remote Station Receiving Yagi */}
          <g transform="translate(526, 178)">
            <rect x="6" y="88" width="54" height="44" rx="2" fill="var(--c-paper, #fff)" stroke="var(--c-ink2, #57534e)" strokeWidth="1.5" />
            <polygon points="0,90 33,68 66,90" fill="var(--c-ink2, #57534e)" opacity="0.7" />
            <line x1="33" y1="10" x2="33" y2="70" stroke="var(--c-ink2, #57534e)" strokeWidth="3" />
            <g transform="translate(33, 20) scale(-1, 1)">
              <line x1="-16" y1="0" x2="46" y2="0" stroke="var(--c-ink, #1c1917)" strokeWidth="2.6" />
              <line x1="-10" y1="-20" x2="-10" y2="20" stroke="var(--c-ink, #1c1917)" strokeWidth="2.4" />
              <line x1="4" y1="-17" x2="4" y2="17" stroke="#b86631" strokeWidth="3" />
              <line x1="20" y1="-14" x2="20" y2="14" stroke="var(--c-ink, #1c1917)" strokeWidth="2" />
              <line x1="36" y1="-13" x2="36" y2="13" stroke="var(--c-ink, #1c1917)" strokeWidth="2" />
            </g>
            <text x="33" y="152" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="11" fontWeight="600">远端接收站</text>
          </g>

          {/* Bottom legend strip */}
          <text x="320" y="446" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            单端馈电 + 寄生引向器相干叠加 → 无需供电或复杂功分器即可实现数十公里视距链路
          </text>
        </svg>
      );

    case 'helical-hardware':
      return (
        <svg {...commonProps}>
          <rect width="640" height="480" fill="var(--c-sunk, #f4f1ea)" />
          <text x="320" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13.5" fontWeight="700">
            轴向模右旋圆极化（RHCP）铜管螺旋天线结构剖面
          </text>

          {/* Ground Reflector Disc (Perspective Ellipse) */}
          <g transform="translate(128, 250)">
            <ellipse cx="0" cy="0" rx="26" ry="104" fill="#94a3b8" stroke="var(--c-ink, #1c1917)" strokeWidth="1.8" />
            <ellipse cx="6" cy="0" rx="22" ry="96" fill="#cbd5e1" stroke="#64748b" strokeWidth="1" />
            {/* Coax feed at rear */}
            <rect x="-46" y="-8" width="22" height="16" rx="2" fill="#d97706" />
            <text x="-38" y="28" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="10" fontFamily="monospace">SMA / N</text>
            <text x="0" y="128" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="10.5">金属反射底板 (D ≈ 0.8λ)</text>
          </g>

          {/* Central Dielectric Boom */}
          <rect x="134" y="242" width="380" height="16" rx="4" fill="var(--c-paper, #fff)" stroke="var(--c-rule2, #a8a29e)" strokeWidth="1.2" />

          {/* Helical Copper Winding (6 turns) */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const x = 158 + i * 56;
            return (
              <g key={i}>
                {/* Back half of turn */}
                <path
                  d={`M ${x} 174 C ${x + 18} 174, ${x + 28} 214, ${x + 28} 250 C ${x + 28} 286, ${x + 38} 326, ${x + 56} 326`}
                  fill="none"
                  stroke="#9a4f23"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  opacity="0.55"
                />
                {/* Front half of turn */}
                <path
                  d={`M ${x - 28} 326 C ${x - 10} 326, ${x} 286, ${x} 250 C ${x} 214, ${x + 10} 174, ${x + 28} 174`}
                  fill="none"
                  stroke="#d97736"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Dimension callouts: S (pitch) and C (circumference) */}
          <g stroke="var(--c-phase, #0f766e)" strokeWidth="1.5">
            <line x1="214" y1="142" x2="270" y2="142" />
            <line x1="214" y1="136" x2="214" y2="152" />
            <line x1="270" y1="136" x2="270" y2="152" />
          </g>
          <text x="242" y="132" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="11" fontFamily="monospace" fontWeight="700">
            螺距 S ≈ 0.25λ
          </text>

          <g stroke="var(--c-beam, #c2410c)" strokeWidth="1.5">
            <line x1="536" y1="174" x2="536" y2="326" />
            <line x1="528" y1="174" x2="544" y2="174" />
            <line x1="528" y1="326" x2="544" y2="326" />
          </g>
          <text x="550" y="246" fill="var(--c-beam, #c2410c)" fontSize="11" fontFamily="monospace" fontWeight="700">D ≈ λ/π</text>
          <text x="550" y="264" fill="var(--c-ink2, #57534e)" fontSize="10.5">周长 C ≈ 1.0λ</text>

          {/* Circular Polarization Rotation Arrow */}
          <path d="M 556 122 A 24 24 0 1 1 536 146" fill="none" stroke="var(--c-beam, #c2410c)" strokeWidth="2.2" />
          <polygon points="530,148 544,151 538,137" fill="var(--c-beam, #c2410c)" />
          <text x="556" y="102" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="11" fontWeight="700">RHCP 端射</text>

          <text x="320" y="440" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            沿螺旋绕线行波传播 · 满足汉森-伍德亚德相速自平衡条件（带宽 ≈ 1.7:1）
          </text>
        </svg>
      );

    case 'helical-scene':
      return (
        <svg {...commonProps}>
          <defs>
            <linearGradient id="hs-space" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0b1f3a" stopOpacity="0.22" />
              <stop offset="65%" stopColor="var(--c-sunk, #f4f1ea)" />
              <stop offset="100%" stopColor="var(--c-panel, #e7e2d7)" />
            </linearGradient>
          </defs>
          <rect width="640" height="480" fill="url(#hs-space)" />
          <text x="320" y="38" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13.5" fontWeight="700">
            典型应用：低轨卫星圆极化测控（螺旋）与地面车载全向通信（单极子）
          </text>

          {/* LEO Satellite upper right */}
          <g transform="translate(462, 102) rotate(-18)">
            <rect x="-18" y="-14" width="36" height="28" rx="3" fill="#475569" stroke="var(--c-ink, #1c1917)" strokeWidth="1.4" />
            <rect x="-78" y="-10" width="56" height="20" fill="#2563eb" fillOpacity="0.72" stroke="#1e3a8a" strokeWidth="1.2" />
            <rect x="22" y="-10" width="56" height="20" fill="#2563eb" fillOpacity="0.72" stroke="#1e3a8a" strokeWidth="1.2" />
            <text x="0" y="-22" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="10.5" fontWeight="600">LEO 遥感/测控卫星</text>
          </g>

          {/* Ionosphere Faraday Rotation Band */}
          <path d="M 32 195 Q 320 165 608 195" fill="none" stroke="var(--c-phase, #0f766e)" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.6" />
          <text x="320" y="176" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="10.5">电离层（圆极化免疫法拉第极化旋转）</text>

          {/* Circularly Polarized Corkscrew Wave */}
          <path
            d="M 155 316 C 185 280, 215 292, 232 262 C 250 232, 276 248, 298 220 C 320 192, 348 206, 370 180 C 392 154, 418 164, 444 134"
            fill="none"
            stroke="var(--c-beam, #c2410c)"
            strokeWidth="2.4"
          />

          {/* Ground Helical Tracking Array (Left) */}
          <g transform="translate(115, 340)">
            <rect x="-24" y="16" width="48" height="36" rx="4" fill="var(--c-paper, #fff)" stroke="var(--c-ink2, #57534e)" strokeWidth="1.5" />
            <line x1="0" y1="16" x2="0" y2="-10" stroke="var(--c-ink2, #57534e)" strokeWidth="4" />
            <g transform="translate(0, -14) rotate(-36)">
              <line x1="0" y1="-16" x2="0" y2="16" stroke="var(--c-ink, #1c1917)" strokeWidth="3" />
              <path d="M 4 -10 L 14 10 L 24 -10 L 34 10 L 44 -10 L 54 10" fill="none" stroke="#c2632b" strokeWidth="2.8" />
            </g>
            <text x="0" y="72" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="11" fontWeight="600">地面螺旋追踪阵</text>
          </g>

          {/* Vehicle Monopole Omnidirectional Coverage (Right) */}
          <g transform="translate(450, 342)">
            {/* Toroidal horizontal pattern */}
            <ellipse cx="0" cy="-22" rx="110" ry="26" fill="var(--c-phase, #0f766e)" fillOpacity="0.14" stroke="var(--c-phase, #0f766e)" strokeWidth="1.6" strokeDasharray="5 3" />
            {/* Car silhouette */}
            <path d="M -48 28 L -42 8 L -20 -6 L 22 -6 L 42 8 L 52 28 Z" fill="var(--c-paper, #fff)" stroke="var(--c-ink, #1c1917)" strokeWidth="1.8" />
            <circle cx="-26" cy="28" r="10" fill="#475569" />
            <circle cx="28" cy="28" r="10" fill="#475569" />
            {/* λ/4 whip monopole on metal roof */}
            <line x1="0" y1="-6" x2="0" y2="-56" stroke="var(--c-beam, #c2410c)" strokeWidth="3" />
            <circle cx="0" cy="-58" r="3" fill="var(--c-beam, #c2410c)" />
            <text x="0" y="64" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="11" fontWeight="600">车载 λ/4 单极子（车身即镜像地）</text>
          </g>

          <text x="320" y="446" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            星地通信看重圆极化抗滚转，地面移动通信依托单极子 360° 水平全向覆盖
          </text>
        </svg>
      );

    case 'aesa-scene':
      return (
        <svg {...commonProps}>
          <defs>
            <linearGradient id="as-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f2942" stopOpacity="0.18" />
              <stop offset="100%" stopColor="var(--c-sunk, #f4f1ea)" />
            </linearGradient>
          </defs>
          <rect width="640" height="480" fill="url(#as-bg)" />
          <text x="320" y="36" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13.5" fontWeight="700">
            典型应用：无机械转动微秒级电子扫描 · 多目标并发跟踪与低轨星链通信
          </text>

          {/* Ground / Naval Platform with Flat Tilted AESA Panel */}
          <g transform="translate(320, 368)">
            <rect x="-110" y="18" width="220" height="24" rx="4" fill="var(--c-panel, #e2ddd2)" stroke="var(--c-ink2, #57534e)" strokeWidth="1.4" />
            <polygon points="-58,18 -46,-8 46,-8 58,18" fill="#334155" stroke="var(--c-ink, #1c1917)" strokeWidth="1.6" />
            {/* Gold T/R element dots */}
            {[-32, -16, 0, 16, 32].map((dx) => (
              <circle key={dx} cx={dx} cy="4" r="3" fill="#f59e0b" />
            ))}
            <text x="0" y="60" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="11" fontWeight="700">
              静止平板有源相控阵（Δφ 实时电控移相）
            </text>
          </g>

          {/* Beam 1: Left Tracking Aircraft */}
          <path d="M 304 358 L 96 146 L 146 116 Z" fill="var(--c-beam, #c2410c)" fillOpacity="0.18" stroke="var(--c-beam, #c2410c)" strokeWidth="1.4" />
          <g transform="translate(116, 128) rotate(22)">
            <path d="M -22 0 L 24 0 M 0 -18 L -8 0 L 0 18 M -18 -7 L -22 0 L -18 7" fill="none" stroke="var(--c-ink, #1c1917)" strokeWidth="2.4" />
          </g>
          <text x="116" y="96" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="11" fontWeight="700">波束 1：高速目标跟踪</text>

          {/* Beam 2: Center High-Speed LEO Satellite Downlink */}
          <path d="M 320 358 L 292 106 L 348 106 Z" fill="var(--c-phase, #0f766e)" fillOpacity="0.18" stroke="var(--c-phase, #0f766e)" strokeWidth="1.4" />
          <g transform="translate(320, 96)">
            <rect x="-12" y="-8" width="24" height="16" rx="2" fill="#475569" />
            <rect x="-46" y="-5" width="30" height="10" fill="#2563eb" fillOpacity="0.75" />
            <rect x="16" y="-5" width="30" height="10" fill="#2563eb" fillOpacity="0.75" />
          </g>
          <text x="320" y="72" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="11" fontWeight="700">波束 2：星链宽带回传</text>

          {/* Beam 3: Right Adaptive Null toward Jammer */}
          <path d="M 336 358 L 480 120 L 534 152 Z" fill="#6366f1" fillOpacity="0.16" stroke="#6366f1" strokeWidth="1.4" />
          <text x="512" y="106" textAnchor="middle" fill="#6366f1" fontSize="11" fontWeight="700">波束 3：广域搜索</text>

          {/* Jammer with Adaptive Null */}
          <g transform="translate(556, 256)">
            <circle cx="0" cy="0" r="14" fill="var(--c-paper, #fff)" stroke="#dc2626" strokeWidth="1.8" strokeDasharray="3 2" />
            <line x1="-8" y1="-8" x2="8" y2="8" stroke="#dc2626" strokeWidth="2" />
            <line x1="8" y1="-8" x2="-8" y2="8" stroke="#dc2626" strokeWidth="2" />
            <line x1="-18" y1="6" x2="-198" y2="96" stroke="#dc2626" strokeWidth="1.3" strokeDasharray="4 4" />
            <text x="0" y="32" textAnchor="middle" fill="#dc2626" fontSize="10.5" fontWeight="700">干扰源 → 置零陷</text>
          </g>

          {/* Scan sector arc ±60° */}
          <path d="M 164 290 A 174 174 0 0 1 476 290" fill="none" stroke="var(--c-ink2, #57534e)" strokeWidth="1.2" strokeDasharray="3 5" />
          <text x="208" y="330" fill="var(--c-ink2, #57534e)" fontSize="10.5" fontFamily="monospace">±60° 无栅瓣扫描视场</text>
        </svg>
      );

    case 'horn-scene':
      return (
        <svg {...commonProps}>
          <rect width="640" height="480" fill="var(--c-sunk, #f4f1ea)" />
          <line x1="330" y1="26" x2="330" y2="452" stroke="var(--c-rule, rgba(0,0,0,0.12))" strokeDasharray="4 4" />

          {/* Left: Anechoic Chamber Absolute Gain Comparison */}
          <text x="165" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            场景一：微波暗室标准增益比对基准
          </text>
          <rect x="24" y="64" width="286" height="334" rx="8" fill="#1e293b" fillOpacity="0.08" stroke="var(--c-rule2, #a8a29e)" strokeWidth="1.2" />
          {/* Absorber sawtooth top & bottom */}
          <path d="M 32 72 l 12 16 l 12 -16 l 12 16 l 12 -16 l 12 16 l 12 -16 l 12 16 l 12 -16 l 12 16 l 12 -16 l 12 16 l 12 -16 l 12 16 l 12 -16 l 12 16 l 12 -16 l 12 16 l 12 -16 l 12 16 l 12 -16 l 12 16 l 12 -16" fill="none" stroke="#334155" strokeWidth="1.4" opacity="0.65" />
          {/* Standard Gain Horn (TX) */}
          <g transform="translate(56, 232)">
            <rect x="0" y="-12" width="18" height="24" fill="#b45309" />
            <polygon points="18,-12 64,-34 64,34 18,12" fill="#d97706" stroke="#78350f" strokeWidth="1.4" />
            <text x="36" y="54" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="10.5" fontWeight="700">标准增益喇叭</text>
            <text x="36" y="68" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="9.5" fontFamily="monospace">G_std ±0.2 dB</text>
          </g>
          {/* Plane wave front */}
          <g stroke="var(--c-beam, #c2410c)" strokeWidth="1.8" fill="none">
            <path d="M 142 192 Q 152 232 142 272" />
            <path d="M 164 188 Q 174 232 164 276" />
            <path d="M 186 186 Q 194 232 186 278" />
            <line x1="126" y1="232" x2="220" y2="232" strokeDasharray="5 3" />
          </g>
          {/* AUT on rotary pedestal */}
          <g transform="translate(248, 232)">
            <rect x="-14" y="-26" width="28" height="52" rx="4" fill="var(--c-paper, #fff)" stroke="var(--c-phase, #0f766e)" strokeWidth="2" />
            <line x1="0" y1="26" x2="0" y2="96" stroke="var(--c-ink2, #57534e)" strokeWidth="4" />
            <rect x="-24" y="96" width="48" height="12" rx="2" fill="#64748b" />
            <text x="0" y="-36" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="10.5" fontWeight="700">待测天线 (AUT)</text>
          </g>
          <text x="165" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            替代法 / 三天线法绝对增益标定的法定“砝码”
          </text>

          {/* Right: Primary Feed Illuminating Reflector Dish */}
          <text x="485" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            场景二：大口径反射面初级馈源
          </text>
          {/* Parabolic dish curve */}
          <path d="M 556 108 Q 478 232 556 356" fill="none" stroke="var(--c-ink, #1c1917)" strokeWidth="4.5" strokeLinecap="round" />
          {/* Horn Feed at focus */}
          <g transform="translate(414, 232)">
            <polygon points="0,-16 28,-8 28,8 0,16" fill="#d97706" stroke="#78350f" strokeWidth="1.4" />
            <text x="10" y="36" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="10.5" fontWeight="700">波纹/角锥馈源</text>
          </g>
          {/* Illumination taper rays */}
          <g stroke="var(--c-beam, #c2410c)" strokeWidth="1.6" strokeDasharray="5 3">
            <line x1="442" y1="232" x2="544" y2="128" />
            <line x1="442" y1="232" x2="517" y2="232" />
            <line x1="442" y1="232" x2="544" y2="336" />
          </g>
          {/* Reflected collimated beam */}
          <g stroke="var(--c-phase, #0f766e)" strokeWidth="2">
            <line x1="544" y1="128" x2="364" y2="128" />
            <line x1="544" y1="336" x2="364" y2="336" />
          </g>
          <text x="454" y="114" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="10.5" fontWeight="700">边缘 −10 dB 照射锥削</text>
          <text x="485" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            精准控制张角与相位中心 · 平衡口径效率与溢出损耗
          </text>
        </svg>
      );

    case 'dish-optics':
      return (
        <svg {...commonProps}>
          <rect width="640" height="480" fill="var(--c-sunk, #f4f1ea)" />
          <text x="320" y="36" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13.5" fontWeight="700">
            卡塞格伦双反射面几何光学等光程剖视（主抛物面 + 副双曲面）
          </text>

          {/* Optical Axis */}
          <line x1="56" y1="246" x2="594" y2="246" stroke="var(--c-rule2, #a8a29e)" strokeWidth="1.2" strokeDasharray="6 4" />

          {/* Main Parabolic Dish */}
          <path d="M 244 82 Q 112 246 244 410" fill="none" stroke="var(--c-ink, #1c1917)" strokeWidth="5.5" strokeLinecap="round" />
          <text x="150" y="102" fill="var(--c-ink, #1c1917)" fontSize="11.5" fontWeight="700">主抛物面</text>

          {/* Vertex Corrugated Feed Horn */}
          <g transform="translate(154, 246)">
            <rect x="-26" y="-14" width="26" height="28" fill="#475569" />
            <polygon points="0,-14 38,-22 38,22 0,14" fill="#d97706" stroke="#78350f" strokeWidth="1.4" />
            <text x="-34" y="42" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="10.5" fontWeight="700">波纹馈源</text>
            <text x="-34" y="56" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="9.5">+ 制冷 LNA</text>
          </g>

          {/* Hyperbolic Sub-Reflector near Focus */}
          <path d="M 378 192 Q 354 246 378 300" fill="none" stroke="var(--c-beam, #c2410c)" strokeWidth="4.5" strokeLinecap="round" />
          <text x="414" y="188" fill="var(--c-beam, #c2410c)" fontSize="11" fontWeight="700">双曲面副反射器</text>

          {/* Virtual Focus F1 & Real Focus F2 */}
          <circle cx="192" cy="246" r="4" fill="var(--c-beam, #c2410c)" />
          <text x="242" y="218" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="10" fontFamily="monospace" fontWeight="600">F₂ (馈源相心)</text>
          <circle cx="404" cy="246" r="4" fill="var(--c-phase, #0f766e)" />
          <text x="414" y="262" fill="var(--c-phase, #0f766e)" fontSize="10" fontFamily="monospace">F₁ (抛物面实焦点)</text>

          {/* Ray Path 1 (Upper) & Ray Path 2 (Lower) */}
          <g fill="none" stroke="var(--c-beam, #c2410c)" strokeWidth="2">
            <polyline points="192,246 369,206 218,116 566,116" />
            <polyline points="192,246 369,286 218,376 566,376" />
          </g>
          {/* Secondary inner ray */}
          <g fill="none" stroke="var(--c-phase, #0f766e)" strokeWidth="1.7" strokeDasharray="5 3">
            <polyline points="192,246 364,228 190,174 566,174" />
            <polyline points="192,246 364,264 190,318 566,318" />
          </g>

          {/* Equal Phase Aperture Plane */}
          <line x1="518" y1="88" x2="518" y2="404" stroke="var(--c-phase, #0f766e)" strokeWidth="2.4" strokeDasharray="8 4" />
          <text x="530" y="102" fill="var(--c-phase, #0f766e)" fontSize="11" fontWeight="700">等相口径面</text>
          <text x="530" y="148" fill="var(--c-ink2, #57534e)" fontSize="10.5">出射平面波 →</text>
          <text x="530" y="366" fill="var(--c-ink2, #57534e)" fontSize="10.5">冷天空溢出 (~3 K)</text>

          <text x="320" y="446" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            折叠等效焦距更长（降低交叉极化）· 后端重型 LNA 紧邻主面背舱缩短馈线损耗
          </text>
        </svg>
      );

    case 'patch-scene':
      return (
        <svg {...commonProps}>
          <rect width="640" height="480" fill="var(--c-sunk, #f4f1ea)" />
          <line x1="320" y1="28" x2="320" y2="452" stroke="var(--c-rule, rgba(0,0,0,0.12))" strokeDasharray="4 4" />

          {/* Left: Automotive 77 GHz Millimeter-Wave Patch Radar */}
          <text x="160" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            场景一：车载 77 GHz 毫米波防撞雷达
          </text>
          {/* Road lanes */}
          <rect x="34" y="72" width="252" height="332" rx="8" fill="#334155" fillOpacity="0.09" />
          <line x1="160" y1="78" x2="160" y2="396" stroke="var(--c-ink2, #57534e)" strokeWidth="1.4" strokeDasharray="10 8" opacity="0.45" />
          {/* Radar Beams (Long-range narrow + Mid-range wide) */}
          <path d="M 160 286 L 122 106 L 198 106 Z" fill="var(--c-beam, #c2410c)" fillOpacity="0.22" stroke="var(--c-beam, #c2410c)" strokeWidth="1.5" />
          <path d="M 160 286 L 68 176 L 252 176 Z" fill="var(--c-phase, #0f766e)" fillOpacity="0.12" stroke="var(--c-phase, #0f766e)" strokeWidth="1.2" strokeDasharray="4 3" />
          {/* Target Car Ahead */}
          <rect x="138" y="106" width="44" height="68" rx="10" fill="var(--c-paper, #fff)" stroke="var(--c-ink, #1c1917)" strokeWidth="1.8" />
          <text x="160" y="144" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="10">前车目标</text>
          {/* Ego Car with Front Bumper Patch PCB */}
          <rect x="132" y="294" width="56" height="86" rx="12" fill="var(--c-paper, #fff)" stroke="var(--c-ink, #1c1917)" strokeWidth="2" />
          <rect x="142" y="286" width="36" height="9" rx="2" fill="#d97706" />
          <text x="160" y="344" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="10.5" fontWeight="700">保险杠内侧</text>
          <text x="160" y="360" textAnchor="middle" fill="#b45309" fontSize="9.5" fontFamily="monospace">微带阵列 PCB</text>
          <text x="160" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            毫米级厚度的微带梳状阵隐形集成于保险杠后
          </text>

          {/* Right: Conformal Patch Array on UAV Wing / GNSS Roof */}
          <text x="480" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            场景二：无人机共形蒙皮与北斗导航
          </text>
          {/* UAV top-down silhouette */}
          <g transform="translate(480, 232)">
            {/* Wings */}
            <polygon points="-132,12 -18,-32 18,-32 132,12 126,34 18,12 -18,12 -126,34" fill="var(--c-paper, #fff)" stroke="var(--c-ink, #1c1917)" strokeWidth="2" />
            {/* Fuselage */}
            <path d="M 0 -106 C 18 -84, 20 30, 12 96 L -12 96 C -20 30, -18 -84, 0 -106 Z" fill="var(--c-panel, #e7e2d7)" stroke="var(--c-ink, #1c1917)" strokeWidth="1.8" />
            {/* Tail V */}
            <polygon points="-44,106 -8,78 8,78 44,106 36,116 0,94 -36,116" fill="var(--c-paper, #fff)" stroke="var(--c-ink, #1c1917)" strokeWidth="1.6" />
            {/* Conformal Copper Patch Elements Embedded Flush into Wing */}
            <g fill="#d97736" stroke="#78350f" strokeWidth="1">
              <rect x="-92" y="-2" width="18" height="14" rx="1" />
              <rect x="-66" y="-8" width="18" height="14" rx="1" />
              <rect x="48" y="-8" width="18" height="14" rx="1" />
              <rect x="74" y="-2" width="18" height="14" rx="1" />
              {/* Center Beidou/GPS Ceramic Cut-Corner Patch */}
              <polygon points="-10,-48 6,-48 10,-44 10,-28 -6,-28 -10,-32" fill="#f59e0b" />
            </g>
            {/* Labels */}
            <text x="0" y="-118" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="10.5" fontWeight="700">零风阻共形集成</text>
            <text x="-76" y="48" textAnchor="middle" fill="#b45309" fontSize="10" fontWeight="600">翼面共形数传贴片</text>
            <text x="76" y="-28" textAnchor="middle" fill="#b45309" fontSize="10" fontWeight="600">切角圆极化 GNSS</text>
          </g>
          <text x="480" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            紧贴曲面不破坏气动布局 · 适配航空航天与卫星载荷
          </text>
        </svg>
      );

    case 'pifa-hardware':
      return (
        <svg {...commonProps}>
          <rect width="640" height="480" fill="var(--c-sunk, #f4f1ea)" />
          <text x="320" y="38" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13.5" fontWeight="700">
            λ/4 平面倒 F 天线（PIFA）立体解剖与双频谐振槽结构
          </text>

          {/* Isometric Ground Plane (PCB Motherboard) */}
          <polygon points="86,332 300,248 566,312 352,402" fill="#1e3a5f" fillOpacity="0.2" stroke="var(--c-ink, #1c1917)" strokeWidth="2" />
          <text x="448" y="346" fill="var(--c-ink, #1c1917)" fontSize="11" fontWeight="700">手机主板参考地 (GND)</text>

          {/* Shorting Wall (connects left edge of radiating patch to GND) */}
          <polygon points="154,204 218,178 218,284 154,310" fill="#b45309" fillOpacity="0.85" stroke="#78350f" strokeWidth="1.6" />
          <text x="128" y="266" textAnchor="end" fill="#b45309" fontSize="11" fontWeight="700">短路壁 (Short)</text>

          {/* Coaxial Feed Pin */}
          <line x1="252" y1="210" x2="252" y2="294" stroke="var(--c-phase, #0f766e)" strokeWidth="4.5" />
          <circle cx="252" cy="294" r="6" fill="var(--c-paper, #fff)" stroke="var(--c-phase, #0f766e)" strokeWidth="2" />
          <text x="276" y="274" fill="var(--c-phase, #0f766e)" fontSize="11" fontWeight="700">50 Ω 馈电探针</text>

          {/* Top Radiating Copper Plate with L-Slot for Dual-Band */}
          <polygon points="154,204 338,130 474,166 290,240" fill="#e59a5c" stroke="#7c2d12" strokeWidth="2" />
          {/* L-shaped tuning slot */}
          <path d="M 244 198 L 352 154 L 398 166" fill="none" stroke="var(--c-sunk, #f4f1ea)" strokeWidth="9" strokeLinecap="butt" />
          <path d="M 244 198 L 352 154 L 398 166" fill="none" stroke="#7c2d12" strokeWidth="1.2" />

          {/* Current paths */}
          <path d="M 244 212 C 304 192, 378 176, 434 176" fill="none" stroke="var(--c-beam, #c2410c)" strokeWidth="2.2" strokeDasharray="5 3" />
          <text x="454" y="138" fill="var(--c-beam, #c2410c)" fontSize="11" fontWeight="700">主枝节 L₁ ≈ λ₁/4 (低频)</text>
          <text x="288" y="122" fill="var(--c-phase, #0f766e)" fontSize="11" fontWeight="700">开槽副枝节 L₂ ≈ λ₂/4 (高频)</text>

          {/* Distance d callout */}
          <line x1="218" y1="246" x2="252" y2="246" stroke="var(--c-ink, #1c1917)" strokeWidth="1.4" />
          <text x="235" y="238" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="10" fontFamily="monospace">d</text>

          <text x="320" y="446" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            短路壁令有效谐振长度减半至 λ/4 · 调节间距 d 即完成 50 Ω 阻抗匹配
          </text>
        </svg>
      );

    case 'pifa-scene':
      return (
        <svg {...commonProps}>
          <rect width="640" height="480" fill="var(--c-sunk, #f4f1ea)" />
          <line x1="330" y1="28" x2="330" y2="452" stroke="var(--c-rule, rgba(0,0,0,0.12))" strokeDasharray="4 4" />

          {/* Left: 5G Smartphone Metallic Frame Multi-Antenna MIMO Layout */}
          <text x="165" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            场景一：5G 全面屏手机多频边框 MIMO 布局
          </text>
          <g transform="translate(88, 72)">
            {/* Phone chassis */}
            <rect x="0" y="0" width="154" height="314" rx="22" fill="var(--c-paper, #fff)" stroke="#475569" strokeWidth="5" />
            {/* Screen / Motherboard GND */}
            <rect x="14" y="24" width="126" height="266" rx="8" fill="#334155" fillOpacity="0.14" stroke="var(--c-rule2, #a8a29e)" />
            <text x="77" y="160" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11" fontWeight="600">主板地平面 &amp; 电池</text>
            {/* Breakpoint slots in metal rim */}
            <rect x="-3" y="42" width="6" height="8" fill="var(--c-sunk, #f4f1ea)" />
            <rect x="151" y="42" width="6" height="8" fill="var(--c-sunk, #f4f1ea)" />
            <rect x="-3" y="264" width="6" height="8" fill="var(--c-sunk, #f4f1ea)" />
            <rect x="151" y="264" width="6" height="8" fill="var(--c-sunk, #f4f1ea)" />
            {/* Colored Active Rim Antennas */}
            <path d="M 18 0 L 136 0" stroke="var(--c-beam, #c2410c)" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M 18 314 L 136 314" stroke="var(--c-beam, #c2410c)" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M 0 62 L 0 124" stroke="var(--c-phase, #0f766e)" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M 154 62 L 154 124" stroke="#6366f1" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M 154 190 L 154 248" stroke="#d97706" strokeWidth="5.5" strokeLinecap="round" />
            {/* Callout text */}
            <text x="77" y="-8" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="10" fontWeight="700">Sub-6G 分集 / GPS</text>
            <text x="77" y="332" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="10" fontWeight="700">主蜂窝 5G 低/中频</text>
            <text x="-8" y="96" textAnchor="end" fill="var(--c-phase, #0f766e)" fontSize="9.5" fontWeight="700">Wi-Fi 6E</text>
            <text x="164" y="96" fill="#6366f1" fontSize="9.5" fontWeight="700">MIMO 3</text>
            <text x="164" y="222" fill="#d97706" fontSize="9.5" fontWeight="700">mmWave AiP</text>
          </g>
          <text x="165" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            金属中框开槽复用 + 解耦枝节 · 实现 4×4 MIMO 空间分集
          </text>

          {/* Right: Low-SAR Radiation Shielding Away from Human Head */}
          <text x="485" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            场景二：背向金属地屏蔽降低脑部 SAR
          </text>
          <g transform="translate(465, 240)">
            {/* Head outline */}
            <circle cx="-48" cy="-10" r="46" fill="var(--c-panel, #e7e2d7)" stroke="var(--c-ink2, #57534e)" strokeWidth="1.8" />
            <text x="-48" y="-6" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11" fontWeight="600">人体头部</text>
            <text x="-48" y="12" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="10">低 SAR 区</text>
            {/* Phone cross-section beside ear */}
            <rect x="8" y="-44" width="12" height="72" rx="3" fill="#475569" />
            <rect x="20" y="-34" width="6" height="44" rx="1" fill="#d97706" />
            {/* Strong Outward Radiation Pattern */}
            <path d="M 26 -12 C 62 -76, 138 -56, 138 -12 C 138 32, 62 52, 26 -12 Z" fill="var(--c-beam, #c2410c)" fillOpacity="0.2" stroke="var(--c-beam, #c2410c)" strokeWidth="2" />
            <text x="86" y="-8" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="11" fontWeight="700">主辐射向外</text>
            <text x="14" y="48" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="10" fontWeight="600">主板屏蔽面</text>
          </g>
          <text x="485" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            贴片背靠主板参考地 · 将电磁能量导离人脑满足国标 SAR 限值
          </text>
        </svg>
      );

    case 'mimo-scene':
    default:
      return (
        <svg {...commonProps}>
          <defs>
            <linearGradient id="ms-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.16" />
              <stop offset="100%" stopColor="var(--c-sunk, #f4f1ea)" />
            </linearGradient>
          </defs>
          <rect width="640" height="480" fill="url(#ms-sky)" />
          <text x="320" y="36" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13.5" fontWeight="700">
            实际应用场景：城市 5G 宏基站 64T64R 三维多用户波束赋形（3D MU-MIMO）
          </text>

          {/* Ground baseline */}
          <rect x="0" y="388" width="640" height="92" fill="var(--c-panel, #e7e2d7)" />

          {/* 5G Macro Base Station Tower (Left) */}
          <g transform="translate(88, 128)">
            <path d="M -22 260 L -6 0 L 6 0 L 22 260 M -16 180 L 16 180 M -11 100 L 11 100" fill="none" stroke="var(--c-ink2, #57534e)" strokeWidth="2.4" />
            {/* 64T64R AAU Panel */}
            <rect x="8" y="-12" width="18" height="46" rx="3" fill="#0f766e" stroke="var(--c-ink, #1c1917)" strokeWidth="1.5" />
            <text x="6" y="-22" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="11" fontWeight="700">5G AAU (64T64R)</text>
          </g>

          {/* High-rise Urban Buildings (Right) */}
          <g fill="var(--c-paper, #fff)" stroke="var(--c-ink2, #57534e)" strokeWidth="1.5">
            <rect x="356" y="148" width="88" height="240" rx="2" />
            <rect x="468" y="96" width="108" height="292" rx="2" />
          </g>
          {/* Building window grids */}
          <g fill="var(--c-panel, #e7e2d7)">
            {[168, 204, 240, 276, 312].map((y) => (
              <React.Fragment key={y}>
                <rect x="372" y={y} width="22" height="16" />
                <rect x="406" y={y} width="22" height="16" />
              </React.Fragment>
            ))}
            {[116, 152, 188, 224, 260, 296, 332].map((y) => (
              <React.Fragment key={y}>
                <rect x="486" y={y} width="28" height="18" />
                <rect x="530" y={y} width="28" height="18" />
              </React.Fragment>
            ))}
          </g>

          {/* 3 Independent Spatial Beams (3D Elevation + Azimuth) */}
          {/* Beam 1: High-floor user */}
          <path d="M 116 140 L 468 112 L 468 144 Z" fill="var(--c-beam, #c2410c)" fillOpacity="0.22" stroke="var(--c-beam, #c2410c)" strokeWidth="1.5" />
          <circle cx="496" cy="126" r="6" fill="var(--c-beam, #c2410c)" />
          <text x="308" y="114" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="10.5" fontWeight="700">高楼层仰角波束 · 用户 A</text>

          {/* Beam 2: Mid-floor office */}
          <path d="M 116 144 L 356 218 L 356 254 Z" fill="var(--c-phase, #0f766e)" fillOpacity="0.22" stroke="var(--c-phase, #0f766e)" strokeWidth="1.5" />
          <circle cx="382" cy="244" r="6" fill="var(--c-phase, #0f766e)" />
          <text x="272" y="198" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="10.5" fontWeight="700">同频空分复用 · 用户 B</text>

          {/* Beam 3: Street Connected Vehicle */}
          <path d="M 116 150 L 236 376 L 288 376 Z" fill="#6366f1" fillOpacity="0.2" stroke="#6366f1" strokeWidth="1.5" />
          {/* Street vehicle */}
          <rect x="234" y="366" width="54" height="22" rx="6" fill="#4f46e5" />
          <text x="262" y="406" textAnchor="middle" fill="#4f46e5" fontSize="10.5" fontWeight="700">地面移动车联网 · 用户 C</text>

          <text x="320" y="446" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            ±45° 双极化阵列同步生成多条独立 3D 窄波束 · 频谱效率提升 5–10 倍
          </text>
        </svg>
      );

    case 'monopole-scene':
      return (
        <svg {...commonProps}>
          <rect width="640" height="480" fill="var(--c-sunk, #f4f1ea)" />
          <line x1="320" y1="28" x2="320" y2="452" stroke="var(--c-rule, rgba(0,0,0,0.12))" strokeDasharray="4 4" />

          {/* Left: PEC Image Principle & Radiation Lobe */}
          <text x="160" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            物理机理：镜像电流与上半空间聚焦
          </text>
          {/* PEC Ground Plane */}
          <rect x="42" y="252" width="236" height="10" rx="2" fill="#475569" />
          <text x="276" y="244" textAnchor="end" fill="var(--c-ink2, #57534e)" fontSize="10" fontFamily="monospace">PEC 导电地网</text>
          {/* Upper Hemisphere Radiation Lobe */}
          <path
            d="M 160 252 C 74 250, 56 178, 92 126 C 122 86, 152 152, 160 252 Z"
            fill="var(--c-beam, #c2410c)"
            fillOpacity="0.16"
            stroke="var(--c-beam, #c2410c)"
            strokeWidth="1.8"
          />
          <path
            d="M 160 252 C 246 250, 264 178, 228 126 C 198 86, 168 152, 160 252 Z"
            fill="var(--c-beam, #c2410c)"
            fillOpacity="0.16"
            stroke="var(--c-beam, #c2410c)"
            strokeWidth="1.8"
          />
          {/* Real Monopole Rod */}
          <line x1="160" y1="252" x2="160" y2="124" stroke="#b45309" strokeWidth="5" strokeLinecap="round" />
          <circle cx="160" cy="248" r="5" fill="#d97706" />
          <text x="172" y="156" fill="var(--c-ink, #1c1917)" fontSize="10.5" fontWeight="700">实振子 λ/4 (+I)</text>
          {/* Virtual Image Below Ground */}
          <line x1="160" y1="262" x2="160" y2="386" stroke="var(--c-phase, #0f766e)" strokeWidth="4" strokeDasharray="6 4" strokeLinecap="round" />
          <text x="172" y="344" fill="var(--c-phase, #0f766e)" fontSize="10.5" fontWeight="700">虚镜像 λ/4 (+I)</text>
          <text x="160" y="408" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="10" fontFamily="monospace">
            Z_in = 36.5 Ω · D_max = 5.16 dBi (+3 dB)
          </text>
          <text x="160" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            下半空间零辐射 · 能量全部折返上半空间
          </text>

          {/* Right: Vehicle Roof & Maritime Vessel Omni Coverage */}
          <text x="480" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            工程场景：车载与舰船 360° 全向覆盖
          </text>
          {/* Vehicle Roof Silhouette */}
          <g transform="translate(362, 166)">
            <path d="M 16 50 L 38 14 L 154 14 L 188 50 Z" fill="var(--c-paper, #fff)" stroke="var(--c-ink2, #57534e)" strokeWidth="1.8" />
            <rect x="6" y="48" width="218" height="32" rx="9" fill="#334155" />
            <circle cx="52" cy="82" r="14" fill="#0f172a" stroke="#94a3b8" strokeWidth="3" />
            <circle cx="178" cy="82" r="14" fill="#0f172a" stroke="#94a3b8" strokeWidth="3" />
            {/* Roof Whip Monopole */}
            <line x1="112" y1="14" x2="112" y2="-56" stroke="#b45309" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="112" cy="14" r="4" fill="#d97706" />
            {/* Horizontal 360° Omni Waves */}
            <ellipse cx="112" cy="-22" rx="76" ry="18" fill="none" stroke="var(--c-beam, #c2410c)" strokeWidth="1.6" strokeDasharray="5 3" />
            <ellipse cx="112" cy="-22" rx="108" ry="26" fill="none" stroke="var(--c-beam, #c2410c)" strokeWidth="1.2" opacity="0.55" />
            <text x="112" y="-66" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="10.5" fontWeight="700">金属车顶充当自然镜像地网</text>
          </g>
          {/* Maritime Mast Scenario */}
          <g transform="translate(362, 314)">
            <path d="M 10 46 Q 116 32 224 46" fill="none" stroke="var(--c-phase, #0f766e)" strokeWidth="2" />
            <polygon points="36,42 198,42 184,64 52,64" fill="#475569" />
            <rect x="92" y="18" width="46" height="24" rx="2" fill="var(--c-paper, #fff)" stroke="#475569" strokeWidth="1.4" />
            <line x1="115" y1="18" x2="115" y2="-28" stroke="#0f766e" strokeWidth="3" />
            <text x="115" y="-36" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="10.5" fontWeight="700">舰船 VHF 垂直极化地表面波远距通信</text>
          </g>
          <text x="480" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            无需 Balun · 水平 360° 无盲区覆盖移动目标
          </text>
        </svg>
      );

    case 'lpda-scene':
      return (
        <svg {...commonProps}>
          <rect width="640" height="480" fill="var(--c-sunk, #f4f1ea)" />
          <line x1="320" y1="28" x2="320" y2="452" stroke="var(--c-rule, rgba(0,0,0,0.12))" strokeDasharray="4 4" />

          {/* Left: Sliding Active Region Principle */}
          <text x="160" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            工作原理：频率滑动的“λ/2 活动区”
          </text>
          {/* Twin Boom */}
          <line x1="48" y1="226" x2="276" y2="226" stroke="var(--c-ink2, #57534e)" strokeWidth="3.5" />
          {/* Tapering Dipole Elements */}
          {[
            { x: 64, h: 124, active: 'low' },
            { x: 94, h: 102, active: 'low' },
            { x: 124, h: 84, active: 'mid' },
            { x: 154, h: 68, active: 'mid' },
            { x: 184, h: 54, active: 'mid' },
            { x: 214, h: 42, active: 'high' },
            { x: 244, h: 32, active: 'high' },
            { x: 268, h: 24, active: 'high' },
          ].map((el) => (
            <line
              key={el.x}
              x1={el.x}
              y1={226 - el.h}
              x2={el.x}
              y2={226 + el.h}
              stroke={el.active === 'mid' ? 'var(--c-beam, #c2410c)' : 'var(--c-ink, #1c1917)'}
              strokeWidth={el.active === 'mid' ? 4 : 2.5}
              strokeLinecap="round"
            />
          ))}
          {/* Active Region Highlight Box */}
          <rect
            x="114"
            y="128"
            width="80"
            height="196"
            rx="6"
            fill="var(--c-beam, #c2410c)"
            fillOpacity="0.12"
            stroke="var(--c-beam, #c2410c)"
            strokeWidth="1.6"
            strokeDasharray="5 3"
          />
          <text x="154" y="114" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="10.5" fontWeight="700">当前 f₀ 活动区 (~λ/2)</text>
          <text x="74" y="374" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="10">低频长端</text>
          <text x="74" y="388" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="9.5">(充当反射器)</text>
          <text x="246" y="374" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="10">高频短端</text>
          <text x="246" y="388" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="9.5">(馈电入口 →)</text>
          {/* Radiation direction arrow */}
          <path d="M 198 226 L 302 226" stroke="var(--c-beam, #c2410c)" strokeWidth="2.2" />
          <polygon points="306,226 296,220 296,232" fill="var(--c-beam, #c2410c)" />
          <text x="160" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            交叉倒相馈电迫使电磁波朝短振子端射传播
          </text>

          {/* Right: EMC Chamber & Spectrum Monitoring Applications */}
          <text x="480" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            应用场景：EMC 扫频认证与频谱监测
          </text>
          {/* EMC Test Setup */}
          <rect x="348" y="80" width="264" height="154" rx="6" fill="var(--c-paper, #fff)" stroke="var(--c-rule, rgba(0,0,0,0.14))" />
          <text x="480" y="102" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="11" fontWeight="700">3 米法 EMC 辐射骚扰全频段扫频（30 MHz–3 GHz）</text>
          {/* EUT on turntable */}
          <rect x="372" y="148" width="54" height="44" rx="4" fill="#334155" />
          <text x="399" y="174" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">EUT</text>
          <line x1="399" y1="192" x2="399" y2="220" stroke="#64748b" strokeWidth="3" />
          {/* LPDA on Tripod */}
          <g transform="translate(534, 170)">
            <line x1="-22" y1="0" x2="36" y2="0" stroke="var(--c-beam, #c2410c)" strokeWidth="3" />
            <line x1="-14" y1="-8" x2="-14" y2="8" stroke="var(--c-beam, #c2410c)" strokeWidth="2.2" />
            <line x1="2" y1="-16" x2="2" y2="16" stroke="var(--c-beam, #c2410c)" strokeWidth="2.2" />
            <line x1="18" y1="-24" x2="18" y2="24" stroke="var(--c-beam, #c2410c)" strokeWidth="2.2" />
            <line x1="32" y1="-30" x2="32" y2="30" stroke="var(--c-beam, #c2410c)" strokeWidth="2.2" />
            <line x1="10" y1="0" x2="10" y2="50" stroke="#64748b" strokeWidth="3" />
          </g>
          {/* EMI Wave */}
          <path d="M 432 170 Q 454 154 476 170 T 512 170" fill="none" stroke="var(--c-phase, #0f766e)" strokeWidth="2" strokeDasharray="4 3" />

          {/* Broadband Flat Gain Curve */}
          <rect x="348" y="254" width="264" height="148" rx="6" fill="var(--c-paper, #fff)" stroke="var(--c-rule, rgba(0,0,0,0.14))" />
          <text x="480" y="276" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="11" fontWeight="700">增益带宽对比：LPDA 平坦超宽带 vs 八木窄带</text>
          {/* Axes */}
          <line x1="376" y1="376" x2="594" y2="376" stroke="var(--c-ink2, #57534e)" strokeWidth="1.2" />
          <line x1="376" y1="292" x2="376" y2="376" stroke="var(--c-ink2, #57534e)" strokeWidth="1.2" />
          {/* Narrow Yagi peak */}
          <path d="M 384 372 Q 436 370 452 300 Q 468 370 518 372" fill="none" stroke="var(--c-ink2, #78716c)" strokeWidth="1.8" strokeDasharray="4 3" />
          <text x="452" y="294" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="9.5">八木 (高增益窄带)</text>
          {/* Flat LPDA plateau */}
          <path d="M 384 370 L 402 328 L 570 326 L 588 370" fill="none" stroke="var(--c-beam, #c2410c)" strokeWidth="2.6" />
          <text x="530" y="318" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="10" fontWeight="700">LPDA (10:1 平坦宽带)</text>
          <text x="485" y="394" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="9.5" fontFamily="monospace">频率对数轴 log(f)</text>

          <text x="480" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            单副覆盖多倍频程 · 电磁兼容测试与宽带频谱监测核心装备
          </text>
        </svg>
      );

    case 'chamber-scene':
      return (
        <svg {...commonProps}>
          <rect width="640" height="480" fill="var(--c-sunk, #f4f1ea)" />
          <text x="320" y="36" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13.5" fontWeight="700">
            现代天线测量三大体制：远场 · 紧缩场（CATR）· 平面近场扫描
          </text>

          {/* Row 1: Direct Far-Field Range */}
          <rect x="34" y="56" width="572" height="114" rx="6" fill="var(--c-paper, #fff)" stroke="var(--c-rule, rgba(0,0,0,0.14))" />
          <text x="52" y="78" fill="var(--c-ink, #1c1917)" fontSize="11.5" fontWeight="700">① 经典远场暗室（R ≥ 2D²/λ）</text>
          <text x="588" y="78" textAnchor="end" fill="var(--c-ink2, #57534e)" fontSize="10" fontFamily="monospace">相位误差 ≤ 22.5°</text>
          <polygon points="74,116 106,104 106,128" fill="#d97706" />
          <text x="90" y="148" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="9.5">源喇叭</text>
          {/* Spherical wave flattening to plane */}
          <path d="M 150 96 Q 162 116 150 136" fill="none" stroke="var(--c-beam, #c2410c)" strokeWidth="1.5" />
          <path d="M 270 92 Q 278 116 270 140" fill="none" stroke="var(--c-beam, #c2410c)" strokeWidth="1.5" />
          <path d="M 412 90 Q 416 116 412 142" fill="none" stroke="var(--c-phase, #0f766e)" strokeWidth="2" />
          <line x1="112" y1="116" x2="486" y2="116" stroke="var(--c-rule2, #a8a29e)" strokeDasharray="4 4" />
          <rect x="498" y="94" width="22" height="44" rx="3" fill="var(--c-phase, #0f766e)" />
          <text x="556" y="120" fill="var(--c-phase, #0f766e)" fontSize="10.5" fontWeight="700">待测 AUT</text>
          <text x="296" y="156" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="10">适用中小口径 · 大口径高频时暗室长度可达百米级</text>

          {/* Row 2: Compact Antenna Test Range (CATR) */}
          <rect x="34" y="186" width="572" height="114" rx="6" fill="var(--c-paper, #fff)" stroke="var(--c-rule, rgba(0,0,0,0.14))" />
          <text x="52" y="208" fill="var(--c-ink, #1c1917)" fontSize="11.5" fontWeight="700">② 紧缩场暗室（CATR · 锯齿边偏置抛物反射面）</text>
          <text x="588" y="208" textAnchor="end" fill="var(--c-beam, #c2410c)" fontSize="10" fontFamily="monospace">数米内直接生成平面波</text>
          {/* Serrated Offset Reflector */}
          <path d="M 118 218 Q 84 252 118 286" fill="none" stroke="var(--c-ink, #1c1917)" strokeWidth="4.5" strokeLinecap="round" />
          <polygon points="184,274 206,266 206,282" fill="#d97706" />
          <g stroke="var(--c-beam, #c2410c)" strokeWidth="1.5" strokeDasharray="4 3">
            <line x1="184" y1="274" x2="112" y2="226" />
            <line x1="184" y1="274" x2="104" y2="252" />
            <line x1="184" y1="274" x2="114" y2="278" />
          </g>
          {/* Parallel collimated rays */}
          <g stroke="var(--c-phase, #0f766e)" strokeWidth="1.8">
            <line x1="112" y1="226" x2="472" y2="226" />
            <line x1="104" y1="252" x2="472" y2="252" />
            <line x1="114" y1="278" x2="472" y2="278" />
          </g>
          {/* Quiet Zone box */}
          <rect x="386" y="220" width="118" height="66" rx="4" fill="var(--c-phase, #0f766e)" fillOpacity="0.12" stroke="var(--c-phase, #0f766e)" strokeDasharray="4 3" />
          <text x="445" y="257" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="10.5" fontWeight="700">静区 (Quiet Zone)</text>
          <text x="556" y="256" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="10">星载/5G AAU</text>

          {/* Row 3: Planar Near-Field Scanner */}
          <rect x="34" y="316" width="572" height="114" rx="6" fill="var(--c-paper, #fff)" stroke="var(--c-rule, rgba(0,0,0,0.14))" />
          <text x="52" y="338" fill="var(--c-ink, #1c1917)" fontSize="11.5" fontWeight="700">③ 平面近场扫描（Δ ≤ λ/2 · 2D FFT 近远场变换）</text>
          <text x="588" y="338" textAnchor="end" fill="var(--c-phase, #0f766e)" fontSize="10" fontFamily="monospace">间距仅 3–5λ</text>
          <rect x="88" y="352" width="24" height="60" rx="3" fill="var(--c-beam, #c2410c)" />
          <text x="100" y="424" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="9.5" fontWeight="700">大口径 AUT</text>
          {/* XY Scanner Rail */}
          <line x1="184" y1="348" x2="184" y2="418" stroke="var(--c-ink, #1c1917)" strokeWidth="3" />
          <polygon points="180,382 162,374 162,390" fill="var(--c-phase, #0f766e)" />
          <text x="148" y="366" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="9.5">3–5λ</text>
          {/* Processing pipeline */}
          <path d="M 206 382 L 260 382" stroke="var(--c-ink2, #57534e)" strokeWidth="1.8" />
          <rect x="266" y="362" width="128" height="40" rx="4" fill="var(--c-sunk, #f4f1ea)" stroke="var(--c-phase, #0f766e)" strokeWidth="1.5" />
          <text x="330" y="386" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="10.5" fontWeight="700">2D FFT 平面波谱</text>
          <path d="M 400 382 L 450 382" stroke="var(--c-ink2, #57534e)" strokeWidth="1.8" />
          <rect x="456" y="362" width="124" height="40" rx="4" fill="var(--c-sunk, #f4f1ea)" stroke="var(--c-beam, #c2410c)" strokeWidth="1.5" />
          <text x="518" y="386" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="10.5" fontWeight="700">3D 远场方向图</text>

          <text x="320" y="456" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            所有体制均以四周碳载尖劈吸波材料隔离外界干扰与壁面多径反射
          </text>
        </svg>
      );

    case 'offset-dish-scene':
      return (
        <svg {...commonProps}>
          <rect width="640" height="480" fill="var(--c-sunk, #f4f1ea)" />
          <line x1="320" y1="28" x2="320" y2="452" stroke="var(--c-rule, rgba(0,0,0,0.12))" strokeDasharray="4 4" />

          {/* Left: Parent Parabola Cutaway & Zero-Blockage Optics */}
          <text x="160" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            几何机理：母抛物面偏置截角与零遮挡
          </text>
          {/* Dashed lower half of parent parabola (discarded) */}
          <path
            d="M 104 268 Q 74 328 118 394"
            fill="none"
            stroke="var(--c-ink2, #78716c)"
            strokeWidth="1.8"
            strokeDasharray="5 4"
            opacity="0.55"
          />
          <text x="64" y="366" fill="var(--c-ink2, #78716c)" fontSize="9.5">母抛物面</text>
          <text x="64" y="380" fill="var(--c-ink2, #78716c)" fontSize="9.5">(截去下翼)</text>

          {/* Active Upper Offset Parabolic Section (Solid) */}
          <path
            d="M 124 88 Q 84 166 104 268"
            fill="none"
            stroke="var(--c-ink, #1c1917)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Parent Axis */}
          <line x1="68" y1="290" x2="292" y2="290" stroke="var(--c-rule2, #a8a29e)" strokeDasharray="4 4" />
          {/* Focal Point F & Feed Horn Below Beam */}
          <polygon points="196,290 220,278 214,302" fill="#d97706" stroke="#78350f" strokeWidth="1.2" />
          <text x="208" y="324" textAnchor="middle" fill="#b45309" fontSize="10.5" fontWeight="700">偏置 LNB 焦点 F</text>
          <text x="208" y="338" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="9.5">位于出射波束下方</text>

          {/* Feed-to-Dish Rays */}
          <g stroke="var(--c-beam, #c2410c)" strokeWidth="1.4" strokeDasharray="4 3">
            <line x1="196" y1="290" x2="116" y2="112" />
            <line x1="196" y1="290" x2="96" y2="178" />
            <line x1="196" y1="290" x2="101" y2="246" />
          </g>
          {/* Unobstructed Parallel Outgoing Collimated Plane Wave */}
          <g stroke="var(--c-phase, #0f766e)" strokeWidth="2">
            <line x1="116" y1="112" x2="286" y2="112" />
            <line x1="96" y1="178" x2="286" y2="178" />
            <line x1="101" y1="246" x2="286" y2="246" />
          </g>
          <g fill="var(--c-phase, #0f766e)">
            <polygon points="292,112 282,107 282,117" />
            <polygon points="292,178 282,173 282,183" />
            <polygon points="292,246 282,241 282,251" />
          </g>
          <rect x="198" y="130" width="90" height="36" rx="4" fill="var(--c-paper, #fff)" fillOpacity="0.92" stroke="var(--c-phase, #0f766e)" strokeWidth="1.2" />
          <text x="243" y="146" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="10" fontWeight="700">η_b = 100%</text>
          <text x="243" y="160" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="9">零馈源与撑杆遮挡</text>
          <text x="160" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            馈源移出辐射口径区 · 第一旁瓣较前馈对称锅压低 4–6 dB
          </text>

          {/* Right: Rooftop Satellite DTH / VSAT Deployment */}
          <text x="480" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            应用场景：Ku/Ka 卫星广播与 VSAT 宽带站
          </text>
          {/* GEO Satellite top-right */}
          <g transform="translate(556, 98)">
            <rect x="-12" y="-8" width="24" height="16" rx="2" fill="#334155" />
            <rect x="-44" y="-6" width="28" height="12" fill="#2563eb" fillOpacity="0.7" />
            <rect x="16" y="-6" width="28" height="12" fill="#2563eb" fillOpacity="0.7" />
            <text x="0" y="24" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="9.5" fontWeight="600">同步卫星 35 786 km</text>
          </g>
          {/* Downlink beam */}
          <path d="M 544 114 L 418 258 L 444 274 Z" fill="var(--c-phase, #0f766e)" fillOpacity="0.16" stroke="var(--c-phase, #0f766e)" strokeWidth="1.5" strokeDasharray="5 3" />
          {/* Rooftop Building & Offset Dish */}
          <rect x="356" y="316" width="248" height="86" rx="4" fill="var(--c-paper, #fff)" stroke="var(--c-rule, rgba(0,0,0,0.16))" />
          <text x="480" y="352" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="11" fontWeight="700">屋顶 / 阳台 Ku 频段偏置天线</text>
          <text x="480" y="372" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="10">碟面近乎直立 · 天然防积雪积水 · 紧缩场亦采用偏置面</text>
          {/* Offset Dish Icon on Rooftop */}
          <g transform="translate(412, 266)">
            <line x1="0" y1="50" x2="0" y2="8" stroke="#475569" strokeWidth="4" />
            <path d="M 4 -34 Q -10 2 8 34" fill="none" stroke="var(--c-ink, #1c1917)" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M 4 22 L 36 16" stroke="#64748b" strokeWidth="2.5" />
            <circle cx="38" cy="14" r="5" fill="#d97706" />
          </g>
          <text x="480" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            中小口径（0.6–2.4 m）性价比之王 · 兼顾高口径效率与低旁瓣
          </text>
        </svg>
      );

    case 'slot-waveguide-scene':
      return (
        <svg {...commonProps}>
          <rect width="640" height="480" fill="var(--c-sunk, #f4f1ea)" />
          <line x1="320" y1="28" x2="320" y2="452" stroke="var(--c-rule, rgba(0,0,0,0.12))" strokeDasharray="4 4" />

          {/* Left: Alternating Offset Broad-Wall Slot Phase Compensation */}
          <text x="160" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            物理机理：交替偏置 ±x₀ 抵消导内 180° 反相
          </text>
          {/* Waveguide Broad Wall Top View */}
          <rect x="92" y="76" width="136" height="304" rx="4" fill="#cbd5e1" fillOpacity="0.45" stroke="var(--c-ink, #1c1917)" strokeWidth="2" />
          {/* Longitudinal Centerline */}
          <line x1="160" y1="70" x2="160" y2="386" stroke="var(--c-ink2, #57534e)" strokeWidth="1.2" strokeDasharray="5 4" />
          <text x="160" y="65" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="9.5" fontFamily="monospace">宽壁中心线 (x=0 无辐射)</text>
          {/* Alternating Offset Longitudinal Slots (d = lambda_g0 / 2) */}
          {[
            { y: 102, side: -1, sign: '+' },
            { y: 152, side: 1, sign: '−' },
            { y: 202, side: -1, sign: '+' },
            { y: 252, side: 1, sign: '−' },
            { y: 302, side: -1, sign: '+' },
            { y: 352, side: 1, sign: '−' },
          ].map((slot) => (
            <g key={slot.y}>
              <rect
                x={160 + slot.side * 24 - 4}
                y={slot.y - 16}
                width="8"
                height="32"
                rx="3"
                fill="var(--c-beam, #c2410c)"
                stroke="#7c2d12"
                strokeWidth="1"
              />
              {/* Internal TE10 standing wave phase polarity indicator */}
              <text
                x={slot.side < 0 ? 74 : 246}
                y={slot.y + 4}
                textAnchor="middle"
                fill={slot.side < 0 ? 'var(--c-beam, #c2410c)' : 'var(--c-phase, #0f766e)'}
                fontSize="10"
                fontWeight="700"
                fontFamily="monospace"
              >
                {slot.side < 0 ? '−x₀' : '+x₀'}
              </text>
              <text
                x={160 - slot.side * 26}
                y={slot.y + 4}
                textAnchor="middle"
                fill="var(--c-ink2, #57534e)"
                fontSize="9.5"
                fontFamily="monospace"
              >
                TE₁₀({slot.sign})
              </text>
            </g>
          ))}
          {/* Spacing d = lambda_g0/2 bracket */}
          <line x1="268" y1="152" x2="268" y2="202" stroke="var(--c-ink, #1c1917)" strokeWidth="1.4" />
          <line x1="262" y1="152" x2="274" y2="152" stroke="var(--c-ink, #1c1917)" strokeWidth="1.2" />
          <line x1="262" y1="202" x2="274" y2="202" stroke="var(--c-ink, #1c1917)" strokeWidth="1.2" />
          <text x="278" y="180" fill="var(--c-ink, #1c1917)" fontSize="9.5" fontFamily="monospace">λg/2</text>
          <text x="160" y="406" textAnchor="middle" fill="var(--c-phase, #0f766e)" fontSize="10.5" fontWeight="700">
            反相电流 × 反置偏心 = 全阵同相边射！
          </text>
          <text x="160" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            无需微带功分器 · 全金属波导实现极低馈损与高功率容量
          </text>

          {/* Right: Marine Rotating Navigation Radar & Frequency Scanning */}
          <text x="480" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            应用场景：船用导航扁条雷达与频率扫描
          </text>
          {/* Top card: Frequency Scanning Beam Squint */}
          <rect x="346" y="66" width="268" height="162" rx="6" fill="var(--c-paper, #fff)" stroke="var(--c-rule, rgba(0,0,0,0.14))" />
          <text x="480" y="86" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="11" fontWeight="700">波导色散频扫（Beam Squint）效应</text>
          {/* Horizontal waveguide bar */}
          <rect x="386" y="198" width="188" height="16" rx="2" fill="#64748b" />
          {/* Three frequency beams */}
          <path d="M 480 198 L 424 126 L 448 118 Z" fill="#6366f1" fillOpacity="0.22" stroke="#6366f1" strokeWidth="1.4" />
          <path d="M 480 198 L 468 116 L 492 116 Z" fill="var(--c-beam, #c2410c)" fillOpacity="0.28" stroke="var(--c-beam, #c2410c)" strokeWidth="1.8" />
          <path d="M 480 198 L 512 118 L 536 126 Z" fill="var(--c-phase, #0f766e)" fillOpacity="0.22" stroke="var(--c-phase, #0f766e)" strokeWidth="1.4" />
          <text x="412" y="128" textAnchor="end" fill="#6366f1" fontSize="9.5" fontWeight="700">f &lt; f₀</text>
          <text x="480" y="109" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="10" fontWeight="700">f = f₀ (边射)</text>
          <text x="548" y="128" fill="var(--c-phase, #0f766e)" fontSize="9.5" fontWeight="700">f &gt; f₀</text>

          {/* Bottom card: Marine Vessel Mast Open-Array Radar */}
          <rect x="346" y="246" width="268" height="158" rx="6" fill="var(--c-paper, #fff)" stroke="var(--c-rule, rgba(0,0,0,0.14))" />
          <text x="480" y="268" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="11" fontWeight="700">远洋舰船 X 波段旋转扁条导航雷达</text>
          {/* Rotating Slotted Bar on Mast */}
          <g transform="translate(480, 314)">
            <rect x="-56" y="-8" width="112" height="14" rx="4" fill="#d97706" stroke="#78350f" strokeWidth="1.4" />
            <rect x="-12" y="6" width="24" height="18" rx="2" fill="#475569" />
            <line x1="0" y1="24" x2="0" y2="56" stroke="#475569" strokeWidth="4" />
            {/* Rotating sweep arc */}
            <ellipse cx="0" cy="-2" rx="92" ry="18" fill="none" stroke="var(--c-phase, #0f766e)" strokeWidth="1.5" strokeDasharray="5 3" />
            <text x="0" y="72" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="10">水平窄波束（1°–2°）分辨航道浮标 · 抗大风阻</text>
          </g>
          <text x="480" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            船用导航雷达、机载气象雷达与平板星载 SAR 的核心辐射体
          </text>
        </svg>
      );

    case 'ris-scene':
      return (
        <svg {...commonProps}>
          <rect width="640" height="480" fill="var(--c-sunk, #f4f1ea)" />
          <line x1="312" y1="28" x2="312" y2="452" stroke="var(--c-rule, rgba(0,0,0,0.12))" strokeDasharray="4 4" />

          {/* Left: Generalized Snell's Law & 1-bit/2-bit PIN Phase Control */}
          <text x="156" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            物理机理：广义斯涅耳定律与无源相控反射
          </text>
          {/* RIS Panel Cross-Section */}
          <rect x="44" y="268" width="224" height="16" rx="3" fill="#065f46" stroke="var(--c-ink, #1c1917)" strokeWidth="1.6" />
          {/* Periodic Meta-Atom Cells with phase gradient labels */}
          {[
            { x: 60, phi: '0°', on: false },
            { x: 96, phi: '90°', on: true },
            { x: 132, phi: '180°', on: true },
            { x: 168, phi: '270°', on: false },
            { x: 204, phi: '0°', on: false },
            { x: 240, phi: '90°', on: true },
          ].map((c) => (
            <g key={c.x}>
              <rect x={c.x - 12} y="258" width="24" height="10" rx="1" fill="#eab308" stroke="#713f12" strokeWidth="1" />
              <rect x={c.x - 3} y="260" width="6" height="6" fill={c.on ? '#dc2626' : '#1e293b'} />
              <text x={c.x} y="302" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="9.5" fontFamily="monospace">
                {c.phi}
              </text>
            </g>
          ))}
          {/* Normal dashed line */}
          <line x1="156" y1="96" x2="156" y2="258" stroke="var(--c-rule2, #a8a29e)" strokeDasharray="4 4" />
          {/* Incident Wave */}
          <line x1="76" y1="112" x2="156" y2="258" stroke="var(--c-beam, #c2410c)" strokeWidth="2.4" />
          <polygon points="154,254 142,244 152,238" fill="var(--c-beam, #c2410c)" />
          <text x="98" y="140" textAnchor="end" fill="var(--c-beam, #c2410c)" fontSize="10.5" fontWeight="700">入射 θ_i</text>
          {/* Specular Reflection (Ghost Dashed) */}
          <line x1="156" y1="258" x2="236" y2="112" stroke="var(--c-ink2, #78716c)" strokeWidth="1.4" strokeDasharray="4 4" opacity="0.55" />
          <text x="236" y="106" textAnchor="middle" fill="var(--c-ink2, #78716c)" fontSize="9.5">普通镜面反射</text>
          {/* Anomalous Steered Reflection (Solid) */}
          <line x1="156" y1="258" x2="278" y2="174" stroke="var(--c-phase, #0f766e)" strokeWidth="2.8" />
          <polygon points="282,171 270,173 276,182" fill="var(--c-phase, #0f766e)" />
          <text x="242" y="218" fill="var(--c-phase, #0f766e)" fontSize="10.5" fontWeight="700">异常折射 θ_r ≠ θ_i</text>

          {/* FPGA Controller Box */}
          <rect x="86" y="330" width="140" height="44" rx="5" fill="var(--c-paper, #fff)" stroke="var(--c-phase, #0f766e)" strokeWidth="1.5" />
          <text x="156" y="350" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="10.5" fontWeight="700">FPGA 偏置控制器</text>
          <text x="156" y="366" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="9.5">毫瓦级切换 PIN 通断 · 无射频功放</text>
          <line x1="156" y1="312" x2="156" y2="330" stroke="var(--c-phase, #0f766e)" strokeWidth="1.8" />

          <text x="156" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            沿面施加线性相位梯度 ∂Φ/∂x · 打破反射角等于入射角定式
          </text>

          {/* Right: 6G Urban Street-Corner NLOS Coverage Enhancement */}
          <text x="476" y="40" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="13" fontWeight="700">
            应用场景：6G 毫米波建筑拐角 NLOS 补盲
          </text>
          {/* Concrete Corner Building Blocking Direct LoS */}
          <rect x="348" y="220" width="128" height="168" rx="4" fill="#64748b" fillOpacity="0.28" stroke="var(--c-ink, #1c1917)" strokeWidth="1.8" />
          <text x="412" y="298" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="11" fontWeight="700">高楼拐角遮挡</text>
          <text x="412" y="316" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="10">直射损耗 &gt; 25 dB</text>

          {/* mmWave gNB Base Station (Top-Left of right panel) */}
          <g transform="translate(366, 114)">
            <rect x="-12" y="-14" width="24" height="28" rx="3" fill="#0f766e" />
            <text x="0" y="-22" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="10" fontWeight="700">28 GHz 基站</text>
          </g>

          {/* Blocked Direct Path */}
          <line x1="372" y1="128" x2="430" y2="236" stroke="#dc2626" strokeWidth="1.6" strokeDasharray="4 4" />
          <text x="394" y="196" fill="#dc2626" fontSize="10" fontWeight="700">✕ LoS 中断</text>

          {/* Building Facade Mounted RIS Panel (Top-Right) */}
          <g transform="translate(568, 126)">
            <rect x="-10" y="-36" width="20" height="72" rx="2" fill="#065f46" stroke="#eab308" strokeWidth="2.2" />
            <text x="-4" y="-44" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700">立面 RIS 面板</text>
          </g>

          {/* Cascaded Path d1 (gNB -> RIS) & d2 (RIS -> Street UE) */}
          <path d="M 380 116 L 556 108 L 556 144 Z" fill="var(--c-beam, #c2410c)" fillOpacity="0.18" stroke="var(--c-beam, #c2410c)" strokeWidth="1.6" />
          <text x="476" y="100" textAnchor="middle" fill="var(--c-beam, #c2410c)" fontSize="10" fontWeight="700">入射段 d₁</text>

          <path d="M 556 132 L 502 356 L 542 368 Z" fill="var(--c-phase, #0f766e)" fillOpacity="0.22" stroke="var(--c-phase, #0f766e)" strokeWidth="1.8" />
          <text x="562" y="256" fill="var(--c-phase, #0f766e)" fontSize="10" fontWeight="700">可控反射 d₂</text>

          {/* Street-Level Mobile User */}
          <circle cx="520" cy="364" r="10" fill="var(--c-phase, #0f766e)" />
          <text x="520" y="394" textAnchor="middle" fill="var(--c-ink, #1c1917)" fontSize="10.5" fontWeight="700">盲区终端 UE（链路恢复）</text>

          <text x="476" y="438" textAnchor="middle" fill="var(--c-ink2, #57534e)" fontSize="11">
            遵循乘积律 (A / 4πd₁d₂)² · 无需供电基站即重塑无线信道环境
          </text>
        </svg>
      );
  }
};
