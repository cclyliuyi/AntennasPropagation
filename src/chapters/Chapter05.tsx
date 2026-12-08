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
import { EngineeringCaseCard } from '../components/EngineeringCaseCard.tsx';
import { LabExportToolbar } from '../components/LabExportToolbar.tsx';
import {
  AntennaShowcasePlate,
  ensureAntennaPlateStyles,
} from '../components/AntennaShowcasePlate.tsx';
import { ENGINEERING_CASES } from '../data/engineeringCasesData.ts';
import { splitInlineMath } from '../utils/inlineMath.ts';
import { normalizeGbTex } from '../utils/gbMathNormalize.ts';

interface Chapter05Props {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSelectChapter: (ch: ActiveChapter, sectionNum?: string) => void;
  pendingSection?: string | null;
  onAnchorHandled?: () => void;
}

const CH05_LINES = [
  { key: '1', label: '干涉', colorVar: 'var(--c-phase)' },
  { key: '2', label: '空间采样', colorVar: 'var(--c-geom)' },
  { key: '3', label: '能量守恒分析', colorVar: 'var(--c-beam)' },
] as const;

const CH05_SKIP_SELECTOR =
  '.katex, .katex-html, .katex-mathml, .inline-math, svg, canvas, script, style, noscript, code, pre, input, textarea, select, option, .topbar, [data-no-math="true"], [data-unified-kg], [data-unified-srs], [data-methodology-bridge], [data-antenna-plate]';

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

