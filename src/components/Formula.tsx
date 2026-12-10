import katex from 'katex';
import { useMemo } from 'react';
import { normalizeGbTex } from '../utils/gbMathNormalize.ts';
import { expandAndAnnotateFormula } from '../utils/formulaSymbols.ts';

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

export function Formula({
  tex,
  display = false,
  className,
  annotateSymbols = false,
}: FormulaProps) {
  const html = useMemo(() => {
    try {
      const normalized = normalizeGbTex(tex);
      const expanded = expandAndAnnotateFormula(normalized, annotateSymbols);
      return katex.renderToString(expanded, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: (ctx) => ctx.command === '\\htmlClass' || ctx.command === '\\htmlData',
      });
    } catch {
      return tex;
    }
  }, [tex, display, annotateSymbols]);

  if (display) {
    return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
