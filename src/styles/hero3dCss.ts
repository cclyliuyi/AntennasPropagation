/**
 * Museum-editorial styling for the 13 interactive Three.js Hero Stages.
 * Injected once into document (and Chapter 5 iframe document when portaled).
 * Strictly zero backdrop-filter over WebGL canvases for full software-GL safety.
 */
export const HERO3D_CSS = `
.h3d-shell {
  margin: 20px 0 24px;
  border: 1px solid var(--c-rule2, #d4cfc3);
  border-radius: 12px;
  background: #0b1120;
  color: #e8edf7;
  overflow: hidden;
  box-shadow: 0 14px 36px rgba(9, 15, 29, 0.14);
  font-family: var(--f-ui, "Noto Sans SC", system-ui, sans-serif);
}

.h3d-shell.h3d-compact {
  margin: 0;
  border: none;
  border-radius: 0;
  box-shadow: none;
}

.h3d-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 18px 12px;
  background: #0d1527;
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
  flex-wrap: wrap;
}

.h3d-head-copy {
  min-width: 0;
  flex: 1 1 320px;
}

.h3d-kicker-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 4px;
}

.h3d-plate-code {
  font-family: var(--f-mono, "JetBrains Mono", monospace);
  font-size: 10.5px;
  letter-spacing: 0.12em;
  color: #e6be68;
  text-transform: uppercase;
  font-weight: 500;
}

.h3d-formula-tag {
  font-family: var(--f-mono, "JetBrains Mono", monospace);
  font-size: 11px;
  color: #7dd3fc;
  opacity: 0.88;
}

.h3d-philosophy {
  margin: 0;
  font-family: var(--f-serif, "Noto Serif SC", "Source Serif 4", Georgia, serif);
  font-size: 14.5px;
  line-height: 1.55;
  color: #f1f5f9;
  font-weight: 400;
}

.h3d-head-tools {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.h3d-mode-switch {
  display: inline-flex;
  background: #141f36;
  border: 1px solid rgba(148, 163, 184, 0.22);
  border-radius: 7px;
  padding: 2px;
  gap: 2px;
}

.h3d-mode-switch button {
  appearance: none;
  border: none;
  background: transparent;
  color: #94a3b8;
  font-size: 11.5px;
  font-family: inherit;
  padding: 4px 10px;
  border-radius: 5px;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
  white-space: nowrap;
}

.h3d-mode-switch button.is-on {
  background: #1e2d4d;
  color: #f8fafc;
  font-weight: 500;
}

.h3d-shell .h3d-icon-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 28px;
  padding: 0 9px;
  border-radius: 6px;
  border: 1px solid rgba(148, 163, 184, 0.34);
  background: #16233d;
  color: #e2e8f0;
  font-size: 11.5px;
  font-family: inherit;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
}

.h3d-shell .h3d-icon-btn:hover {
  border-color: rgba(230, 190, 104, 0.72);
  color: #ffffff;
  background: #1e3154;
}

.h3d-viewport-wrap {
  position: relative;
  width: 100%;
  height: 410px;
  background: #090f1d;
  cursor: grab;
  user-select: none;
  overflow: hidden;
}

.h3d-shell.h3d-compact .h3d-viewport-wrap {
  height: 360px;
}

.h3d-viewport-wrap:active {
  cursor: grabbing;
}

.h3d-canvas-host {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.h3d-orbit-hint {
  position: absolute;
  right: 12px;
  bottom: 10px;
  z-index: 2;
  pointer-events: none;
  padding: 3px 9px;
  border-radius: 5px;
  background: rgba(9, 15, 29, 0.82);
  border: 1px solid rgba(148, 163, 184, 0.2);
  font-size: 11px;
  color: #94a3b8;
  letter-spacing: 0.02em;
}

.h3d-status-strip {
  position: absolute;
  left: 14px;
  bottom: 10px;
  z-index: 2;
  pointer-events: none;
  max-width: calc(100% - 170px);
  padding: 4px 10px;
  border-radius: 5px;
  background: rgba(9, 15, 29, 0.84);
  border: 1px solid rgba(148, 163, 184, 0.18);
  font-size: 11.5px;
  color: #cbd5e1;
  line-height: 1.4;
}

.h3d-dock {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 16px;
  align-items: center;
  padding: 14px 18px 16px;
  background: #0d1527;
  border-top: 1px solid rgba(148, 163, 184, 0.16);
}

.h3d-shell.h3d-compact .h3d-dock {
  grid-template-columns: 1fr;
  gap: 12px;
  padding: 12px 14px 14px;
}

.h3d-controls-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.h3d-slider-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.h3d-slider-label {
  font-size: 12px;
  color: #cbd5e1;
  white-space: nowrap;
}

.h3d-slider-val {
  font-family: var(--f-mono, "JetBrains Mono", monospace);
  font-size: 12.5px;
  font-weight: 500;
  color: #e6be68;
  min-width: 78px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.h3d-range {
  flex: 1 1 auto;
  min-width: 80px;
  accent-color: #e6be68;
  cursor: pointer;
  height: 4px;
}

.h3d-presets-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.h3d-shell .h3d-preset-btn {
  appearance: none;
  border: 1px solid rgba(148, 163, 184, 0.32);
  background: #15223b;
  color: #e2e8f0;
  font-size: 11.5px;
  font-family: inherit;
  padding: 4px 9px;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.14s ease;
  white-space: nowrap;
}

.h3d-shell .h3d-preset-btn:hover {
  border-color: rgba(125, 211, 252, 0.68);
  color: #ffffff;
  background: #1b2d4d;
}

.h3d-shell .h3d-preset-btn.is-active {
  background: #1f375e;
  border-color: #e6be68;
  color: #fef3c7;
  font-weight: 500;
}

.h3d-readouts-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.h3d-readout-cell {
  background: #111b30;
  border: 1px solid rgba(148, 163, 184, 0.14);
  border-radius: 7px;
  padding: 8px 10px;
  min-width: 0;
}

.h3d-readout-label {
  display: block;
  font-size: 10.5px;
  color: #94a3b8;
  margin-bottom: 3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.h3d-readout-val {
  display: flex;
  align-items: baseline;
  gap: 4px;
  font-family: var(--f-mono, "JetBrains Mono", monospace);
  font-size: 14px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: #f8fafc;
}

.h3d-readout-val[data-accent="gold"] { color: #f4d078; }
.h3d-readout-val[data-accent="cyan"] { color: #7dd3fc; }
.h3d-readout-val[data-accent="emerald"] { color: #5eead4; }
.h3d-readout-val[data-accent="violet"] { color: #c4b5fd; }
.h3d-readout-val[data-accent="amber"] { color: #fdba74; }

.h3d-readout-unit {
  font-size: 10.5px;
  color: #94a3b8;
  font-weight: 400;
}

.h3d-legacy-host {
  background: var(--c-panel, #ffffff);
  color: var(--c-ink, #18181a);
  padding: 14px;
}

.h3d-fallback {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 24px;
  text-align: center;
  background: radial-gradient(circle at 50% 40%, #15223e 0%, #090f1d 100%);
  color: #cbd5e1;
}

@media (max-width: 860px) {
  .h3d-dock {
    grid-template-columns: 1fr;
  }
  .h3d-viewport-wrap {
    height: 340px;
  }
  .h3d-status-strip {
    max-width: calc(100% - 28px);
    bottom: 36px;
  }
}
`;

export function ensureHero3DStyles(doc: Document = document): void {
  if (doc.getElementById('em-hero3d-styles')) return;
  const style = doc.createElement('style');
  style.id = 'em-hero3d-styles';
  style.textContent = HERO3D_CSS;
  doc.head.appendChild(style);
}
