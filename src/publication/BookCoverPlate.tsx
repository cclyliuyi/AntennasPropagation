export function BookCoverPlate() {
  return (
    <figure className="pub-cover-plate" aria-label="电磁辐射、阵列干涉与电波传播统一示意图版">
      <div className="pub-cover-frame">
        <svg
          viewBox="0 0 460 560"
          className="pub-cover-svg"
          role="img"
          aria-labelledby="cover-plate-title"
        >
          <title id="cover-plate-title">天线辐射、阵列干涉与电波传播几何图版</title>

          {/* Subtle instrument framing border & corner ticks */}
          <rect
            x="16"
            y="16"
            width="428"
            height="528"
            fill="none"
            stroke="var(--c-rule)"
            strokeWidth="1"
          />
          <line x1="16" y1="68" x2="444" y2="68" stroke="var(--c-rule)" strokeWidth="1" />
          <line x1="16" y1="496" x2="444" y2="496" stroke="var(--c-rule)" strokeWidth="1" />

          {/* Top plate header */}
          <text
            x="32"
            y="47"
            fill="var(--c-ink3)"
            fontFamily="var(--f-mono)"
            fontSize="10.5"
            letterSpacing="1.6"
          >
            PLATE I — MAXWELL · ARRAY · CHANNEL
          </text>
          <text
            x="428"
            y="47"
            textAnchor="end"
            fill="var(--c-ink3)"
            fontFamily="var(--f-mono)"
            fontSize="10.5"
          >
            CH. 01—12
          </text>

          {/* Fine coordinate grid inside scientific plate */}
          <g stroke="var(--c-rule)" strokeWidth="0.6" opacity="0.55">
            <line x1="230" y1="78" x2="230" y2="486" strokeDasharray="3 4" />
            <line x1="36" y1="276" x2="424" y2="276" strokeDasharray="3 4" />
            <circle cx="230" cy="276" r="64" fill="none" />
            <circle cx="230" cy="276" r="118" fill="none" />
            <circle cx="230" cy="276" r="172" fill="none" />
          </g>

          {/* Outer Ionospheric / Tropospheric spherical propagation arc (Ch 9–11) */}
          <path
            d="M 52 406 A 210 210 0 0 1 408 406"
            fill="none"
            stroke="var(--c-efield)"
            strokeWidth="1.25"
            strokeDasharray="6 4"
            opacity="0.85"
          />
          <path
            d="M 88 432 A 164 164 0 0 1 372 432"
            fill="none"
            stroke="var(--c-geom)"
            strokeWidth="1.2"
            opacity="0.7"
          />
          {/* Refracted skywave ray trajectory */}
          <path
            d="M 96 426 Q 230 164 364 426"
            fill="none"
            stroke="var(--c-beam)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            opacity="0.7"
          />

          {/* Dipole torus / radiation lobes (Ch 2–4) */}
          <g transform="translate(230 276)">
            {/* Primary radiation figure-8 polar contour */}
            <path
              d="M 0 0 C 34 -42, 126 -64, 152 0 C 126 64, 34 42, 0 0 Z"
              fill="var(--c-visible)"
              stroke="var(--c-beam)"
              strokeWidth="1.6"
            />
            <path
              d="M 0 0 C -34 -42, -126 -64, -152 0 C -126 64, -34 42, 0 0 Z"
              fill="var(--c-visible)"
              stroke="var(--c-beam)"
              strokeWidth="1.6"
            />
            {/* Steered phased-array narrow mainlobe (Ch 5) */}
            <path
              d="M 0 0 C 14 -52, 54 -128, 88 -148 C 72 -98, 34 -34, 0 0 Z"
              fill="var(--c-beam)"
              fillOpacity="0.16"
              stroke="var(--c-beam)"
              strokeWidth="2"
            />
            {/* Secondary sidelobes */}
            <path
              d="M 0 0 C -10 -34, -26 -58, -16 -64 C -2 -60, 4 -24, 0 0 Z"
              fill="none"
              stroke="var(--c-phase)"
              strokeWidth="1.15"
              opacity="0.85"
            />
            <path
              d="M 0 0 C 32 -28, 72 -52, 78 -40 C 66 -24, 24 -8, 0 0 Z"
              fill="none"
              stroke="var(--c-phase)"
              strokeWidth="1.15"
              opacity="0.85"
            />

            {/* Steered beam axis vector */}
            <line
              x1="0"
              y1="0"
              x2="96"
              y2="-160"
              stroke="var(--c-beam)"
              strokeWidth="1.25"
              strokeDasharray="2 3"
            />
            <circle cx="88" cy="-148" r="3.5" fill="var(--c-beam)" />

            {/* Equal-phase wavefront arcs perpendicular to steered beam */}
            <path
              d="M 44 -126 Q 76 -112 98 -88"
              fill="none"
              stroke="var(--c-phase)"
              strokeWidth="1.2"
              opacity="0.75"
            />
            <path
              d="M 60 -150 Q 98 -134 124 -104"
              fill="none"
              stroke="var(--c-phase)"
              strokeWidth="1.2"
              opacity="0.55"
            />

            {/* Central phased-array aperture line & 8 elements */}
            <line
              x1="-70"
              y1="0"
              x2="70"
              y2="0"
              stroke="var(--c-ink)"
              strokeWidth="1.6"
            />
            {[-63, -45, -27, -9, 9, 27, 45, 63].map((x, idx) => (
              <g key={x}>
                <circle
                  cx={x}
                  cy={0}
                  r="3.2"
                  fill={idx % 2 === 0 ? 'var(--c-current)' : 'var(--c-ink)'}
                />
                <line
                  x1={x}
                  y1="-8"
                  x2={x}
                  y2="8"
                  stroke="var(--c-current)"
                  strokeWidth="1"
                  opacity="0.65"
                />
              </g>
            ))}

            {/* Vertical half-wave dipole reference axis */}
            <line
              x1="0"
              y1="-38"
              x2="0"
              y2="38"
              stroke="var(--c-current)"
              strokeWidth="2.2"
            />
            <circle cx="0" cy="0" r="4.5" fill="var(--c-paper)" stroke="var(--c-current)" strokeWidth="2" />
          </g>

          {/* Scientific callout annotations (GB/T 3102.11 upright/italic typography) */}
          <g fontFamily="var(--f-mono)" fontSize="10" fill="var(--c-ink2)">
            <text x="334" y="108" fill="var(--c-beam)">
              <tspan fontFamily="var(--f-serif)" fontStyle="italic">θ</tspan>
              <tspan dy="2.5" fontSize="7.5">0</tspan>
              <tspan dy="-2.5"> = 30°</tspan>
            </text>
            <text x="334" y="123" fill="var(--c-ink3)">
              <tspan fontFamily="var(--f-serif)" fontStyle="italic">β</tspan>
              <tspan> = −</tspan>
              <tspan fontFamily="var(--f-serif)" fontStyle="italic">kd</tspan>
              <tspan> sin </tspan>
              <tspan fontFamily="var(--f-serif)" fontStyle="italic">θ</tspan>
              <tspan dy="2.5" fontSize="7.5">0</tspan>
            </text>
            <text x="40" y="152" fill="var(--c-efield)">F2 IONOSPHERE</text>
            <text x="40" y="167" fill="var(--c-ink3)">
              <tspan>MUF = </tspan>
              <tspan fontFamily="var(--f-serif)" fontStyle="italic">f</tspan>
              <tspan dy="2.5" fontSize="7.5">c</tspan>
              <tspan dy="-2.5"> sec </tspan>
              <tspan fontFamily="var(--f-serif)" fontStyle="italic">φ</tspan>
              <tspan dy="2.5" fontSize="7.5">0</tspan>
            </text>
            <text x="38" y="458" fill="var(--c-geom)">
              <tspan>EARTH SURFACE · </tspan>
              <tspan fontFamily="var(--f-serif)" fontStyle="italic">k</tspan>
              <tspan> = 4/3</tspan>
            </text>
            <text x="422" y="458" textAnchor="end" fill="var(--c-current)">
              <tspan fontFamily="var(--f-serif)" fontStyle="italic">L</tspan>
              <tspan> = </tspan>
              <tspan fontFamily="var(--f-serif)" fontStyle="italic">λ</tspan>
              <tspan>/2 · 73.08 Ω</tspan>
            </text>
          </g>

          {/* Bottom colophon strip inside SVG */}
          <text
            x="32"
            y="526"
            fill="var(--c-ink2)"
            fontFamily="var(--f-mono)"
            fontSize="10"
          >
            <tspan fontFamily="var(--f-serif)" fontStyle="italic">η</tspan>
            <tspan dy="2.5" fontSize="7.5">0</tspan>
            <tspan dy="-2.5"> = 376.7303 Ω · </tspan>
            <tspan fontFamily="var(--f-serif)" fontStyle="italic">c</tspan>
            <tspan> = 299 792 458 m/s</tspan>
          </text>
          <text
            x="428"
            y="526"
            textAnchor="end"
            fill="var(--c-ink3)"
            fontFamily="var(--f-mono)"
            fontSize="10"
          >
            <tspan>e</tspan>
            <tspan dy="-4" fontSize="7.8">
              <tspan>+j</tspan>
              <tspan fontFamily="var(--f-serif)" fontStyle="italic">ωt</tspan>
            </tspan>
          </text>
        </svg>
      </div>
      <figcaption className="pub-cover-caption">
        图版 I · 从基本振子辐射、相控阵干涉波束到近地与电离层电波传播的统一几何视图
      </figcaption>
    </figure>
  );
}
