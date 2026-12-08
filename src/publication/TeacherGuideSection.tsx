import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Presentation,
} from 'lucide-react';
import type { ActiveChapter } from '../data/bookCatalog.ts';
import type { StudyTrackId } from '../data/studyTrackData.ts';
import {
  CHAPTER_MISCONCEPTIONS_BANK,
  FLIPPED_DISCUSSION_TOPICS,
  getTeachingCalendar,
} from '../data/teacherGuideData.ts';

interface TeacherGuideSectionProps {
  studyTrack: StudyTrackId;
  onSelectChapter: (ch: ActiveChapter) => void;
  presenterMode: boolean;
  onTogglePresenterMode: () => void;
}

type GuideTab = 'calendar' | 'misconceptions' | 'discussion';

export function TeacherGuideSection({
  studyTrack,
  onSelectChapter,
  presenterMode,
  onTogglePresenterMode,
}: TeacherGuideSectionProps) {
  const [expanded, setExpanded] = useState(true);
  const [tab, setTab] = useState<GuideTab>('calendar');
  const [calendarMode, setCalendarMode] = useState<'h48' | 'h64'>(
    studyTrack === 'core48' ? 'h48' : 'h64'
  );
  const [activeMisconCh, setActiveMisconCh] = useState<ActiveChapter | 'all'>('all');

  const calendar = useMemo(
    () => getTeachingCalendar(calendarMode),
    [calendarMode]
  );

  const visibleMisconceptions = useMemo(
    () =>
      activeMisconCh === 'all'
        ? CHAPTER_MISCONCEPTIONS_BANK
        : CHAPTER_MISCONCEPTIONS_BANK.filter((m) => m.chapter === activeMisconCh),
    [activeMisconCh]
  );

  return (
    <div
      className="pub-appendix-block pub-appendix-full t2-teacher-guide"
      id="appendix-f"
      data-testid="appendix-f-teacher-guide"
    >
      <div className="t2-teacher-head">
        <div>
          <span className="pub-sec-kicker">
            APPENDIX F · 教师授课指南与大屏课堂演示工具
          </span>
          <h3>附录 F · 教师授课指南（16 周教学日历 · 迷思速查 · 翻转研讨）</h3>
          <p className="pub-appendix-note" style={{ marginTop: 4 }}>
            面向任课教师的一站式教参：支持一键开启<strong>教师大屏演示模式</strong>（快捷键{' '}
            <kbd>Alt+P</kbd>），自动放大正文与公式、收起侧栏并隐藏随堂预测答案以便课堂提问。
          </p>
        </div>

        <div className="t2-teacher-head-actions">
          <button
            type="button"
            className={`ibtn sm ${presenterMode ? 'pri' : ''}`}
            onClick={onTogglePresenterMode}
          >
            <Presentation size={14} />
            {presenterMode ? '退出大屏演示（Alt+P）' : '开启大屏演示模式'}
          </button>
          <button
            type="button"
            className="ibtn sm ghost"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
          >
            {expanded ? '收起教参' : '展开教参'}
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="t2-teacher-body">
          <div className="t2-teacher-tabs" role="tablist" aria-label="教师授课指南板块">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'calendar'}
              className={tab === 'calendar' ? 'on' : ''}
              onClick={() => setTab('calendar')}
            >
              16 周授课日历（48 / 64 学时）
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'misconceptions'}
              className={tab === 'misconceptions' ? 'on' : ''}
              onClick={() => setTab('misconceptions')}
            >
              12 章高频迷思与课堂证伪（24 条）
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'discussion'}
              className={tab === 'discussion' ? 'on' : ''}
              onClick={() => setTab('discussion')}
            >
              AI 时代翻转课堂研讨题（8 题）
            </button>
          </div>

          {tab === 'calendar' && (
            <div className="t2-teacher-panel">
              <div className="t2-cal-toolbar">
                <div className="pub-seg" role="tablist" aria-label="切换学时日历">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={calendarMode === 'h48'}
                    className={calendarMode === 'h48' ? 'on' : ''}
                    onClick={() => setCalendarMode('h48')}
                  >
                    48 学时核心版（3 学时/周）
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={calendarMode === 'h64'}
                    className={calendarMode === 'h64' ? 'on' : ''}
                    onClick={() => setCalendarMode('h64')}
                  >
                    64 学时完整版（4 学时/周）
                  </button>
                </div>
                <span className="t2-cal-summary num">
                  合计 {calendar.weeks.length} 周 · 共 {calendar.totalHours} 学时
                </span>
              </div>

              <div className="pub-table-wrap">
                <table className="pub-table t2-cal-table">
                  <thead>
                    <tr>
                      <th>周次</th>
                      <th>学时</th>
                      <th>核心章节与节次</th>
                      <th>推荐课堂大屏交互演示</th>
                      <th>课后实验与作业闭环</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calendar.weeks.map((w) => (
                      <tr key={`${calendarMode}-${w.week}`}>
                        <td className="num">
                          <strong>第 {String(w.week).padStart(2, '0')} 周</strong>
                        </td>
                        <td className="num">{w.hours} h</td>
                        <td>
                          <button
                            type="button"
                            className="t2-inline-ch-link"
                            onClick={() => onSelectChapter(w.chapter)}
                          >
                            第 {w.chapter} 章 {w.chapterTitle}
                            <ArrowRight size={12} />
                          </button>
                          <div className="t2-cal-sec num">{w.keySections}</div>
                        </td>
                        <td>{w.classroomDemo}</td>
                        <td className="pub-table-note">{w.labAssignment}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'misconceptions' && (
            <div className="t2-teacher-panel">
              <div className="t2-ch-filter-row" role="group" aria-label="按章节筛选迷思">
                <button
                  type="button"
                  className={`t2-preset-btn ${activeMisconCh === 'all' ? 'on' : ''}`}
                  onClick={() => setActiveMisconCh('all')}
                >
                  全书 12 章
                </button>
                {CHAPTER_MISCONCEPTIONS_BANK.map((entry) => (
                  <button
                    key={entry.chapter}
                    type="button"
                    className={`t2-preset-btn num ${activeMisconCh === entry.chapter ? 'on' : ''}`}
                    onClick={() => setActiveMisconCh(entry.chapter)}
                  >
                    Ch{String(entry.chapter).padStart(2, '0')}
                  </button>
                ))}
              </div>

              <div className="t2-miscon-grid">
                {visibleMisconceptions.map((entry) => (
                  <div key={entry.chapter} className="t2-miscon-ch-card">
                    <div className="t2-miscon-ch-hd">
                      <strong>
                        第 {entry.chapter} 章 · {entry.chapterTitle}
                      </strong>
                      <button
                        type="button"
                        className="t2-inline-ch-link"
                        onClick={() => onSelectChapter(entry.chapter)}
                      >
                        进章演示 <ArrowRight size={12} />
                      </button>
                    </div>
                    <ul className="t2-miscon-list">
                      {entry.items.map((item, idx) => (
                        <li key={idx}>
                          <div className="t2-miscon-myth">
                            <b>常见误区：</b>
                            {item.myth}
                          </div>
                          <div className="t2-miscon-truth">
                            <b>物理纠偏：</b>
                            {item.physicalTruth}
                          </div>
                          <div className="t2-miscon-demo">
                            <b>大屏证伪：</b>
                            {item.demoStep}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'discussion' && (
            <div className="t2-teacher-panel">
              <div className="t2-disc-grid">
                {FLIPPED_DISCUSSION_TOPICS.map((topic) => (
                  <article key={topic.id} className="t2-disc-card">
                    <div className="t2-disc-meta">
                      <span className="num">{topic.id}</span>
                      <span>
                        {topic.volume === 'antenna' ? '上篇 · 天线原理' : '下篇 · 电波传播'}
                      </span>
                      <span>{topic.methodTag}</span>
                      <span>{topic.caseTag}</span>
                    </div>
                    <h4>{topic.title}</h4>
                    <p className="t2-disc-prompt">{topic.prompt}</p>
                    <p className="t2-disc-ai">
                      <strong>AI 时代研讨切入点：</strong>
                      {topic.aiEraAngle}
                    </p>
                    <div className="t2-disc-links">
                      {topic.chapters.map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          className="t2-inline-ch-link"
                          onClick={() => onSelectChapter(ch)}
                        >
                          关联第 {ch} 章 <ArrowRight size={12} />
                        </button>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
