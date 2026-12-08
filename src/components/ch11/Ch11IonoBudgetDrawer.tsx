import { X, Radio, RotateCcw } from 'lucide-react';
import { MathProse } from '../RichText.tsx';

export interface Ch11BudgetEntry {
  source: string;
  part: 'absorption' | 'faraday';
  label: string;
  lossDb: number;
  freqMhz: number;
  note: string;
}

interface Ch11IonoBudgetDrawerProps {
  open: boolean;
  onClose: () => void;
  entry: Ch11BudgetEntry | null;
  onClear: () => void;
}

export function Ch11IonoBudgetDrawer({ open, onClose, entry, onClear }: Ch11IonoBudgetDrawerProps) {
  if (!open) return null;

  const ch09GroundDb = 0.0;
  const ch10AtmoDb = entry?.part === 'faraday' ? 0.15 : 0.0;
  const ch11IonoDb = entry ? entry.lossDb : 0;
  const totalExtraDb = ch09GroundDb + ch10AtmoDb + ch11IonoDb;

  return (
    <MathProse>
    <div
      style={{
        position: 'fixed',
        top: 64,
        right: 16,
        width: 'min(390px, calc(100vw - 32px))',
        maxHeight: 'calc(100vh - 84px)',
        overflowY: 'auto',
        background: 'var(--c-panel)',
        border: '1px solid var(--c-rule2)',
        borderRadius: 12,
        boxShadow: '0 14px 36px rgba(15,23,42,0.16)',
        zIndex: 80,
      }}
    >
      <div className="card-h" style={{ position: 'sticky', top: 0, background: 'var(--c-panel)', zIndex: 2 }}>
        <Radio size={14} style={{ color: 'var(--c-beam)' }} />
        <span>跨章链路预算抽屉 · 电离层槽位</span>
        <span style={{ flex: 1 }} />
        <button type="button" className="ibtn sm ghost" onClick={onClose} aria-label="关闭链路预算抽屉">
          <X size={14} />
        </button>
      </div>
      <div className="card-b" style={{ display: 'grid', gap: 12 }}>
        <div style={{ fontSize: 12.5, color: 'var(--c-ink2)', lineHeight: '20px' }}>
          第 9–12 章共享一条传播链路预定量核算本。在 S4（D 层吸收）或 S5（法拉第极化失配）点击“写入链路预算”，将实时填入本章 <code>iono</code> 槽位。
        </div>

        <div style={{ display: 'grid', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 10px', borderRadius: 6, background: 'var(--c-sunk)', fontSize: 12.5 }}>
            <span style={{ color: 'var(--c-ink2)' }}>第 9 章 · 地面与遮挡槽位</span>
            <span className="num" style={{ color: 'var(--c-ink3)' }}>{ch09GroundDb.toFixed(2)} dB</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 10px', borderRadius: 6, background: 'var(--c-sunk)', fontSize: 12.5 }}>
            <span style={{ color: 'var(--c-ink2)' }}>第 10 章 · 大气与雨槽位</span>
            <span className="num" style={{ color: 'var(--c-ink3)' }}>{ch10AtmoDb.toFixed(2)} dB</span>
          </div>
          <div
            style={{
              display: 'grid',
              gap: 4,
              padding: '9px 10px',
              borderRadius: 6,
              border: `1.5px solid ${entry ? 'var(--c-beam)' : 'var(--c-rule2)'}`,
              background: entry ? 'color-mix(in srgb, var(--c-beam) 8%, var(--c-panel))' : 'var(--c-sunk)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
              <span>第 11 章 · 电离层槽位 (iono)</span>
              <span className="num" style={{ color: entry && entry.lossDb > 10 ? 'var(--c-warn)' : 'var(--c-beam)' }}>
                {entry ? `−${entry.lossDb.toFixed(2)} dB` : '尚未写入'}
              </span>
            </div>
            {entry ? (
              <div style={{ fontSize: 12, color: 'var(--c-ink2)', lineHeight: '18px' }}>
                来源：<span className="num">{entry.source}</span> · {entry.label}（{entry.freqMhz.toFixed(1)} MHz）
                <br />
                {entry.note}
              </div>
            ) : (
              <div style={{ fontSize: 12, color: 'var(--c-ink3)' }}>
                前往 S4 或 S5 点击“写入链路预算”即可将电离层损耗入账。
              </div>
            )}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 10px', borderRadius: 6, background: 'var(--c-sunk)', fontSize: 12.5, opacity: 0.6 }}>
            <span style={{ color: 'var(--c-ink3)' }}>第 12 章 · 多径衰落余量（待接入）</span>
            <span className="num" style={{ color: 'var(--c-ink3)' }}>— dB</span>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid var(--c-rule)' }}>
          <span style={{ fontSize: 12.5, color: 'var(--c-ink2)' }}>
            已入账附加传播损耗合计：<strong className="num" style={{ color: 'var(--c-ink)' }}>{totalExtraDb.toFixed(2)} dB</strong>
          </span>
          {entry && (
            <button type="button" className="ibtn sm ghost" onClick={onClear}>
              <RotateCcw size={12} /> 清空槽位
            </button>
          )}
        </div>
      </div>
    </div>
      </MathProse>
  );
}
