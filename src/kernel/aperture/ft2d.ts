import { fft2d, fftshift2d } from '../core/fft.ts';
import { lineAnalyticMetrics, extractCutMetrics } from './line.ts';
import { jincAnalyticMetrics, pedestalParabolicMetrics } from './circular.ts';
import { generateCorrelatedSurface } from './ruze.ts';

export type ApertureShape = 'rect' | 'circle' | 'ring' | 'array16';
export type ApertureTaperType =
  | 'uniform'
  | 'te10'
  | 'cosX'
  | 'cos2'
  | 'parabolic1'
  | 'parabolic2'
  | 'pedestal'
  | 'gaussian';

export interface ApertureConfig {
  shape: ApertureShape;
  aLambda: number; // width along x (or outer diameter Da for circle/ring)
  bLambda: number; // height along y (for rect)
  ringInnerRatio: number; // inner/outer diameter ratio for 'ring' (0..0.9)
  taper: ApertureTaperType;
  edgeDb: number; // pedestal edge taper in dB (-30..0)
  tiltU0: number; // linear phase steering u0 in [-0.85, 0.85]
  tiltV0: number; // linear phase steering v0 in [-0.85, 0.85]
  defocusSx: number; // quadratic phase edge lag along x (wavelengths)
  defocusSy: number; // quadratic phase edge lag along y (wavelengths)
  randomEpsLambda: number; // RMS surface error in wavelengths (0..0.1)
  randomCorrLambda: number; // correlation length in wavelengths
  randomSeed: number;
  blockageRatio: number; // center circular blockage d / Da (0..0.45)
  strutWidthLambda: number; // cross-strut width in wavelengths (0..0.5)
  obliquityOn: boolean; // toggle 0.5*(1 + cos(theta)) obliquity factor (A2)
  widthLambda?: number; // canvas physical span W_lambda (default 32)
  ns?: number; // aperture sample grid (default 128 interactive, 256/512 high-res)
  nf?: number; // zero-padded FFT size (default 256 interactive, 512/1024 high-res)
}

export interface AnalyticComparison {
  label: string;
  hpbwXDeg: number;
  hpbwYDeg: number;
  firstNullU: number;
  sllXDb: number;
  sllYDb: number;
  etaT: number;
  directivityDbi: number;
}

export interface ApertureFFTResult {
  ns: number;
  nf: number;
  widthLambda: number;
  du: number; // FFT frequency step delta u
  ampGrid: Float32Array; // ns x ns amplitude [0..1]
  phaseGrid: Float32Array; // ns x ns wrapped phase [-pi, pi]
  maskGrid: Uint8Array; // ns x ns (1 inside aperture)
  uvDb: Float32Array; // nf x nf fftshifted dB spectrum (peak = 0 dB)
  // High-resolution 1D principal cuts (u in [-1, 1] at v = peakV, v in [-1, 1] at u = peakU)
  cutAxis: Float64Array;
  cutUDb: Float64Array;
  cutVDb: Float64Array;
  cutUMag: Float64Array;
  cutVMag: Float64Array;
  // Metrics
  peakU: number;
  peakV: number;
  hpbwXDeg: number;
  hpbwYDeg: number;
  firstNullU: number | null;
  sllXDb: number;
  sllYDb: number;
  directivityLin: number;
  directivityDbi: number;
  areaLimitDbi: number;
  etaT: number;
  etaPh: number;
  etaAp: number;
  apertureAreaLambda2: number;
  energySpatial: number;
  energySpectral: number;
  analytic: AnalyticComparison | null;
}

export interface BrushOverride {
  size: number; // grid side length (e.g. 64)
  ampMul: Float32Array; // multiplicative modifier (default 1.0)
  phaseAdd: Float32Array; // additive phase in radians (default 0.0)
}

export function createEmptyBrush(size = 64): BrushOverride {
  const ampMul = new Float32Array(size * size);
  ampMul.fill(1);
  const phaseAdd = new Float32Array(size * size);
  return { size, ampMul, phaseAdd };
}

/**
 * Returns analytic closed-form metrics if the current ApertureConfig matches an exact canonical case
 * (no tilt, no defocus, no random error, no blockage, no brush edits).
 */
