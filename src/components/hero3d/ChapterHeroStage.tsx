import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import {
  HERO_STAGE_SPECS,
  computeHeroStageReadouts,
  type HeroStageId,
} from '../../utils/heroStagePhysics.ts';
import { ensureHero3DStyles } from '../../styles/hero3dCss.ts';
import {
  mountHeroObservatory,
  type HeroRuntimeHandle,
  type HeroSceneBuilder,
} from './threeRuntime.ts';
import {
  buildCh01Scene,
  buildCh02Scene,
  buildCh03Scene,
  buildCh04Scene,
  buildCh05Scene,
  buildCh06Scene,
  buildCoverScene,
} from './sceneBuildersPart1.ts';
import {
  buildCh07Scene,
  buildCh08Scene,
  buildCh09Scene,
  buildCh10Scene,
  buildCh11Scene,
  buildCh12Scene,
} from './sceneBuildersPart2.ts';

const SCENE_BUILDERS: Record<HeroStageId, HeroSceneBuilder> = {
  cover: buildCoverScene,
  ch01: buildCh01Scene,
  ch02: buildCh02Scene,
  ch03: buildCh03Scene,
  ch04: buildCh04Scene,
  ch05: buildCh05Scene,
  ch06: buildCh06Scene,
  ch07: buildCh07Scene,
  ch08: buildCh08Scene,
  ch09: buildCh09Scene,
  ch10: buildCh10Scene,
  ch11: buildCh11Scene,
  ch12: buildCh12Scene,
};

export interface ChapterHeroStageProps {
  stageId: HeroStageId;
  controlledParam?: number;
  onParamChange?: (nextVal: number) => void;
  legacyView?: ReactNode;
  legacyLabel?: string;
  compact?: boolean;
  viewportHeight?: number;
  portalDocument?: Document;
}

