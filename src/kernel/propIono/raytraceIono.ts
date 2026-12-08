/**
 * Spherical Stratified Ionosphere RK4 Ray Tracer
 * Reference: Davies "Ionospheric Radio", Budden, Chapter 11 Spec §0.1 Iron Rule #1, §8 S3, §9.2, Appendix A G-06/G-07
 *
 * Differential equations in spherical coordinates (r, theta, beta) with arc length s:
 *   dr/ds     = sin(beta)
 *   dtheta/ds = cos(beta) / r
 *   dbeta/ds  = cos(beta) * (1/r + (1/n) * (dn/dr))
 * Bouguer invariant monitored along every step: B = n * r * cos(beta) = const (relative drift < 1e-4).
 */

import { ChapmanLayerParams, ProfileLUT, sampleProfileLUT } from './chapman.ts';
import { FP2_COEFF, plasmaFreqMhz } from './plasma.ts';
import { R_EARTH_KM } from './muf.ts';
import { findReflectionHeightKm } from './ionogram.ts';

export interface RayPoint {
  sKm: number;      // ground arc distance a * theta (km)
  hKm: number;      // altitude r - a (km)
  n: number;        // local refractive index
  betaDeg: number;  // local angle above horizontal
  hop: number;      // 1-indexed hop number
}

export interface RayTraceOptions {
  hops?: number;             // 1..3 (default 1)
  maxPoints?: number;        // downsampled point budget for UI (default 240)
  hEscapeKm?: number;        // default 1400 km
  ionosphereBaseKm?: number; // below this height use coarse free-space step (default 55 km)
  coarseStepKm?: number;     // default 2.0 km
  fineStepKm?: number;       // default 0.25 km
}

export interface RayTraceResult {
  freqMhz: number;
  launchElevDeg: number;
  landingElevDeg: number;
  returned: boolean;
  hopsCompleted: number;
  groundRangeKm: number;
  singleHopRangeKm: number;
  apogeeKm: number;
  groupPathKm: number;
  geometricPathKm: number;
  maxBouguerDrift: number;
  points: RayPoint[];
}

export interface SkipDistanceResult {
  freqMhz: number;
  foPeakMhz: number;
  hasSkipZone: boolean;
  skipKm: number;
  skipElevDeg: number;
  critElevDeg: number;       // highest elevation angle that still returns (deg)
  maxSingleHopKm: number;
  curve: Array<{
    elevDeg: number;
    returned: boolean;
    groundRangeKm: number;
    apogeeKm: number;
  }>;
}

export interface TargetElevationSolution {
  targetKm: number;
  reachable: boolean;
  lowRayElevDeg: number | null;
  highRayElevDeg: number | null;
  lowRayApogeeKm: number | null;
  highRayApogeeKm: number | null;
}

function evalMedium(
  lut: ProfileLUT,
  fHz2: number,
  rKm: number,
): { n: number; n2: number; dlnnDr: number } {
  const hKm = rKm - R_EARTH_KM;
  if (hKm <= 0 || hKm >= lut.hMaxKm) {
    return { n: 1, n2: 1, dlnnDr: 0 };
  }
  const { ne, dNedhKm } = sampleProfileLUT(lut, hKm);
  const X = (FP2_COEFF * ne) / fHz2;
  const n2 = 1 - X;
  if (n2 <= 1e-9) {
    return { n: 1e-5, n2: 1e-10, dlnnDr: 0 };
  }
  const n = Math.sqrt(n2);
  // n^2 = 1 - C*Ne => 2*n*(dn/dr) = -C*(dNe/dh) => (1/n)*(dn/dr) = -C*(dNe/dh) / (2 * n^2)
  const dlnnDr = -(FP2_COEFF * dNedhKm) / (2 * fHz2 * n2);
  return { n, n2, dlnnDr };
}

