import katex from 'katex';
import { memo, useMemo } from 'react';
import { normalizeGbTex } from '../utils/gbMathNormalize.ts';
import { expandAndAnnotateFormula } from '../utils/formulaSymbols.ts';
import { getCachedInlineKatexHtml } from '../utils/inlineMath.ts';

interface FormulaProps {
  tex: string;
  display?: boolean;
  className?: string;
  /**
   * When true, automatically colorizes & annotates unambiguous EM variables and
   * special functions so readers can hover them for instant physical explanations.
   * Explicit \T{tag}{expr} tokens are ALWAYS interactive regardless of this flag.
   */
  annotateSymbols?: boolean;
}

const formulaHtmlCache = new Map<string, string>();
const MAX_FORMULA_CACHE = 8000;

function renderFormulaHtml(tex: string, display: boolean, annotateSymbols: boolean): string {
  const key = `${display ? '1' : '0'}|${annotateSymbols ? '1' : '0'}|${tex}`;
  const hit = formulaHtmlCache.get(key);
  if (hit !== undefined) return hit;

  // Reuse HTML already compiled during inlineMath validation when safe (no \T{...} tokens, inline mode)
  if (!display && !annotateSymbols && !tex.includes('\\T{')) {
    const precompiled = getCachedInlineKatexHtml(tex);
    if (precompiled !== undefined) {
      if (formulaHtmlCache.size >= MAX_FORMULA_CACHE) {
        let removed = 0;
        for (const k of formulaHtmlCache.keys()) {
          formulaHtmlCache.delete(k);
          if (++removed >= 1200) break;
        }
      }
      formulaHtmlCache.set(key, precompiled);
      return precompiled;
    }
  }

  let out: string;
  try {
    const normalized = normalizeGbTex(tex);
    const expanded = expandAndAnnotateFormula(normalized, annotateSymbols);
    out = katex.renderToString(expanded, {
      displayMode: display,
      throwOnError: false,
      strict: false,
      trust: (ctx) => ctx.command === '\\htmlClass' || ctx.command === '\\htmlData',
    });
  } catch {
    out = tex;
  }

  if (formulaHtmlCache.size >= MAX_FORMULA_CACHE) {
    let removed = 0;
    for (const k of formulaHtmlCache.keys()) {
      formulaHtmlCache.delete(k);
      if (++removed >= 1200) break;
    }
  }
  formulaHtmlCache.set(key, out);
  return out;
}

export const Formula = memo(function Formula({
  tex,
  display = false,
  className,
  annotateSymbols = false,
}: FormulaProps) {
  const html = useMemo(
    () => renderFormulaHtml(tex, display, annotateSymbols),
    [tex, display, annotateSymbols],
  );

  if (display) {
    return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
});