export const ChapterHeroStage = memo(function ChapterHeroStage({
  stageId,
  controlledParam,
  onParamChange,
  legacyView,
  legacyLabel = '2D 解析视图',
  compact = false,
  viewportHeight,
  portalDocument,
}: ChapterHeroStageProps) {
  const spec = HERO_STAGE_SPECS[stageId];
  const [internalParam, setInternalParam] = useState<number>(spec.defaultParam);
  const [mode, setMode] = useState<number>(spec.defaultMode);
  const [playing, setPlaying] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'3d' | 'legacy'>('3d');
  const [webglFailed, setWebglFailed] = useState<boolean>(false);

  const param = controlledParam !== undefined ? controlledParam : internalParam;

  const setParam = (next: number) => {
    const clamped = Math.max(spec.paramMin, Math.min(spec.paramMax, next));
    if (controlledParam === undefined) {
      setInternalParam(clamped);
    }
    onParamChange?.(clamped);
  };

  // Inject styles into active document (or Ch05 iframe document)
  useEffect(() => {
    ensureHero3DStyles(portalDocument ?? document);
  }, [portalDocument]);

  // Reset local defaults if stageId ever changes
  useEffect(() => {
    setInternalParam(spec.defaultParam);
    setMode(spec.defaultMode);
    setViewMode('3d');
    setWebglFailed(false);
  }, [stageId, spec.defaultMode, spec.defaultParam]);

  const stateRef = useRef({ param, mode, playing });
  stateRef.current = { param, mode, playing };

  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const runtimeRef = useRef<HeroRuntimeHandle | null>(null);

  useEffect(() => {
    if (viewMode !== '3d' || webglFailed) return;
    const host = canvasHostRef.current;
    if (!host) return;

    const win = host.ownerDocument.defaultView ?? window;
    let cancelled = false;
    let handle: HeroRuntimeHandle | null = null;
    const rafId = win.requestAnimationFrame(() => {
      if (cancelled) return;
      try {
        handle = mountHeroObservatory({
          container: host,
          cameraPos: spec.cameraPos,
          cameraTarget: spec.cameraTarget,
          buildScene: SCENE_BUILDERS[stageId],
          getState: () => stateRef.current,
          onContextLost: () => setWebglFailed(true),
        });
        runtimeRef.current = handle;
      } catch {
        setWebglFailed(true);
      }
    });

    return () => {
      cancelled = true;
      win.cancelAnimationFrame(rafId);
      runtimeRef.current = null;
      handle?.dispose();
    };
  }, [stageId, spec.cameraPos, spec.cameraTarget, viewMode, webglFailed]);

  // Trigger immediate frame refresh whenever slider/mode/playing changes
  useEffect(() => {
    runtimeRef.current?.requestRender();
  }, [param, mode, playing]);

  const computed = useMemo(
    () => computeHeroStageReadouts(stageId, param, mode),
    [stageId, param, mode],
  );

  return (
    <section
      className={`h3d-shell${compact ? ' h3d-compact' : ''}`}
      aria-label={`${spec.plateCode} ${spec.title}`}
      data-hero3d-stage={stageId}
    >
      {/* Top Monograph Philosophy & Thesis Header */}
      <div className="h3d-header">
        <div className="h3d-head-copy">
          <div className="h3d-kicker-row">
            <span className="h3d-plate-code">{spec.plateCode}</span>
            <span className="h3d-formula-tag">{spec.formulaLabel}</span>
          </div>
          <p className="h3d-philosophy">{spec.philosophy}</p>
        </div>

        <div className="h3d-head-tools">
          {legacyView && (
            <div className="h3d-mode-switch" role="tablist" aria-label="切换三维观测与平面解析视图">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === '3d'}
                className={viewMode === '3d' ? 'is-on' : ''}
                onClick={() => setViewMode('3d')}
              >
                3D 交互观测
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'legacy'}
                className={viewMode === 'legacy' ? 'is-on' : ''}
                onClick={() => setViewMode('legacy')}
              >
                {legacyLabel}
              </button>
            </div>
          )}

          {viewMode === '3d' && !webglFailed && (
            <>
              <button
                type="button"
                className="h3d-icon-btn"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? '暂停物理演化' : '继续物理演化'}
                title={playing ? '暂停演化' : '继续演化'}
              >
                {playing ? <Pause size={13} /> : <Play size={13} />}
              </button>
              <button
                type="button"
                className="h3d-icon-btn"
                onClick={() => runtimeRef.current?.resetCamera()}
                aria-label="重置三维视角"
                title="重置视角"
              >
                <RotateCcw size={13} />
              </button>
            </>
          )}
        </div>
      </div>

      {viewMode === 'legacy' && legacyView ? (
        <div className="h3d-legacy-host">{legacyView}</div>
      ) : (
        <>
          {/* Unobstructed Central 3D Viewport */}
          <div
            className="h3d-viewport-wrap"
            style={viewportHeight ? { height: viewportHeight } : undefined}
          >
            {webglFailed ? (
              <div className="h3d-fallback">
                <strong>{spec.title}</strong>
                <span>当前环境暂不支持 WebGL 三维加速，可切换至“{legacyLabel}”或刷新重试。</span>
              </div>
            ) : (
              <>
                <div ref={canvasHostRef} className="h3d-canvas-host" />
                <div className="h3d-status-strip">{computed.statusLine}</div>
                <div className="h3d-orbit-hint">拖拽 360° 旋转观测</div>
              </>
            )}
          </div>

          {/* Sleek Scientific Control & Tabular-Nums Readout Dock */}
          <div className="h3d-dock">
            <div className="h3d-controls-col">
              <div className="h3d-slider-row">
                <label className="h3d-slider-label" htmlFor={`h3d-range-${stageId}`}>
                  {spec.paramLabel}
                </label>
                <input
                  id={`h3d-range-${stageId}`}
                  type="range"
                  className="h3d-range"
                  min={spec.paramMin}
                  max={spec.paramMax}
                  step={spec.paramStep}
                  value={param}
                  onChange={(e) => setParam(parseFloat(e.target.value))}
                />
                <span className="h3d-slider-val">{spec.paramFormat(param, mode)}</span>
              </div>

              <div className="h3d-presets-row">
                {spec.modeLabels &&
                  spec.modeLabels.map((mLabel, mIdx) => (
                    <button
                      key={mLabel}
                      type="button"
                      className={`h3d-preset-btn${mode === mIdx ? ' is-active' : ''}`}
                      onClick={() => setMode(mIdx)}
                    >
                      {mLabel}
                    </button>
                  ))}

                {spec.presets.map((preset) => {
                  const active =
                    Math.abs(param - preset.param) <= spec.paramStep * 1.6 &&
                    (preset.mode === undefined || preset.mode === mode);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className={`h3d-preset-btn${active ? ' is-active' : ''}`}
                      onClick={() => {
                        setParam(preset.param);
                        if (preset.mode !== undefined) setMode(preset.mode);
                      }}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h3d-readouts-grid">
              {computed.readouts.map((r) => (
                <div key={r.label} className="h3d-readout-cell">
                  <span className="h3d-readout-label">{r.label}</span>
                  <div className="h3d-readout-val" data-accent={r.accent ?? 'cyan'}>
                    <span>{r.value}</span>
                    {r.unit && <span className="h3d-readout-unit">{r.unit}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
});