function derivs(
  lut: ProfileLUT,
  fHz2: number,
  r: number,
  beta: number,
): { dr: number; dtheta: number; dbeta: number; invN: number; n: number } {
  const sinB = Math.sin(beta);
  const cosB = Math.cos(beta);
  const { n, dlnnDr } = evalMedium(lut, fHz2, r);
  return {
    dr: sinB,
    dtheta: cosB / r,
    dbeta: cosB * (1 / r + dlnnDr),
    invN: 1 / Math.max(1e-4, n),
    n,
  };
}

function downsamplePoints(raw: RayPoint[], maxPoints: number): RayPoint[] {
  if (raw.length <= maxPoints) return raw;
  const out: RayPoint[] = [];
  const step = (raw.length - 1) / (maxPoints - 1);
  for (let i = 0; i < maxPoints; i++) {
    out.push(raw[Math.round(i * step)]);
  }
  return out;
}

/**
 * Trace a single ionospheric ray in spherical geometry using adaptive RK4.
 */
export function traceRay(
  freqMhz: number,
  elevDeg: number,
  lut: ProfileLUT,
  options: RayTraceOptions = {},
): RayTraceResult {
  const hops = Math.max(1, Math.min(3, Math.round(options.hops ?? 1)));
  const maxPoints = options.maxPoints ?? 240;
  const hEscapeKm = options.hEscapeKm ?? 1400;
  const ionoBaseKm = options.ionosphereBaseKm ?? 55;
  const coarseStepKm = options.coarseStepKm ?? 2.0;
  const fineStepKm = options.fineStepKm ?? 0.25;

  const clampedElev = Math.max(0.2, Math.min(90, elevDeg));
  const fHz = Math.max(0.05, freqMhz) * 1e6;
  const fHz2 = fHz * fHz;

  // Handle strictly vertical incidence cleanly (no lateral motion)
  if (clampedElev >= 89.95) {
    const penetrates = freqMhz >= lut.foPeakMhz;
    if (penetrates) {
      const pts: RayPoint[] = [];
      for (let h = 0; h <= hEscapeKm; h += 20) {
        const { n } = evalMedium(lut, fHz2, R_EARTH_KM + h);
        pts.push({ sKm: 0, hKm: h, n, betaDeg: 90, hop: 1 });
      }
      return {
        freqMhz,
        launchElevDeg: clampedElev,
        landingElevDeg: 90,
        returned: false,
        hopsCompleted: 0,
        groundRangeKm: 0,
        singleHopRangeKm: 0,
        apogeeKm: hEscapeKm,
        groupPathKm: hEscapeKm,
        geometricPathKm: hEscapeKm,
        maxBouguerDrift: 0,
        points: downsamplePoints(pts, maxPoints),
      };
    }
    // Find reflection height directly in LUT
    let hRef = lut.peakHeightKm;
    for (let i = 1; i < lut.ne.length; i++) {
      const fp = plasmaFreqMhz(lut.ne[i]);
      if (fp >= freqMhz) {
        const fpPrev = plasmaFreqMhz(lut.ne[i - 1]);
        const frac = fp > fpPrev ? (freqMhz - fpPrev) / (fp - fpPrev) : 0;
        hRef = (i - 1 + frac) * lut.stepKm;
        break;
      }
    }
    const pts: RayPoint[] = [];
    for (let h = 0; h <= hRef; h += Math.max(2, hRef / 40)) {
      const { n } = evalMedium(lut, fHz2, R_EARTH_KM + h);
      pts.push({ sKm: 0, hKm: h, n, betaDeg: 90, hop: 1 });
    }
    pts.push({ sKm: 0, hKm: hRef, n: 0, betaDeg: 0, hop: 1 });
    for (let h = hRef; h >= 0; h -= Math.max(2, hRef / 40)) {
      const { n } = evalMedium(lut, fHz2, R_EARTH_KM + h);
      pts.push({ sKm: 0, hKm: h, n, betaDeg: -90, hop: 1 });
    }
    return {
      freqMhz,
      launchElevDeg: clampedElev,
      landingElevDeg: clampedElev,
      returned: true,
      hopsCompleted: 1,
      groundRangeKm: 0,
      singleHopRangeKm: 0,
      apogeeKm: hRef,
      groupPathKm: 2 * hRef,
      geometricPathKm: 2 * hRef,
      maxBouguerDrift: 0,
      points: downsamplePoints(pts, maxPoints),
    };
  }

  let r = R_EARTH_KM;
  let theta = 0;
  let beta = (clampedElev * Math.PI) / 180;
  const B0 = R_EARTH_KM * Math.cos(beta);

  let groupPath = 0;
  let geomPath = 0;
  let apogee = 0;
  let maxDrift = 0;
  let returned = false;
  let hopsCompleted = 0;
  let singleHopRangeKm = 0;
  let landingElevDeg = clampedElev;

  const rawPoints: RayPoint[] = [{ sKm: 0, hKm: 0, n: 1, betaDeg: clampedElev, hop: 1 }];
  let distSinceSample = 0;

  const maxSteps = 22000 * hops;
  let currentHop = 1;

  for (let step = 0; step < maxSteps; step++) {
    const h = r - R_EARTH_KM;
    if (h > apogee) apogee = h;

    // Escape check
    if (h >= hEscapeKm) {
      returned = hopsCompleted > 0;
      break;
    }

    // Choose step size (use large free-space step below ionosphere or well above topside where Ne ~ 0)
    const med = evalMedium(lut, fHz2, r);
    const inFreeSpaceTop = beta > 0 && h > Math.max(550, lut.peakHeightKm + 260) && med.n > 0.999999;
    let ds = h < ionoBaseKm || inFreeSpaceTop ? coarseStepKm : fineStepKm;
    if (h >= ionoBaseKm && !inFreeSpaceTop) {
      if (med.n < 0.08) ds = Math.min(ds, 0.06);
      else if (med.n < 0.2) ds = Math.min(ds, 0.12);
      if (Math.abs(beta) < 0.08) ds = Math.min(ds, 0.12);
    }

    // RK4 stage 1..4
    const k1 = derivs(lut, fHz2, r, beta);
    if (Math.abs(k1.dbeta * ds) > 0.012 && ds > 0.02) {
      ds = Math.max(0.02, 0.012 / Math.abs(k1.dbeta));
    }

    const r2 = r + 0.5 * ds * k1.dr;
    const b2 = beta + 0.5 * ds * k1.dbeta;
    const k2 = derivs(lut, fHz2, r2, b2);

    const r3 = r + 0.5 * ds * k2.dr;
    const b3 = beta + 0.5 * ds * k2.dbeta;
    const k3 = derivs(lut, fHz2, r3, b3);

    const r4 = r + ds * k3.dr;
    const b4 = beta + ds * k3.dbeta;
    const k4 = derivs(lut, fHz2, r4, b4);

    const rNext = r + (ds / 6) * (k1.dr + 2 * k2.dr + 2 * k3.dr + k4.dr);
    const thNext = theta + (ds / 6) * (k1.dtheta + 2 * k2.dtheta + 2 * k3.dtheta + k4.dtheta);
    const bNext = beta + (ds / 6) * (k1.dbeta + 2 * k2.dbeta + 2 * k3.dbeta + k4.dbeta);
    const dGroup = (ds / 6) * (k1.invN + 2 * k2.invN + 2 * k3.invN + k4.invN);

    // Exact crossing at hEscapeKm via one shortened RK4 step
    const rEsc = R_EARTH_KM + hEscapeKm;
    if (rNext >= rEsc && r < rEsc) {
      const dsSub = ds * ((rEsc - r) / Math.max(1e-12, rNext - r));
      const s2 = derivs(lut, fHz2, r + 0.5 * dsSub * k1.dr, beta + 0.5 * dsSub * k1.dbeta);
      const s3 = derivs(lut, fHz2, r + 0.5 * dsSub * s2.dr, beta + 0.5 * dsSub * s2.dbeta);
      const s4 = derivs(lut, fHz2, r + dsSub * s3.dr, beta + dsSub * s3.dbeta);
      const thEsc = theta + (dsSub / 6) * (k1.dtheta + 2 * s2.dtheta + 2 * s3.dtheta + s4.dtheta);
      const bEsc = beta + (dsSub / 6) * (k1.dbeta + 2 * s2.dbeta + 2 * s3.dbeta + s4.dbeta);
      groupPath += (dsSub / 6) * (k1.invN + 2 * s2.invN + 2 * s3.invN + s4.invN);
      geomPath += dsSub;
      apogee = Math.max(apogee, hEscapeKm);
      rawPoints.push({
        sKm: R_EARTH_KM * thEsc,
        hKm: hEscapeKm,
        n: 1,
        betaDeg: (bEsc * 180) / Math.PI,
        hop: currentHop,
      });
      theta = thEsc;
      returned = hopsCompleted > 0;
      break;
    }

    // Check ground landing
    if (rNext <= R_EARTH_KM && bNext < 0) {
      const frac = (r - R_EARTH_KM) / Math.max(1e-12, r - rNext);
      const thLand = theta + frac * (thNext - theta);
      const bLand = beta + frac * (bNext - beta);
      groupPath += frac * dGroup;
      geomPath += frac * ds;
      landingElevDeg = Math.abs((bLand * 180) / Math.PI);
      hopsCompleted = currentHop;
      if (currentHop === 1) {
        singleHopRangeKm = R_EARTH_KM * thLand;
      }
      rawPoints.push({
        sKm: R_EARTH_KM * thLand,
        hKm: 0,
        n: 1,
        betaDeg: -landingElevDeg,
        hop: currentHop,
      });

      if (currentHop < hops) {
        currentHop += 1;
        r = R_EARTH_KM + 1e-4;
        theta = thLand;
        beta = Math.abs(bLand);
        distSinceSample = 0;
        continue;
      } else {
        theta = thLand;
        returned = true;
        break;
      }
    }

    r = rNext;
    theta = thNext;
    beta = bNext;
    groupPath += dGroup;
    geomPath += ds;
    distSinceSample += ds;

    if (B0 > 1e-3) {
      const { n: nNow } = evalMedium(lut, fHz2, r);
      const drift = Math.abs(nNow * r * Math.cos(beta) - B0) / B0;
      if (drift > maxDrift) maxDrift = drift;
    }

    if (distSinceSample >= 18) {
      const { n: nNow } = evalMedium(lut, fHz2, r);
      rawPoints.push({
        sKm: R_EARTH_KM * theta,
        hKm: Math.max(0, r - R_EARTH_KM),
        n: nNow,
        betaDeg: (beta * 180) / Math.PI,
        hop: currentHop,
      });
      distSinceSample = 0;
    }
  }

  return {
    freqMhz,
    launchElevDeg: clampedElev,
    landingElevDeg,
    returned,
    hopsCompleted,
    groundRangeKm: returned ? R_EARTH_KM * theta : 0,
    singleHopRangeKm,
    apogeeKm: apogee,
    groupPathKm: groupPath,
    geometricPathKm: geomPath,
    maxBouguerDrift: maxDrift,
    points: downsamplePoints(rawPoints, maxPoints),
  };
}