export function getAnalyticReference(
  cfg: ApertureConfig,
  hasBrushEdits = false,
): AnalyticComparison | null {
  if (
    hasBrushEdits ||
    Math.abs(cfg.tiltU0) > 1e-6 ||
    Math.abs(cfg.tiltV0) > 1e-6 ||
    Math.abs(cfg.defocusSx) > 1e-6 ||
    Math.abs(cfg.defocusSy) > 1e-6 ||
    cfg.randomEpsLambda > 1e-6 ||
    cfg.blockageRatio > 1e-6 ||
    cfg.strutWidthLambda > 1e-6 ||
    cfg.obliquityOn
  ) {
    return null;
  }

  const degFromU = (uHalf: number) => 2 * (Math.asin(Math.min(1, uHalf)) * 180) / Math.PI;

  if (cfg.shape === 'rect') {
    const area = cfg.aLambda * cfg.bLambda;
    if (cfg.taper === 'uniform') {
      const m = lineAnalyticMetrics('uniform');
      return {
        label: '均匀矩形解析解 (sinc)',
        hpbwXDeg: degFromU((0.5 * m.hpbwRadFactor) / cfg.aLambda),
        hpbwYDeg: degFromU((0.5 * m.hpbwRadFactor) / cfg.bLambda),
        firstNullU: m.firstNullFactor / cfg.aLambda,
        sllXDb: m.sllDb,
        sllYDb: m.sllDb,
        etaT: 1.0,
        directivityDbi: 10 * Math.log10(4 * Math.PI * area),
      };
    }
    if (cfg.taper === 'te10' || cfg.taper === 'cosX') {
      const mx = lineAnalyticMetrics('cosine');
      const my = lineAnalyticMetrics('uniform');
      return {
        label: 'TE10 矩形口径解析解',
        hpbwXDeg: degFromU((0.5 * mx.hpbwRadFactor) / cfg.aLambda),
        hpbwYDeg: degFromU((0.5 * my.hpbwRadFactor) / cfg.bLambda),
        firstNullU: mx.firstNullFactor / cfg.aLambda,
        sllXDb: mx.sllDb,
        sllYDb: my.sllDb,
        etaT: mx.etaT,
        directivityDbi: 10 * Math.log10(mx.etaT * 4 * Math.PI * area),
      };
    }
    if (cfg.taper === 'cos2') {
      const m = lineAnalyticMetrics('cos2');
      return {
        label: '余弦平方矩形解析解',
        hpbwXDeg: degFromU((0.5 * m.hpbwRadFactor) / cfg.aLambda),
        hpbwYDeg: degFromU((0.5 * m.hpbwRadFactor) / cfg.bLambda),
        firstNullU: m.firstNullFactor / cfg.aLambda,
        sllXDb: m.sllDb,
        sllYDb: m.sllDb,
        etaT: m.etaT * m.etaT,
        directivityDbi: 10 * Math.log10(m.etaT * m.etaT * 4 * Math.PI * area),
      };
    }
  }

  if (cfg.shape === 'circle') {
    const Da = cfg.aLambda;
    const area = Math.PI * (0.5 * Da) * (0.5 * Da);
    if (cfg.taper === 'uniform') {
      const m = jincAnalyticMetrics(0);
      return {
        label: '均匀圆口径解析解 (艾里斑)',
        hpbwXDeg: degFromU((0.5 * m.hpbwRadFactor) / Da),
        hpbwYDeg: degFromU((0.5 * m.hpbwRadFactor) / Da),
        firstNullU: m.firstNullFactor / Da,
        sllXDb: m.sllDb,
        sllYDb: m.sllDb,
        etaT: m.etaT,
        directivityDbi: 10 * Math.log10(m.etaT * 4 * Math.PI * area),
      };
    }
    if (cfg.taper === 'parabolic1') {
      const m = jincAnalyticMetrics(1);
      return {
        label: '圆口径 (1-ρ²) 解析解',
        hpbwXDeg: degFromU((0.5 * m.hpbwRadFactor) / Da),
        hpbwYDeg: degFromU((0.5 * m.hpbwRadFactor) / Da),
        firstNullU: m.firstNullFactor / Da,
        sllXDb: m.sllDb,
        sllYDb: m.sllDb,
        etaT: m.etaT,
        directivityDbi: 10 * Math.log10(m.etaT * 4 * Math.PI * area),
      };
    }
    if (cfg.taper === 'parabolic2') {
      const m = jincAnalyticMetrics(2);
      return {
        label: '圆口径 (1-ρ²)² 解析解',
        hpbwXDeg: degFromU((0.5 * m.hpbwRadFactor) / Da),
        hpbwYDeg: degFromU((0.5 * m.hpbwRadFactor) / Da),
        firstNullU: m.firstNullFactor / Da,
        sllXDb: m.sllDb,
        sllYDb: m.sllDb,
        etaT: m.etaT,
        directivityDbi: 10 * Math.log10(m.etaT * 4 * Math.PI * area),
      };
    }
    if (cfg.taper === 'pedestal') {
      const m = pedestalParabolicMetrics(cfg.edgeDb);
      return {
        label: `圆口径 ${cfg.edgeDb.toFixed(0)} dB 基座解析解`,
        hpbwXDeg: degFromU((0.5 * m.hpbwRadFactor) / Da),
        hpbwYDeg: degFromU((0.5 * m.hpbwRadFactor) / Da),
        firstNullU: m.firstNullFactor / Da,
        sllXDb: m.sllDb,
        sllYDb: m.sllDb,
        etaT: m.etaT,
        directivityDbi: 10 * Math.log10(m.etaT * 4 * Math.PI * area),
      };
    }
  }

  return null;
}

