import { useState } from 'react';
import { ChevronDown, ChevronRight, Cpu } from 'lucide-react';
import { MathProse } from './RichText.tsx';

interface KernelPeekProps {
  modelName: string;
  validity: string;
  formulas: string[];
  metrics: { label: string; value: string }[];
}

/**
 * Expandable engineering model transparency drawer (<KernelPeek>, Spec §0.1 Iron Rule #1).
 * Declares model layer, physical validity bounds (e.g. h/λ₀ ≲ 0.05), formulas, and live kernel outputs.
 */
export function KernelPeek({ modelName, validity, formulas, metrics }: KernelPeekProps) {
  const [open, setOpen] = useState(false);

  return (
    <MathProse>
    <div style={{ borderTop: '1px solid var(--c-rule)', background: 'var(--c-sunk)' }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 16px',
          border: 0,
          background: 'transparent',
          cursor: 'pointer',
          fontSize: 12,
          color: 'var(--c-ink2)',
          textAlign: 'left',
        }}
      >
        {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
        <Cpu size={13} />
        <strong style={{ color: 'var(--c-ink)', fontWeight: 500 }}>KernelPeek · 模型层与有效范围</strong>
        <span style={{ color: 'var(--c-ink3)' }}>— {modelName}</span>
      </button>

      {open && (
        <div
          style={{
            padding: '0 16px 14px 36px',
            display: 'grid',
            gap: 8,
            fontSize: 12,
            lineHeight: '20px',
            color: 'var(--c-ink2)',
          }}
        >
          <div>
            <strong style={{ color: 'var(--c-ink)' }}>有效范围与声明：</strong>
            {validity}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {formulas.map((f) => (
              <code
                key={f}
                style={{
                  fontFamily: 'var(--f-mono)',
                  fontSize: 11.5,
                  padding: '2px 7px',
                  borderRadius: 4,
                  background: 'var(--c-panel)',
                  border: '1px solid var(--c-rule)',
                  color: 'var(--c-ink)',
                }}
              >
                {f}
              </code>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {metrics.map((m) => (
              <span key={m.label} className="num" style={{ fontSize: 11.5 }}>
                <span style={{ color: 'var(--c-ink3)' }}>{m.label}: </span>
                <strong style={{ color: 'var(--c-ink)' }}>{m.value}</strong>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
      </MathProse>
  );
}