/**
 * Trace a fan of rays across an array of elevation angles.
 */
export function traceRayFan(
  freqMhz: number,
  elevationsDeg: number[],
  lut: ProfileLUT,
  options: RayTraceOptions = {},
): RayTraceResult[] {
  return elevationsDeg.map((el) => traceRay(freqMhz, el, lut, options));
}

/**
 * Compute skip distance, skip elevation, and critical (escape) elevation for a frequency on a profile LUT.
 * Scans elevation efficiently then refines minimum with golden-section search.
 */
export function skipDistance(
  freqMhz: number,
  lut: ProfileLUT,
  includeCurve = true,
): SkipDistanceResult {
  const foPeak = lut.foPeakMhz;
  const curve: SkipDistanceResult['curve'] = [];

  const coarseStepDeg = includeCurve ? 2 : 3;
  const opts: RayTraceOptions = { hops: 1, maxPoints: 8, fineStepKm: includeCurve ? 0.45 : 0.65, coarseStepKm: 4.0 };

  let minRange = Infinity;
  let minElev = 0;
  let maxRange = 0;
  let critElev = 0;
  let anyReturned = false;

  // Quick escape upper bound estimate via secant law to avoid tracing dozens of escaping high-elevation rays
  const maxCheckElev =
    freqMhz > foPeak * 1.01
      ? Math.min(89, Math.ceil(((Math.asin(Math.min(1, foPeak / freqMhz)) * 180) / Math.PI) + 14))
      : 89;

  for (let el = 1; el <= 89; el += coarseStepDeg) {
    if (!includeCurve && el > maxCheckElev && anyReturned) break;
    const res = traceRay(freqMhz, el, lut, opts);
    if (includeCurve) {
      curve.push({
        elevDeg: el,
        returned: res.returned,
        groundRangeKm: res.groundRangeKm,
        apogeeKm: res.apogeeKm,
      });
    }
    if (res.returned) {
      anyReturned = true;
      critElev = el;
      if (res.groundRangeKm < minRange) {
        minRange = res.groundRangeKm;
        minElev = el;
      }
      if (res.groundRangeKm > maxRange) {
        maxRange = res.groundRangeKm;
      }
    } else if (anyReturned && !includeCurve) {
      break;
    }
  }

  // If frequency is below critical frequency, even 90° returns -> no skip zone
  if (freqMhz < foPeak * 0.999) {
    const vert = traceRay(freqMhz, 90, lut, opts);
    if (includeCurve) {
      curve.push({ elevDeg: 90, returned: vert.returned, groundRangeKm: 0, apogeeKm: vert.apogeeKm });
    }
    return {
      freqMhz,
      foPeakMhz: foPeak,
      hasSkipZone: false,
      skipKm: 0,
      skipElevDeg: 90,
      critElevDeg: 90,
      maxSingleHopKm: maxRange,
      curve,
    };
  }

  if (!anyReturned) {
    // Check 0.5° grazing ray in case coarse step missed a very narrow band near horizon
    const r05 = traceRay(freqMhz, 0.5, lut, opts);
    if (!r05.returned) {
      return {
        freqMhz,
        foPeakMhz: foPeak,
        hasSkipZone: true,
        skipKm: Infinity,
        skipElevDeg: 0,
        critElevDeg: 0,
        maxSingleHopKm: 0,
        curve,
      };
    }
    anyReturned = true;
    critElev = 0.5;
    minElev = 0.5;
    minRange = r05.groundRangeKm;
    maxRange = r05.groundRangeKm;
  }

  // Refine critical escape elevation between critElev and critElev + coarseStepDeg
  let loC = critElev;
  let hiC = Math.min(90, critElev + coarseStepDeg);
  for (let iter = 0; iter < 9; iter++) {
    const mid = 0.5 * (loC + hiC);
    if (traceRay(freqMhz, mid, lut, opts).returned) {
      loC = mid;
    } else {
      hiC = mid;
    }
  }
  const refinedCritElev = loC;

  // Fine scan around minElev and up to refinedCritElev to catch narrow caustic trough
  const scanLo = Math.max(0.5, minElev - coarseStepDeg);
  const scanHi = Math.min(refinedCritElev - 0.05, Math.max(minElev + coarseStepDeg, refinedCritElev - 0.05));
  let bestEl = minElev;
  let bestR = minRange;
  const fineOpts: RayTraceOptions = { hops: 1, maxPoints: 8, fineStepKm: 0.35, coarseStepKm: 3.0 };
  for (let el = scanLo; el <= scanHi; el += 0.5) {
    const r = traceRay(freqMhz, el, lut, fineOpts);
    if (r.returned && r.groundRangeKm < bestR) {
      bestR = r.groundRangeKm;
      bestEl = el;
    }
  }

  // Golden-section search on [bestEl - 0.7, min(bestEl + 0.7, refinedCritElev - 0.02)]
  const gr = 0.6180339887498949;
  let a = Math.max(0.5, bestEl - 0.7);
  let b = Math.min(refinedCritElev - 0.02, bestEl + 0.7);
  if (b > a + 0.03) {
    let c = b - gr * (b - a);
    let d = a + gr * (b - a);
    let rc = traceRay(freqMhz, c, lut, fineOpts);
    let rd = traceRay(freqMhz, d, lut, fineOpts);
    let fc = rc.returned ? rc.groundRangeKm : Infinity;
    let fd = rd.returned ? rd.groundRangeKm : Infinity;
    for (let iter = 0; iter < 9; iter++) {
      if (fc < fd) {
        b = d;
        d = c;
        fd = fc;
        c = b - gr * (b - a);
        rc = traceRay(freqMhz, c, lut, fineOpts);
        fc = rc.returned ? rc.groundRangeKm : Infinity;
      } else {
        a = c;
        c = d;
        fc = fd;
        d = a + gr * (b - a);
        rd = traceRay(freqMhz, d, lut, fineOpts);
        fd = rd.returned ? rd.groundRangeKm : Infinity;
      }
    }
    const midEl = 0.5 * (a + b);
    const rMid = traceRay(freqMhz, midEl, lut, fineOpts);
    if (rMid.returned && rMid.groundRangeKm < bestR) {
      bestR = rMid.groundRangeKm;
      bestEl = midEl;
    }
  }

  return {
    freqMhz,
    foPeakMhz: foPeak,
    hasSkipZone: true,
    skipKm: bestR,
    skipElevDeg: bestEl,
    critElevDeg: refinedCritElev,
    maxSingleHopKm: maxRange,
    curve,
  };
}

