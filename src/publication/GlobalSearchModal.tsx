import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  getChapterMeta,
  searchBookIndex,
  type ActiveChapter,
} from '../data/bookCatalog.ts';
import { Formula } from '../components/Formula.tsx';
import { MathProse } from '../components/RichText.tsx';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectChapter: (ch: ActiveChapter, sectionNum?: string) => void;
}

const CAT_LABELS: Record<'all' | 'concept' | 'formula' | 'sandbox', string> = {
  all: '全部条目',
  concept: '核心概念',
  formula: '关键公式',
  sandbox: '仿真实验',
};

export function GlobalSearchModal({
  open,
  onClose,
  onSelectChapter,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | 'concept' | 'formula' | 'sandbox'>('all');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const results = useMemo(
    () => searchBookIndex(query, category),
    [query, category],
  );

  if (!open) return null;

  return (
    <div
      className="pub-search-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="全书术语、公式与仿真实验检索"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pub-search-dialog">
        <div className="pub-search-input-row">
          <Search size={17} className="pub-search-icon" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="检索全书 12 章概念、公式或仿真实验（如：栅瓣、史密斯圆图、菲涅耳、MIMO、瑞利）…"
            className="pub-search-input"
          />
          {query && (
            <button
              type="button"
              className="ibtn sm ghost"
              onClick={() => setQuery('')}
              aria-label="清空搜索"
            >
              清空
            </button>
          )}
          <button
            type="button"
            className="ibtn sm ghost"
            onClick={onClose}
            aria-label="关闭检索框"
          >
            <X size={15} />
          </button>
        </div>

        <div className="pub-search-filter-row">
          <div className="pub-seg" role="tablist" aria-label="索引分类筛选">
            {(['all', 'concept', 'formula', 'sandbox'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                className={category === cat ? 'on' : ''}
                onClick={() => setCategory(cat)}
              >
                {CAT_LABELS[cat]}
              </button>
            ))}
          </div>
          <span className="pub-search-count">
            共 <span className="num">{results.length}</span> 条匹配结果
          </span>
        </div>

        <MathProse>
        <div className="pub-search-results">
          {results.length === 0 ? (
            <div className="pub-search-empty">
              未找到与“{query}”匹配的全书条目。试试“弗里斯”、“栅瓣”、“Ruze”、“电离层”或“MIMO”。
            </div>
          ) : (
            results.map((item) => {
              const ch = getChapterMeta(item.chapter);
              return (
                <button
                  key={item.id}
                  type="button"
                  className="pub-search-hit"
                  onClick={() => {
                    onClose();
                    onSelectChapter(item.chapter, item.section);
                  }}
                >
                  <div className="pub-search-hit-top">
                    <span className="pub-search-hit-loc">
                      第 {ch.id} 章 {ch.title} · §{item.section} ·{' '}
                      {CAT_LABELS[item.category]}
                    </span>
                    <ArrowRight size={14} className="pub-search-hit-arrow" />
                  </div>
                  <div className="pub-search-hit-title">{item.title}</div>
                  {item.formulaTex && (
                    <div className="pub-search-hit-formula">
                      <Formula tex={item.formulaTex} />
                    </div>
                  )}
                  <div className="pub-search-hit-summary">{item.summary}</div>
                </button>
              );
            })
          )}
        </div>
        </MathProse>
      </div>
    </div>
  );
}
