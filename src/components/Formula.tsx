import katex from 'katex';
import { useMemo } from 'react';
import { normalizeGbTex } from '../utils/gbMathNormalize.ts';

interface FormulaProps {
  tex: string;
  display?: boolean;
  className?: string;
}

/**
 * Custom macro support for Spec DSL: \T{token}{expr}
 * Maps derivation highlight tags (lam, small, rr, off, thick, disp, t1, t2, t3)
 * and semantic tokens (geom, current, efield, hfield, phase, amp, beam, reactive, approx, warn)
 * to CSS classes .tk-*
 */
const TOKEN_MAP: Record<string, string> = {
  lam: 'geom',
  geom: 'geom',
  small: 'geom',
  rr: 'beam',
  beam: 'beam',
  off: 'current',
  thick: 'phase',
  current: 'current',
  disp: 'efield',
  efield: 'efield',
  hfield: 'hfield',
  phase: 'phase',
  amp: 'amp',
  t1: 'beam',
  t2: 'hfield',
  t3: 'reactive',
  reactive: 'reactive',
  approx: 'approx',
  warn: 'warn',
  // Chapter 6 derivation tokens
  J: 'current',
  M: 'hfield',
  s: 'phase',
  t: 'phase',
  es: 'amp',
  et: 'amp',
  // Chapter 7 derivation tokens
  ee: 'amp',
  dl: 'geom',
  // Chapter 8 derivation tokens
  H: 'beam',
  sv: 'amp',
  rho: 'amp',
  eta: 'amp',
  mu: 'amp',
  v: 'phase',
  e00: 'approx',
  e11: 'approx',
  // Chapter 9 derivation tokens
  h: 'geom',
  ae: 'geom',
  ke: 'geom',
  r: 'phase',
  eps: 'reactive',
  gh: 'amp',
  gv: 'amp',
  dbp: 'geom',
  nu: 'geom',
  A: 'amp',
  p: 'geom',
  medium: 'reactive',
  // Chapter 2 derivation tokens (Spec §0.1 & §3.2)
  rad: 'beam',
  ind: 'reactive',
  qs: 'reactive',
  gauge: 'phase',
  m: 'hfield',
  N: 'current',
  Avec: 'current',
  // Chapter 3 derivation tokens (Spec §3.3 & §7)
  om: 'geom',
  er: 'amp',
  ecd: 'amp',
  ar: 'geom',
  gt: 'beam',
  gr: 'beam',
  delta: 'phase',
  // Chapter 4 derivation tokens (Spec §7)
  Iz: 'current',
  same: 'ok',
  opp: 'warn',
  z12: 'reactive',
  refl: 'beam',
  dir: 'current',
  tau: 'geom',
};

function expandCustomTokens(tex: string): string {
  // Replace \T{name}{content} with \htmlClass{tk-mapped}{content}
  // Supports nested braces inside content
  let out = '';
  let i = 0;
  while (i < tex.length) {
    if (tex.startsWith('\\T{', i)) {
      const endTag = tex.indexOf('}', i + 3);
      if (endTag !== -1 && tex[endTag + 1] === '{') {
        const tag = tex.slice(i + 3, endTag).trim();
        let depth = 0;
        let j = endTag + 1;
        for (; j < tex.length; j++) {
          if (tex[j] === '{') depth++;
          else if (tex[j] === '}') {
            depth--;
            if (depth === 0) break;
          }
        }
        const inner = expandCustomTokens(tex.slice(endTag + 2, j));
        const cls = TOKEN_MAP[tag] ?? 'geom';
        out += `\\htmlClass{tk-${cls}}{${inner}}`;
        i = j + 1;
        continue;
      }
    }
    out += tex[i];
    i++;
  }
  return out;
}

export function Formula({ tex, display = false, className }: FormulaProps) {
  const html = useMemo(() => {
    try {
      const normalized = normalizeGbTex(tex);
      const expanded = expandCustomTokens(normalized);
      return katex.renderToString(expanded, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: (ctx) => ctx.command === '\\htmlClass',
      });
    } catch {
      return tex;
    }
  }, [tex, display]);

  if (display) {
    return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