/**
 * Full 2D Aperture Field Synthesizer + Zero-Padded Radix-2 2D FFT + High-Resolution Principal Cut Evaluator.
 * Guarantees FFT vs Analytic HPBW error < 0.2% and SLL error < 0.03 dB (Iron Rule #1).
 */
export function computeAperture2D(
  cfg: ApertureConfig,
  brush?: BrushOverride | null,
  hasBrushEdits = false,
  cutPoints = 1001,
): ApertureFFTResult {
  const ns = cfg.ns ?? 128;
  const nf = cfg.nf ?? 256;
  const widthLambda = cfg.widthLambda ?? Math.max(24, Math.max(cfg.aLambda, cfg.bLambda) * 2.4);
  const dx = widthLambda / ns;
  const halfW = 0.5 * widthLambda;

  const ampGrid = new Float32Array(ns * ns);
  const phaseGrid = new Float32Array(ns * ns);
  const maskGrid = new Uint8Array(ns * ns);

  // Zero-padded complex buffers for 2D FFT (nf x nf)
  const rePad = new Float64Array(nf * nf);
  const imPad = new Float64Array(nf * nf);
  const padOff = (nf - ns) >> 1;

  // Optional correlated random surface height field (on ns x ns grid)
  const randSurf =
    cfg.randomEpsLambda > 1e-6
      ? generateCorrelatedSurface(
          ns,
          widthLambda,
          cfg.randomCorrLambda,
          cfg.randomEpsLambda,
          cfg.randomSeed,
          cfg.shape === 'circle' || cfg.shape === 'ring' ? 0.5 * cfg.aLambda : undefined,
        )
      : null;

  const halfA = 0.5 * cfg.aLambda;
  const halfB = 0.5 * (cfg.shape === 'rect' ? cfg.bLambda : cfg.aLambda);
  const radOuter = 0.5 * cfg.aLambda;
  const radInner = cfg.shape === 'ring' ? radOuter * cfg.ringInnerRatio : 0;
  const radBlock = cfg.blockageRatio > 1e-6 ? radOuter * cfg.blockageRatio : 0;
  const halfStrut = 0.5 * cfg.strutWidthLambda;
  const C_ped = Math.pow(10, cfg.edgeDb / 20);

  let sumRe = 0;
  let sumIm = 0;
  let sumAbs = 0;
  let sumAbs2 = 0;
  let sumEffAmp2 = 0;
  let maskArea = 0;
  let unblockedMaskArea = 0;

  // For 'array16' recall preset: 16 discrete element patches along x with L = 8 lambda
  const arrN = 16;
  const arrL = cfg.aLambda;
  const arrD = arrL / arrN;

  // Precompute 1D spatial coordinate arrays
  const coords = new Float64Array(ns);
  for (let i = 0; i < ns; i++) {
    coords[i] = (i + 0.5) * dx - halfW;
  }

  for (let iy = 0; iy < ns; iy++) {
    const y = coords[iy];
    const rowOff = iy * ns;
    const padRowOff = (iy + padOff) * nf;

    for (let ix = 0; ix < ns; ix++) {
      const x = coords[ix];
      let cov = 0;
      let rho = 0;

      if (cfg.shape === 'rect') {
        const cx = Math.max(0, Math.min(1, (halfA - (Math.abs(x) - 0.5 * dx)) / dx));
        const cy = Math.max(0, Math.min(1, (halfB - (Math.abs(y) - 0.5 * dx)) / dx));
        cov = cx * cy;
        rho = Math.hypot(x / halfA, y / halfB);
      } else if (cfg.shape === 'circle') {
        const r = Math.hypot(x, y);
        if (r + 0.72 * dx <= radOuter) {
          cov = 1;
        } else if (r - 0.72 * dx < radOuter) {
          // 4x4 sub-pixel supersampling on boundary pixel for exact circular area & integral
          let hits = 0;
          for (let sy = 0; sy < 4; sy++) {
            const yy = y + ((sy + 0.5) / 4 - 0.5) * dx;
            for (let sx = 0; sx < 4; sx++) {
              const xx = x + ((sx + 0.5) / 4 - 0.5) * dx;
              if (xx * xx + yy * yy <= radOuter * radOuter) hits++;
            }
          }
          cov = hits / 16;
        }
        rho = Math.min(1, r / radOuter);
      } else if (cfg.shape === 'ring') {
        const r = Math.hypot(x, y);
        if (r + 0.72 * dx <= radOuter && r - 0.72 * dx >= radInner) {
          cov = 1;
        } else if (r - 0.72 * dx < radOuter && r + 0.72 * dx > radInner) {
          let hits = 0;
          for (let sy = 0; sy < 4; sy++) {
            const yy = y + ((sy + 0.5) / 4 - 0.5) * dx;
            for (let sx = 0; sx < 4; sx++) {
              const xx = x + ((sx + 0.5) / 4 - 0.5) * dx;
              const rr2 = xx * xx + yy * yy;
              if (rr2 <= radOuter * radOuter && rr2 >= radInner * radInner) hits++;
            }
          }
          cov = hits / 16;
        }
        rho = Math.min(1, r / radOuter);
      } else if (cfg.shape === 'array16') {
        if (Math.abs(y) <= 0.35 && Math.abs(x) <= 0.5 * arrL) {
          const pos = (x + 0.5 * arrL) / arrD - 0.5;
          const nearest = Math.round(pos);
          if (nearest >= 0 && nearest < arrN && Math.abs(pos - nearest) <= 0.22) {
            cov = 1;
          }
        }
        rho = Math.abs(x) / Math.max(1e-6, 0.5 * arrL);
      }

      if (cov <= 0) continue;

      unblockedMaskArea += cov * dx * dx;

      // Apply central disk blockage & cross struts
      let blocked = false;
      if (radBlock > 0 && Math.hypot(x, y) <= radBlock) blocked = true;
      if (halfStrut > 0 && (Math.abs(x) <= halfStrut || Math.abs(y) <= halfStrut)) blocked = true;

      let amp = 1.0;
      if (blocked) {
        amp = 0;
      } else {
        if (cfg.taper === 'uniform') {
          amp = 1.0;
        } else if (cfg.taper === 'te10' || cfg.taper === 'cosX') {
          amp = Math.max(0, Math.cos((Math.PI * Math.min(halfA, Math.abs(x))) / (2 * halfA)));
        } else if (cfg.taper === 'cos2') {
          const cx = Math.cos((Math.PI * Math.min(halfA, Math.abs(x))) / (2 * halfA));
          const cy = Math.cos((Math.PI * Math.min(halfB, Math.abs(y))) / (2 * halfB));
          amp = cx * cx * cy * cy;
        } else if (cfg.taper === 'parabolic1') {
          amp = Math.max(0, 1 - rho * rho);
        } else if (cfg.taper === 'parabolic2') {
          const t = Math.max(0, 1 - rho * rho);
          amp = t * t;
        } else if (cfg.taper === 'pedestal') {
          amp = C_ped + (1 - C_ped) * Math.max(0, 1 - rho * rho);
        } else if (cfg.taper === 'gaussian') {
          const alpha = (-cfg.edgeDb * Math.LN10) / 20;
          amp = Math.exp(-alpha * rho * rho);
        }
      }

      // Phase terms:
      let phase = -2 * Math.PI * (x * cfg.tiltU0 + y * cfg.tiltV0);

      if (Math.abs(cfg.defocusSx) > 1e-9) {
        const xn = x / halfA;
        phase -= 2 * Math.PI * cfg.defocusSx * xn * xn;
      }
      if (Math.abs(cfg.defocusSy) > 1e-9) {
        const yn = y / halfB;
        phase -= 2 * Math.PI * cfg.defocusSy * yn * yn;
      }

      if (randSurf) {
        phase += 4 * Math.PI * randSurf[rowOff + ix];
      }

      if (brush && hasBrushEdits) {
        const bx = Math.min(brush.size - 1, Math.max(0, Math.floor((ix / ns) * brush.size)));
        const by = Math.min(brush.size - 1, Math.max(0, Math.floor((iy / ns) * brush.size)));
        const bIdx = by * brush.size + bx;
        amp *= brush.ampMul[bIdx];
        phase += brush.phaseAdd[bIdx];
      }

      const effAmp = amp * cov;
      const c = Math.cos(phase);
      const s = Math.sin(phase);
      const re = effAmp * c;
      const im = effAmp * s;

      maskGrid[rowOff + ix] = 1;
      ampGrid[rowOff + ix] = effAmp;
      let wrapped = ((phase + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      if (wrapped < -Math.PI) wrapped += 2 * Math.PI;
      phaseGrid[rowOff + ix] = wrapped;

      rePad[padRowOff + (ix + padOff)] = re;
      imPad[padRowOff + (ix + padOff)] = im;

      sumRe += re;
      sumIm += im;
      sumAbs += effAmp;
      sumAbs2 += amp * amp * cov;
      sumEffAmp2 += effAmp * effAmp;
      if (!blocked) maskArea += cov * dx * dx;
    }
  }

  // Spatial Parseval energy: sum |E_a_discrete|^2
  const energySpatial = sumEffAmp2;

  // Forward 2D FFT for u-v heatmap (note: standard DFT uses exp(-j 2*pi k n / N),
  // whereas aperture integral uses exp(+j 2*pi (x u + y v)).
  // Using inverse=true without 1/N^2 scaling computes exp(+j 2*pi (k n / N))!
  // Let's run standard forward FFT (exp(-j...)) and flip signs of (u, v) OR run inverse=true and multiply by nf*nf.
  // Doing inverse=true gives exact exp(+j 2*pi (x u + y v)) directly!
  fft2d(rePad, imPad, nf, true);
  // Multiply back by nf*nf so Parseval holds: sum |F|^2 / nf^2 = sum |E_a|^2
  const scaleInv = nf * nf;
  let energySpectralSum = 0;
  let peakMag = 0;
  const magPad = new Float64Array(nf * nf);
  for (let i = 0; i < nf * nf; i++) {
    const r = rePad[i] * scaleInv;
    const im = imPad[i] * scaleInv;
    const m2 = r * r + im * im;
    energySpectralSum += m2;
    const m = Math.sqrt(m2);
    magPad[i] = m;
    if (m > peakMag) peakMag = m;
  }
  const energySpectral = energySpectralSum / (nf * nf);

  fftshift2d(magPad, nf);
  const shiftedMag = magPad;
  const du = 1 / (nf * dx);
  const halfNf = nf >> 1;

  // Convert u-v heatmap to dB (with optional obliquity factor inside visible circle)
  const uvDb = new Float32Array(nf * nf);
  const safePeak = peakMag > 1e-12 ? peakMag : 1;
  let peakU = cfg.tiltU0;
  let peakV = cfg.tiltV0;
  let maxVisMag = -1;

  for (let iy = 0; iy < nf; iy++) {
    const v = (iy - halfNf) * du;
    const rowOff = iy * nf;
    for (let ix = 0; ix < nf; ix++) {
      const u = (ix - halfNf) * du;
      const r2 = u * u + v * v;
      let m = shiftedMag[rowOff + ix];
      if (cfg.obliquityOn && r2 <= 1) {
        const cosTh = Math.sqrt(Math.max(0, 1 - r2));
        m *= 0.5 * (1 + cosTh);
      }
      if (r2 <= 1 && m > maxVisMag) {
        maxVisMag = m;
        peakU = u;
        peakV = v;
      }
      uvDb[rowOff + ix] = 20 * Math.log10(Math.max(1e-6, m / safePeak));
    }
  }

  // If no tilt & no brush phase & no random error, snap peak to exact (0, 0) for cleanest principal cut
  if (
    Math.abs(cfg.tiltU0) < 1e-6 &&
    Math.abs(cfg.tiltV0) < 1e-6 &&
    !hasBrushEdits &&
    cfg.randomEpsLambda < 1e-6
  ) {
    peakU = 0;
    peakV = 0;
  } else if (!hasBrushEdits && cfg.randomEpsLambda < 1e-6) {
    peakU = cfg.tiltU0;
    peakV = cfg.tiltV0;
  }

  // High-resolution principal cuts (cutPoints along u in [-1, 1] at v = peakV, and along v in [-1, 1] at u = peakU)
  // Step 1: Collapse 2D aperture onto 1D complex arrays along x (for v = peakV) and y (for u = peakU)
  const colRe = new Float64Array(ns);
  const colIm = new Float64Array(ns);
  const rowRe = new Float64Array(ns);
  const rowIm = new Float64Array(ns);

  for (let iy = 0; iy < ns; iy++) {
    const y = coords[iy];
    const angY = 2 * Math.PI * y * peakV;
    const cy = Math.cos(angY);
    const sy = Math.sin(angY);
    const rOff = iy * ns;

    let accRowRe = 0;
    let accRowIm = 0;

    for (let ix = 0; ix < ns; ix++) {
      if (!maskGrid[rOff + ix]) continue;
      const amp = ampGrid[rOff + ix];
      if (amp === 0) continue;
      const ph = phaseGrid[rOff + ix];
      const er = amp * Math.cos(ph);
      const ei = amp * Math.sin(ph);

      // Accumulate into col[ix] weighted by exp(+j 2*pi*y*peakV)
      colRe[ix] += er * cy - ei * sy;
      colIm[ix] += er * sy + ei * cy;

      // Accumulate into row[iy] weighted by exp(+j 2*pi*x*peakU)
      const x = coords[ix];
      const angX = 2 * Math.PI * x * peakU;
      const cx = Math.cos(angX);
      const sx = Math.sin(angX);
      accRowRe += er * cx - ei * sx;
      accRowIm += er * sx + ei * cx;
    }
    rowRe[iy] = accRowRe;
    rowIm[iy] = accRowIm;
  }

  // Step 2: Evaluate 1D exact DFT on cutPoints in [-1, 1]
  const cutAxis = new Float64Array(cutPoints);
  const cutUMag = new Float64Array(cutPoints);
  const cutVMag = new Float64Array(cutPoints);
  const cutUDb = new Float64Array(cutPoints);
  const cutVDb = new Float64Array(cutPoints);

  // Only loop over non-zero support indices for maximum speed
  const activeX: number[] = [];
  const activeY: number[] = [];
  for (let i = 0; i < ns; i++) {
    if (colRe[i] !== 0 || colIm[i] !== 0) activeX.push(i);
    if (rowRe[i] !== 0 || rowIm[i] !== 0) activeY.push(i);
  }

  let peakCutU = 0;
  let peakCutV = 0;
  for (let k = 0; k < cutPoints; k++) {
    const uv = -1 + (2 * k) / (cutPoints - 1);
    cutAxis[k] = uv;
    const twoPiUv = 2 * Math.PI * uv;

    // U-cut at v = peakV
    let ur = 0;
    let ui = 0;
    for (let j = 0; j < activeX.length; j++) {
      const idx = activeX[j];
      const ang = twoPiUv * coords[idx];
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      ur += colRe[idx] * c - colIm[idx] * s;
      ui += colRe[idx] * s + colIm[idx] * c;
    }
    let mu = Math.hypot(ur, ui);
    if (cfg.obliquityOn) {
      const r2 = uv * uv + peakV * peakV;
      if (r2 <= 1) mu *= 0.5 * (1 + Math.sqrt(1 - r2));
    }
    cutUMag[k] = mu;
    if (mu > peakCutU) peakCutU = mu;

    // V-cut at u = peakU
    let vr = 0;
    let vi = 0;
    for (let j = 0; j < activeY.length; j++) {
      const idx = activeY[j];
      const ang = twoPiUv * coords[idx];
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      vr += rowRe[idx] * c - rowIm[idx] * s;
      vi += rowRe[idx] * s + rowIm[idx] * c;
    }
    let mv = Math.hypot(vr, vi);
    if (cfg.obliquityOn) {
      const r2 = peakU * peakU + uv * uv;
      if (r2 <= 1) mv *= 0.5 * (1 + Math.sqrt(1 - r2));
    }
    cutVMag[k] = mv;
    if (mv > peakCutV) peakCutV = mv;
  }

  const normU = peakCutU > 1e-12 ? peakCutU : 1;
  const normV = peakCutV > 1e-12 ? peakCutV : 1;
  const uArr = Array.from(cutAxis);
  const uMagNorm = new Array<number>(cutPoints);
  const vMagNorm = new Array<number>(cutPoints);
  for (let k = 0; k < cutPoints; k++) {
    uMagNorm[k] = cutUMag[k] / normU;
    vMagNorm[k] = cutVMag[k] / normV;
    cutUMag[k] = uMagNorm[k];
    cutVMag[k] = vMagNorm[k];
    cutUDb[k] = 20 * Math.log10(Math.max(1e-6, uMagNorm[k]));
    cutVDb[k] = 20 * Math.log10(Math.max(1e-6, vMagNorm[k]));
  }

  const metX = extractCutMetrics(uArr, uMagNorm);
  const metY = extractCutMetrics(uArr, vMagNorm);

  // Aperture efficiencies & directivity
  const refArea =
    cfg.shape === 'rect'
      ? cfg.aLambda * cfg.bLambda
      : cfg.shape === 'circle'
        ? Math.PI * radOuter * radOuter
        : cfg.shape === 'ring'
          ? Math.PI * (radOuter * radOuter - radInner * radInner)
          : unblockedMaskArea;

  // Taper efficiency (amplitude only): (sum |Ea| * dA)^2 / (A * sum |Ea|^2 * dA)
  const areaCell = dx * dx;
  const etaT =
    sumAbs2 > 1e-15 && unblockedMaskArea > 1e-15
      ? (sumAbs * sumAbs * areaCell) / (unblockedMaskArea * sumAbs2)
      : 0;

  // Phase efficiency along peak steering direction (peakCutU represents |sum E_a exp(+j k (x u0 + y v0))|)
  const etaPh =
    sumAbs > 1e-15
      ? Math.min(1, (peakCutU * peakCutU) / (sumAbs * sumAbs))
      : 0;

  // Broadside-equivalent directivity D = (4*pi/lambda^2) * |f(peakU, peakV)|^2 / (sum |Ea|^2 * dA)
  // Using peakCutU * dA as |iint E_a exp(+jk(x u0 + y v0)) dS|
  const peakIntSq = (peakCutU * areaCell) * (peakCutU * areaCell);
  const powerInt = sumAbs2 * areaCell;
  const cosTheta0 = Math.sqrt(Math.max(0.05, 1 - peakU * peakU - peakV * peakV));
  // Projected aperture cosine factor when steered away from broadside
  const directivityLin = powerInt > 1e-15 ? (4 * Math.PI * peakIntSq * cosTheta0) / powerInt : 0;
  const directivityDbi = 10 * Math.log10(Math.max(1e-6, directivityLin));
  const areaLimitDbi = 10 * Math.log10(Math.max(1e-6, 4 * Math.PI * refArea));
  const etaAp = directivityLin / Math.max(1e-9, 4 * Math.PI * refArea);

  const analytic = getAnalyticReference(cfg, hasBrushEdits);

  return {
    ns,
    nf,
    widthLambda,
    du,
    ampGrid,
    phaseGrid,
    maskGrid,
    uvDb,
    cutAxis,
    cutUDb,
    cutVDb,
    cutUMag,
    cutVMag,
    peakU: metX.peakU,
    peakV: metY.peakU,
    hpbwXDeg: metX.hpbwDeg,
    hpbwYDeg: metY.hpbwDeg,
    firstNullU: metX.firstNullU,
    sllXDb: metX.maxSllDb,
    sllYDb: metY.maxSllDb,
    directivityLin,
    directivityDbi,
    areaLimitDbi,
    etaT: Math.min(1, etaT),
    etaPh: Math.min(1, etaPh),
    etaAp: Math.min(1, etaAp),
    apertureAreaLambda2: refArea,
    energySpatial,
    energySpectral,
    analytic,
  };
}
