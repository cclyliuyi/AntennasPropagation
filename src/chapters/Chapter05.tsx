import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import katex from 'katex';
import { Bookmark, Moon, Sun } from 'lucide-react';
import type { ActiveChapter } from '../data/bookCatalog.ts';
import { ALL_CHAPTER_REVIEW_BUNDLES } from '../data/unifiedBookReviewData.ts';
import { ChapterNavControl } from '../publication/ChapterNavControl.tsx';
import { usePublication } from '../publication/PublicationContext.tsx';
import { RichText } from '../components/RichText.tsx';
import {
  UnifiedKnowledgeGraph,
  ensureUnifiedReviewStyles,
} from '../components/UnifiedKnowledgeGraph.tsx';
import { ChapterMethodologyBridge } from '../components/ChapterMethodologyBridge.tsx';
import { UnifiedReviewCards } from '../components/UnifiedReviewCards.tsx';
import { splitInlineMath } from '../utils/inlineMath.ts';
import { normalizeGbTex } from '../utils/gbMathNormalize.ts';

interface Chapter05Props {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSelectChapter: (ch: ActiveChapter) => void;
}

const CH05_LINES = [
  { key: '1', label: '干涉', colorVar: 'var(--c-phase)' },
  { key: '2', label: '空间采样', colorVar: 'var(--c-geom)' },
  { key: '3', label: '能量守恒分析', colorVar: 'var(--c-beam)' },
] as const;

const CH05_SKIP_SELECTOR =
  '.katex, .katex-html, .katex-mathml, .inline-math, svg, canvas, script, style, noscript, code, pre, input, textarea, select, option, .topbar, [data-no-math="true"], [data-unified-kg], [data-unified-srs], [data-methodology-bridge]';

/**
 * Upgrade plain-text inline formulas inside the legacy static Chapter 5 iframe
 * to GB/T 3102.11-normalized KaTeX spans without touching existing `.katex` or React portal nodes.
 */
function upgradeCh05IframeMath(doc: Document, root: Node): void {
  if (!doc.getElementById('pub-inline-math-style')) {
    const style = doc.createElement('style');
    style.id = 'pub-inline-math-style';
    style.textContent = `
      .inline-math { display: inline; vertical-align: baseline; }
      .inline-math .katex { font-size: 1.02em; line-height: 1.1; }
      button .inline-math .katex,
      label .inline-math .katex,
      .tag .inline-math .katex { font-size: 0.98em; }
    `;
    doc.head?.appendChild(style);
  }

  const textNodes: Text[] = [];
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let cur: Node | null;
  while ((cur = walker.nextNode())) {
    const parent = cur.parentElement;
    if (!parent) continue;
    if (parent.closest(CH05_SKIP_SELECTOR)) continue;
    const raw = cur.nodeValue;
    if (!raw || raw.trim().length < 2) continue;
    textNodes.push(cur as Text);
  }

  for (const node of textNodes) {
    const raw = node.nodeValue ?? '';
    const segments = splitInlineMath(raw);
    if (!segments.some((s) => s.type === 'math')) continue;

    const frag = doc.createDocumentFragment();
    for (const seg of segments) {
      if (seg.type === 'text') {
        frag.appendChild(doc.createTextNode(seg.value));
      } else {
        const span = doc.createElement('span');
        span.className = 'inline-math';
        span.innerHTML = katex.renderToString(normalizeGbTex(seg.value), {
          displayMode: false,
          throwOnError: false,
          strict: false,
        });
        frag.appendChild(span);
      }
    }
    node.parentNode?.replaceChild(frag, node);
  }
}

