import React, { useMemo } from 'react';
import { Formula } from './Formula.tsx';
import { splitInlineMath } from '../utils/inlineMath.ts';

interface RichTextProps {
  text: string | null | undefined;
  className?: string;
}

/**
 * Renders descriptive prose with inline formulas automatically typeset via KaTeX
 * (conforming to GB/T 3102.11 via Formula -> normalizeGbTex).
 */
export function RichText({ text, className }: RichTextProps) {
  const segments = useMemo(() => (text ? splitInlineMath(text) : []), [text]);

  if (!text) return null;
  if (segments.length === 1 && segments[0].type === 'text') {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }

  const content = segments.map((seg, idx) =>
    seg.type === 'math' ? (
      <Formula key={idx} tex={seg.value} className="inline-math" />
    ) : (
      <React.Fragment key={idx}>{seg.value}</React.Fragment>
    ),
  );

  return className ? <span className={className}>{content}</span> : <>{content}</>;
}

const SKIP_INTRINSIC_TAGS = new Set([
  'svg',
  'canvas',
  'code',
  'pre',
  'script',
  'style',
  'input',
  'select',
  'option',
  'textarea',
  'math',
]);

function hasInlineMath(text: string): boolean {
  const segs = splitInlineMath(text);
  return segs.some((s) => s.type === 'math');
}

function transformNode(node: React.ReactNode): React.ReactNode {
  if (typeof node === 'string') {
    if (!node.trim() || !hasInlineMath(node)) return node;
    return <RichText text={node} />;
  }
  if (node == null || typeof node === 'boolean' || typeof node === 'number') {
    return node;
  }
  if (Array.isArray(node)) {
    let changed = false;
    const out: React.ReactNode[] = [];
    let textBuf = '';
    let textPieces: Array<string | number> = [];

    const flushText = (keyIdx: number) => {
      if (textPieces.length === 0) return;
      if (textBuf.trim() && hasInlineMath(textBuf)) {
        out.push(<RichText key={`rt-${keyIdx}`} text={textBuf} />);
        changed = true;
      } else {
        for (const p of textPieces) out.push(p);
      }
      textBuf = '';
      textPieces = [];
    };

    for (let i = 0; i < node.length; i++) {
      const child = node[i];
      if (typeof child === 'string' || typeof child === 'number') {
        textBuf += String(child);
        textPieces.push(child);
      } else {
        flushText(i);
        const transformed = transformNode(child);
        if (transformed !== child) changed = true;
        if (React.isValidElement(transformed) && transformed.key == null) {
          out.push(React.cloneElement(transformed, { key: `el-${i}` }));
        } else {
          out.push(transformed);
        }
      }
    }
    flushText(node.length);
    return changed ? out : node;
  }
  if (React.isValidElement(node)) {
    const el = node as React.ReactElement<Record<string, unknown>>;
    const type = el.type;

    if (type === React.Fragment) {
      const children = el.props.children as React.ReactNode;
      if (children == null) return el;
      const next = transformNode(children);
      return next === children ? el : React.cloneElement(el, undefined, next);
    }

    if (typeof type !== 'string') {
      return el;
    }

    if (SKIP_INTRINSIC_TAGS.has(type)) {
      return el;
    }

    const props = el.props;
    if (
      props['data-no-math'] === 'true' ||
      props['data-no-math'] === true ||
      props.dangerouslySetInnerHTML != null
    ) {
      return el;
    }

    const children = props.children as React.ReactNode;
    if (children == null) return el;

    const next = transformNode(children);
    return next === children ? el : React.cloneElement(el, undefined, next);
  }

  return node;
}

interface MathProseProps {
  children: React.ReactNode;
}

/**
 * Declaratively transforms direct JSX text nodes inside intrinsic HTML elements
 * (`<p>`, `<h2>`, `<td>`, `<li>`, `<aside>`, `<div>`, `<span>`, etc.) to render
 * embedded formulas via KaTeX without touching React subcomponents, `<code>`, `<svg>`,
 * `<canvas>`, or elements with `data-no-math="true"`.
 */
export function MathProse({ children }: MathProseProps) {
  return <>{transformNode(children)}</>;
}