/**
 * Find low-ray and high-ray elevation angles that land at targetKm for a given frequency.
 */
export function solveTargetElevations(
  freqMhz: number,
  targetKm: number,
  lut: ProfileLUT,
  skipInfo?: SkipDistanceResult,
): TargetElevationSolution {
  const sk = skipInfo ?? skipDistance(freqMhz, lut);
  if (sk.skipKm > targetKm + 1 || sk.maxSingleHopKm < targetKm - 1) {
    return {
      targetKm,
      reachable: false,
      lowRayElevDeg: null,
      highRayElevDeg: null,
      lowRayApogeeKm: null,
      highRayApogeeKm: null,
    };
  }

  const opts: RayTraceOptions = { hops: 1, maxPoints: 16, fineStepKm: 0.25 };

  // Low ray: lies in [0.5, skipElevDeg] where groundRange decreases monotonically from maxRange to skipKm
  let lowRayElevDeg: number | null = null;
  let lowRayApogeeKm: number | null = null;
  let lo = 0.5;
  let hi = Math.max(1, sk.skipElevDeg);
  const rLo = traceRay(freqMhz, lo, lut, opts);
  const rHi = traceRay(freqMhz, hi, lut, opts);
  if (rLo.returned && rHi.returned && rLo.groundRangeKm >= targetKm && rHi.groundRangeKm <= targetKm) {
    for (let i = 0; i < 16; i++) {
      const mid = 0.5 * (lo + hi);
      const rm = traceRay(freqMhz, mid, lut, opts);
      if (!rm.returned || rm.groundRangeKm < targetKm) {
        hi = mid;
      } else {
        lo = mid;
      }
    }
    lowRayElevDeg = 0.5 * (lo + hi);
    lowRayApogeeKm = traceRay(freqMhz, lowRayElevDeg, lut, opts).apogeeKm;
  }

  // High ray (Pedersen ray): lies in [skipElevDeg, critElevDeg - 0.02] where range increases with elevation
  let highRayElevDeg: number | null = null;
  let highRayApogeeKm: number | null = null;
  if (sk.hasSkipZone && sk.critElevDeg > sk.skipElevDeg + 0.1) {
    let hLo = sk.skipElevDeg;
    let hHi = sk.critElevDeg - 0.02;
    const rhHi = traceRay(freqMhz, hHi, lut, opts);
    if (rhHi.returned && rhHi.groundRangeKm >= targetKm) {
      for (let i = 0; i < 16; i++) {
        const mid = 0.5 * (hLo + hHi);
        const rm = traceRay(freqMhz, mid, lut, opts);
        if (!rm.returned || rm.groundRangeKm > targetKm) {
          hHi = mid;
        } else {
          hLo = mid;
        }
      }
      highRayElevDeg = 0.5 * (hLo + hHi);
      highRayApogeeKm = traceRay(freqMhz, highRayElevDeg, lut, opts).apogeeKm;
    }
  }

  return {
    targetKm,
    reachable: lowRayElevDeg !== null || highRayElevDeg !== null,
    lowRayElevDeg,
    highRayElevDeg,
    lowRayApogeeKm,
    highRayApogeeKm,
  };
}