export function Chapter05({
  theme,
  onToggleTheme,
  onSelectChapter,
  pendingSection,
  onAnchorHandled,
}: Chapter05Props) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const iframeReadyRef = useRef(false);
  const observerRef = useRef<MutationObserver | null>(null);
  const rafRef = useRef<number | null>(null);
  const {
    onReturnToBook,
    onOpenSearch,
    bookmarks,
    onToggleBookmark,
    studyTrack,
    presenterMode,
  } = usePublication();

  const [whereText, setWhereText] = useState('5.0 开篇');
  const [activeLine, setActiveLine] = useState<string>('');
  const [capsuleText, setCapsuleText] = useState<string>('');
  const [methodHost, setMethodHost] = useState<HTMLElement | null>(null);
  const [kgHost, setKgHost] = useState<HTMLElement | null>(null);
  const [srsHost, setSrsHost] = useState<HTMLElement | null>(null);
  const [antennaHost, setAntennaHost] = useState<HTMLElement | null>(null);
  const [iframeDoc, setIframeDoc] = useState<Document | null>(null);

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

  // Sync theme & studyTrack down to Chapter 5 iframe whenever they change
  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage({ type: 'em-theme', theme }, '*');
    }
  }, [theme]);

  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage({ type: 'em-study-track', studyTrack }, '*');
    }
  }, [studyTrack]);

  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    const doc = iframeRef.current?.contentDocument;
    if (doc?.documentElement) {
      doc.documentElement.dataset.presenter = presenterMode ? 'on' : 'off';
    }
    if (win) {
      win.postMessage({ type: 'em-presenter', enabled: presenterMode }, '*');
    }
  }, [presenterMode]);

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

  const dispatchCh05SectionJump = useCallback(
    (section: string) => {
      const win = iframeRef.current?.contentWindow;
      const doc = iframeRef.current?.contentDocument;
      if (win) {
        win.postMessage({ type: 'em-scroll-section', section }, '*');
      } else if (doc) {
        const clean = section.replace(/^§\s*/, '').split(/[\s–—\-/,]+/)[0] ?? '';
        const targetId = clean.startsWith('s') ? clean : `s${clean.replace('.', '-')}`;
        const el =
          doc.getElementById(targetId) ??
          doc.querySelector<HTMLElement>(`section[data-n="${clean}"]`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [],
  );

  // If iframe is already loaded and a new pendingSection arrives (e.g. Ctrl+K jump within Ch05)
  useEffect(() => {
    if (!pendingSection || !iframeReadyRef.current) return;
    const t = window.setTimeout(() => {
      dispatchCh05SectionJump(pendingSection);
      onAnchorHandled?.();
    }, 40);
    return () => window.clearTimeout(t);
  }, [pendingSection, dispatchCh05SectionJump, onAnchorHandled]);

  const handleNavigateCh05Section = useCallback((sec: string, sectionId?: string) => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    const clean = sec.replace(/^§\s*/, '').split('/')[0];
    const targetId = sectionId ?? (clean.startsWith('s') ? clean : `s${clean.replace('.', '-')}`);
    const el = doc.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el.classList.remove('anchor-flash');
      void el.offsetWidth;
      el.classList.add('anchor-flash');
      window.setTimeout(() => el.classList.remove('anchor-flash'), 1850);
    }
  }, []);

  const handleFrameLoad = () => {
    iframeReadyRef.current = true;
    const win = iframeRef.current?.contentWindow;
    const doc = iframeRef.current?.contentDocument;
    if (win) {
      win.postMessage({ type: 'em-theme', theme }, '*');
      win.postMessage({ type: 'em-study-track', studyTrack }, '*');
      win.postMessage({ type: 'em-presenter', enabled: presenterMode }, '*');
    }
    if (pendingSection) {
      window.setTimeout(() => {
        dispatchCh05SectionJump(pendingSection);
        onAnchorHandled?.();
      }, 120);
    }
    if (!doc || !doc.body) return;
    if (doc.documentElement) {
      doc.documentElement.dataset.presenter = presenterMode ? 'on' : 'off';
    }

    // Inject unified Knowledge Graph, Review Cards, Methodology Studio & Antenna Showcase styles into Chapter 5 iframe document
    ensureUnifiedReviewStyles(doc);
    ensureAntennaPlateStyles(doc);
    setIframeDoc(doc);
    setMethodHost(doc.getElementById('ch05-unified-method-root'));
    setKgHost(doc.getElementById('ch05-unified-kg-root'));
    setSrsHost(doc.getElementById('ch05-unified-srs-root'));
    setAntennaHost(doc.getElementById('ch05-antenna-gallery-root'));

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
          <>
            <LabExportToolbar
              report={{
                labId: 'ch05',
                chapterNum: 5,
                sectionLabel: '§5.11',
                labTitle: '均匀相控阵波束扫描与栅瓣抑制设计',
                scenarioName: capsuleText ? `当前阵列胶囊：${capsuleText}` : '16 元 X 波段（10 GHz）相控阵 30° 扫描',
                objective: '应用空间采样定理校核无栅瓣阵元间距上限，量化扫描角与加权窗函数对主瓣宽度和副瓣电平的联合影响。',
                formulaTex: '\\frac{d}{\\lambda} \\le \\frac{1}{1 + |\\sin\\theta_0|},\\qquad \\mathrm{AF}(u) = \\sum_{n=0}^{N-1} w_n \\mathrm{e}^{\\mathrm{j}2\\pi n (d/\\lambda)(u - u_0)}',
                parameters: [
                  { name: '阵元规模', symbolTex: 'N', value: '16', unit: '元' },
                  { name: '归一化间距', symbolTex: 'd/\\lambda', value: '0.50', unit: 'λ' },
                  { name: '最大扫描角', symbolTex: '\\theta_0', value: '30', unit: '°' },
                  { name: '工作频率', symbolTex: 'f', value: '10.0', unit: 'GHz' },
                ],
                metrics: [
                  { name: '无栅瓣间距上限', symbolTex: 'd_{\\max}/\\lambda', value: '0.667', unit: 'λ', status: 'pass', note: '当前 0.50λ 留有充足安全余量' },
                  { name: '均匀加权第一副瓣', symbolTex: '\\mathrm{SLL}', value: '−13.2', unit: 'dB', status: 'info', note: '采用汉宁/切比雪夫加权可进一步压低' },
                ],
                numericParams: { nElements: 16, dLambda: 0.5, scanDeg: 30, freqGhz: 10 },
                conclusionNotes: [
                  '为确保在 ±30° 扫描范围内可见空间不出现寄生栅瓣，阵元间距须严格满足 d/λ ≤ 1/(1 + |sin θ₀|) = 0.667。',
                  '幅度加权（泰勒/切比雪夫）压低副瓣必然伴随主瓣展宽与口径效率轻微下降，符合空域傅里叶不确定性权衡。',
                ],
              }}
            />
            <EngineeringCaseCard spec={ENGINEERING_CASES.E2} />
            <ChapterMethodologyBridge
              chapter={5}
              onSelectChapter={onSelectChapter}
              onNavigateSection={handleNavigateCh05Section}
            />
          </>,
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

      {antennaHost &&
        createPortal(
          <AntennaShowcasePlate
            antennaId="phased-array"
            portalDocument={iframeDoc ?? undefined}
          />,
          antennaHost
        )}
    </div>
  );
}
