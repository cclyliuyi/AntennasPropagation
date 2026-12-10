import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';
import { normalizeGbTex } from './gbMathNormalize.ts';
import {
  FORMULA_SYMBOL_LEXICON,
  expandAndAnnotateFormula,
  lookupFormulaSymbol,
  resolveSymbolIdForToken,
} from './formulaSymbols.ts';

const KATEX_TRUST = (ctx: { command: string }) =>
  ctx.command === '\\htmlClass' || ctx.command === '\\htmlData';

test('Every lexicon entry has valid Chinese metadata and KaTeX-parseable symbolTex', () => {
  const entries = Object.values(FORMULA_SYMBOL_LEXICON);
  assert.ok(entries.length >= 100, `Expected >= 100 lexicon entries, got ${entries.length}`);

  for (const entry of entries) {
    assert.ok(entry.name.trim().length > 0, `Missing name for ${entry.id}`);
    assert.ok(entry.meaning.trim().length > 8, `Missing meaning for ${entry.id}`);
    const html = katex.renderToString(normalizeGbTex(entry.symbolTex), {
      displayMode: false,
      throwOnError: true,
      strict: false,
    });
    assert.ok(html.includes('katex'), `Failed rendering symbolTex for ${entry.id}`);
  }
});

test('Explicit \\T{tag}{expr} tokens resolve to accurate semantic IDs and emit data-sym attributes', () => {
  const tex = String.raw`\T{beam}{P_{\mathrm{rad}}}=\tfrac12|\T{current}{I}|^2\,\T{rr}{R_{\mathrm{rad}}}`;
  const expanded = expandAndAnnotateFormula(normalizeGbTex(tex), true);
  const html = katex.renderToString(expanded, {
    displayMode: true,
    throwOnError: true,
    strict: false,
    trust: KATEX_TRUST,
  });
  assert.ok(html.includes('data-sym="P_rad"'));
  assert.ok(html.includes('data-sym="I"'));
  assert.ok(html.includes('data-sym="R_rad"'));
  assert.ok(html.includes('fsym'));
  assert.equal(resolveSymbolIdForToken('current', 'a'), 'a_accel');
  assert.equal(lookupFormulaSymbol('R_rad').name, '辐射电阻');
});

test('Auto-annotation colorizes and annotates key variables and special functions in uncolored derivation steps', () => {
  const sample = String.raw`R_r=\frac{\eta_0}{2\pi}\Big\{C_E+\ln(kL)-\mathrm{Ci}(kL)+\tfrac12\sin(kL)\big[\mathrm{Si}(2kL)-2\,\mathrm{Si}(kL)\big]\Big\}`;
  const expanded = expandAndAnnotateFormula(normalizeGbTex(sample), true);
  const html = katex.renderToString(expanded, {
    displayMode: true,
    throwOnError: true,
    strict: false,
    trust: KATEX_TRUST,
  });
  for (const expectedSym of ['R_rad', 'eta_0', 'C_E', 'Ci_fn', 'Si_fn']) {
    assert.ok(
      html.includes(`data-sym="${expectedSym}"`),
      `Expected auto-annotated data-sym="${expectedSym}" in rendered HTML`,
    );
  }
});

test('Zero KaTeX parse errors across ALL derivation formulas in Ch01–Ch12 data files', () => {
  const dataDir = path.resolve(process.cwd(), 'src/data');
  const files = fs
    .readdirSync(dataDir)
    .filter((f) => /^ch\d+Data\.ts$/.test(f))
    .sort();

  let totalFormulas = 0;
  let annotatedFormulas = 0;

  for (const file of files) {
    const content = fs.readFileSync(path.join(dataDir, file), 'utf8');
    const derivIdx = content.indexOf('DERIVATIONS');
    if (derivIdx < 0) continue;
    const slice = content.slice(derivIdx);

    const re = /\btex:\s*(?:String\.raw`([^`]+)`|'((?:[^'\\]|\\.)*)')/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(slice)) !== null) {
      const rawTex =
        m[1] !== undefined
          ? m[1]
          : m[2].replace(/\\\\/g, '\\').replace(/\\'/g, "'");
      totalFormulas++;

      const expanded = expandAndAnnotateFormula(normalizeGbTex(rawTex), true);
      const html = katex.renderToString(expanded, {
        displayMode: true,
        throwOnError: true,
        strict: false,
        trust: KATEX_TRUST,
      });
      if (html.includes('data-sym=')) annotatedFormulas++;
    }
  }

  assert.ok(totalFormulas >= 400, `Expected >= 400 derivation formulas, found ${totalFormulas}`);
  const coverage = annotatedFormulas / totalFormulas;
  assert.ok(
    coverage >= 0.8,
    `Expected >= 80% of derivation formulas to have interactive colored symbols, got ${(coverage * 100).toFixed(1)}% (${annotatedFormulas}/${totalFormulas})`,
  );
});