/**
 * Ray-traced single-hop MUF for target ground distance dKm on profile LUT.
 * Bisects frequency to find highest f whose skipDistance <= targetKm (and maxSingleHopKm >= targetKm).
 */
export function mufRayTraced(
  targetKm: number,
  lut: ProfileLUT,
): { mufMhz: number; fotMhz: number; elevAtMufDeg: number; reachable: boolean } {
  const fo = lut.foPeakMhz;
  if (fo <= 0.05) {
    return { mufMhz: 0, fotMhz: 0, elevAtMufDeg: 0, reachable: false };
  }

  // Quick reachability check at f = fo * 1.02
  const baseSk = skipDistance(fo * 1.02, lut, false);
  if (baseSk.maxSingleHopKm < targetKm && targetKm > 3800) {
    return { mufMhz: 0, fotMhz: 0, elevAtMufDeg: 0, reachable: false };
  }

  let lo = fo * 0.98;
  let hi = fo * 4.0;

  const canReach = (f: number): { ok: boolean; elevDeg: number } => {
    const sk = skipDistance(f, lut, false);
    if (!sk.hasSkipZone) return { ok: sk.maxSingleHopKm >= targetKm, elevDeg: 45 };
    const ok = sk.skipKm <= targetKm + 2 && sk.maxSingleHopKm >= targetKm - 2;
    return { ok, elevDeg: sk.skipElevDeg };
  };

  // Shrink upper bracket if needed
  let bestElev = 15;
  for (let iter = 0; iter < 14; iter++) {
    const mid = 0.5 * (lo + hi);
    const check = canReach(mid);
    if (check.ok) {
      lo = mid;
      bestElev = check.elevDeg;
    } else {
      hi = mid;
    }
  }

  return {
    mufMhz: lo,
    fotMhz: 0.85 * lo,
    elevAtMufDeg: bestElev,
    reachable: true,
  };
}

/**
 * Flat-Earth oblique reflection true height (G-07 validation helper):
 * On a flat stratified ionosphere, sin(phi0) = cos(elev), so turning occurs at f_p(h_r) = f * sin(elev).
 */
export function flatEarthObliqueTurningHeightKm(
  freqMhz: number,
  elevDeg: number,
  layers: ChapmanLayerParams[],
  chiDeg = 0,
): number | null {
  const fVertEq = freqMhz * Math.sin((elevDeg * Math.PI) / 180);
  return findReflectionHeightKm(fVertEq, layers, chiDeg);
}