export function Chapter05({ theme, onToggleTheme, onSelectChapter }: Chapter05Props) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const observerRef = useRef<MutationObserver | null>(null);
  const rafRef = useRef<number | null>(null);
  const {
    onReturnToBook,
    onOpenSearch,
    bookmarks,
    onToggleBookmark,
  } = usePublication();

  const [whereText, setWhereText] = useState('5.0 开篇');
  const [activeLine, setActiveLine] = useState<string>('');
  const [capsuleText, setCapsuleText] = useState<string>('');
  const [methodHost, setMethodHost] = useState<HTMLElement | null>(null);
  const [kgHost, setKgHost] = useState<HTMLElement | null>(null);
  const [srsHost, setSrsHost] = useState<HTMLElement | null>(null);

  const isBookmarked = bookmarks.includes(5);
  const ch05Bundle = ALL_CHAPTER_REVIEW_BUNDLES[5];

  useEffect(() => {
    return () => {
      observerRef.current?.disconnect();
      observerRef.current = null;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  // Sync theme down to Chapter 5 iframe whenever theme changes
  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage({ type: 'em-theme', theme }, '*');
    }
  }, [theme]);

  // Listen for navigation, search shortcut, and live reading metadata from Chapter 5
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (!ev.data || typeof ev.data !== 'object') return;
      const msg = ev.data as Record<string, unknown>;
      if (msg.type === 'em-ch05-meta') {
        if (typeof msg.where === 'string' && msg.where) setWhereText(msg.where);
        if (typeof msg.activeLine === 'string') setActiveLine(msg.activeLine);
        if (typeof msg.capsule === 'string') setCapsuleText(msg.capsule);
      } else if (msg.type === 'em-nav') {
        if (msg.target === 'book') {
          onReturnToBook('toc');
        } else if (
          typeof msg.target === 'number' &&
          Number.isInteger(msg.target) &&
          msg.target >= 1 &&
          msg.target <= 12
        ) {
          onSelectChapter(msg.target as ActiveChapter);
        }
      } else if (msg.type === 'em-open-search') {
        onOpenSearch();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onReturnToBook, onSelectChapter, onOpenSearch]);

  const handleNavigateCh05Section = useCallback((sec: string, sectionId?: string) => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    const clean = sec.replace(/^§\s*/, '').split('/')[0];
    const targetId = sectionId ?? (clean.startsWith('s') ? clean : `s${clean.replace('.', '-')}`);
    const el = doc.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleFrameLoad = () => {
    const win = iframeRef.current?.contentWindow;
    const doc = iframeRef.current?.contentDocument;
    if (win) {
      win.postMessage({ type: 'em-theme', theme }, '*');
    }
    if (!doc || !doc.body) return;

    // Inject unified Knowledge Graph, Review Cards & Methodology Studio styles into Chapter 5 iframe document
    ensureUnifiedReviewStyles(doc);
    setMethodHost(doc.getElementById('ch05-unified-method-root'));
    setKgHost(doc.getElementById('ch05-unified-kg-root'));
    setSrsHost(doc.getElementById('ch05-unified-srs-root'));

    observerRef.current?.disconnect();
    const target = doc.querySelector('main') ?? doc.body;

    const runUpgrade = () => {
      observerRef.current?.disconnect();
      try {
        upgradeCh05IframeMath(doc, target);
      } finally {
        observerRef.current?.observe(target, {
          childList: true,
          subtree: true,
          characterData: true,
        });
      }
    };

    const obs = new MutationObserver(() => {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        runUpgrade();
      });
    });
    observerRef.current = obs;

    // Initial pass after Ch05's inline boot script hydrates sandboxes/derivations
    runUpgrade();
    setTimeout(runUpgrade, 250);
  };

  return (
    <div className="ch05-host-shell">
      <header className="topbar">
        <span className="book">
          <b>天线与电波传播</b> · 第 5 章
        </span>
        <span className="where" aria-live="polite">
          <RichText text={whereText} />
        </span>

        <ChapterNavControl currentChapter={5} />

        <span className="sp" />

        <div className="lines" aria-label="本章三条核心脉络">
          {CH05_LINES.map((l) => (
            <span
              key={l.key}
              className={activeLine === l.key ? 'on' : ''}
              style={
                activeLine === l.key
                  ? { color: 'var(--c-ink)', fontWeight: 500 }
                  : undefined
              }
            >
              <i
                style={
                  activeLine === l.key
                    ? { background: l.colorVar }
                    : undefined
                }
              />
              {l.label}
            </span>
          ))}
        </div>

        {capsuleText && (
          <span className="ch05-capsule-chip" title="当前阵列参数胶囊">
            <RichText text={capsuleText} />
          </span>
        )}

        <div className="row" style={{ gap: 6, flexShrink: 0 }}>
          <button
            type="button"
            className="ibtn sm ghost"
            onClick={() => onToggleBookmark(5)}
            aria-label={isBookmarked ? '取消收藏第 5 章' : '收藏第 5 章'}
            title={isBookmarked ? '已收藏本章' : '收藏本章'}
          >
            <Bookmark
              size={14}
              fill={isBookmarked ? 'currentColor' : 'none'}
            />
            {isBookmarked ? '已藏' : '收藏'}
          </button>
          <button
            type="button"
            className="ibtn sm ghost"
            onClick={onToggleTheme}
            aria-label="切换浅色或深色主题"
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            {theme === 'dark' ? '浅色' : '深色'}
          </button>
        </div>
      </header>

      <iframe
        ref={iframeRef}
        src="/ch05/index.html"
        title="第 5 章 阵列天线：相控干涉与空间波束调控"
        className="ch05-embed-frame"
        onLoad={handleFrameLoad}
      />

      {methodHost &&
        createPortal(
          <ChapterMethodologyBridge
            chapter={5}
            onSelectChapter={onSelectChapter}
            onNavigateSection={handleNavigateCh05Section}
          />,
          methodHost
        )}

      {kgHost &&
        createPortal(
          <UnifiedKnowledgeGraph
            chapter={5}
            title={ch05Bundle.kgTitle}
            subtitle={ch05Bundle.kgSubtitle}
            lanes={ch05Bundle.lanes}
            nodes={ch05Bundle.nodes}
            edges={ch05Bundle.edges}
            defaultSelectedId={ch05Bundle.defaultSelectedId}
            onSelectChapter={onSelectChapter}
            onNavigateSection={handleNavigateCh05Section}
          />,
          kgHost
        )}

      {srsHost &&
        createPortal(
          <UnifiedReviewCards
            chapter={5}
            cards={ch05Bundle.cards}
            onNavigateSection={handleNavigateCh05Section}
          />,
          srsHost
        )}
    </div>
  );
}
