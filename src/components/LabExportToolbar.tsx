import { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Download,
  Printer,
  User,
} from 'lucide-react';
import {
  generateLabReportBundle,
  type LabReportInput,
} from '../utils/labReportGenerator.ts';

interface LabExportToolbarProps {
  report: Omit<LabReportInput, 'studentName' | 'studentId'>;
}

const STUDENT_META_KEY = 'em_book_student_meta_v1';

function loadStudentMeta(): { name: string; id: string } {
  try {
    const raw = localStorage.getItem(STUDENT_META_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { name?: string; id?: string };
      return { name: parsed.name ?? '', id: parsed.id ?? '' };
    }
  } catch {
    // ignore storage errors
  }
  return { name: '', id: '' };
}

function saveStudentMeta(name: string, id: string): void {
  try {
    localStorage.setItem(STUDENT_META_KEY, JSON.stringify({ name, id }));
  } catch {
    // ignore
  }
}

export function LabExportToolbar({ report }: LabExportToolbarProps) {
  const [studentOpen, setStudentOpen] = useState(false);
  const [codeOpen, setCodeOpen] = useState(false);
  const [studentName, setStudentName] = useState(() => loadStudentMeta().name);
  const [studentId, setStudentId] = useState(() => loadStudentMeta().id);
  const [copiedPy, setCopiedPy] = useState(false);
  const [exportedMd, setExportedMd] = useState(false);

  const bundle = useMemo(
    () =>
      generateLabReportBundle({
        ...report,
        studentName,
        studentId,
      }),
    [report, studentName, studentId]
  );

  const handleDownloadMd = () => {
    const blob = new Blob([bundle.markdown], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = bundle.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportedMd(true);
    window.setTimeout(() => setExportedMd(false), 2400);
  };

  const handleCopyPython = async () => {
    try {
      await navigator.clipboard.writeText(bundle.pythonCode);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = bundle.pythonCode;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedPy(true);
    window.setTimeout(() => setCopiedPy(false), 2200);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="t2-lab-export"
      data-testid={`lab-export-${report.labId}`}
      aria-label={`第 ${report.chapterNum} 章实验报告与 Python 复现代码导出`}
    >
      <div className="t2-lab-export-bar">
        <div className="t2-lab-export-meta">
          <span className="t2-lab-export-kicker">
            实验产出闭环 · {report.sectionLabel}
          </span>
          <strong>{report.labTitle}</strong>
          <small>
            当前工况：{report.scenarioName}（实时绑定页面参数与 CODATA 精确常数）
          </small>
        </div>

        <div className="t2-lab-export-actions">
          <button
            type="button"
            className="ibtn sm ghost"
            onClick={() => setStudentOpen((v) => !v)}
            aria-expanded={studentOpen}
            title="可选填写姓名与学号（仅本地浏览器保存，随实验报告导出）"
          >
            <User size={13} />
            {studentName ? `${studentName}` : '姓名/学号'}
          </button>

          <button
            type="button"
            className="ibtn sm"
            onClick={handleDownloadMd}
          >
            {exportedMd ? <Check size={13} /> : <Download size={13} />}
            {exportedMd ? '已导出 .md' : '导出实验报告 (.md)'}
          </button>

          <button
            type="button"
            className="ibtn sm ghost"
            onClick={handlePrint}
            title="调用浏览器打印或另存为规范 A4 PDF 实验报告"
          >
            <Printer size={13} />
            打印 / PDF
          </button>

          <button
            type="button"
            className={`ibtn sm ${codeOpen ? 'pri' : 'ghost'}`}
            onClick={() => setCodeOpen((v) => !v)}
            aria-expanded={codeOpen}
          >
            <Code2 size={13} />
            Python 复现代码
            {codeOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>
      </div>

      {studentOpen && (
        <div className="t2-student-drawer">
          <label className="t2-inline-input">
            <span>实验者姓名</span>
            <input
              type="text"
              value={studentName}
              placeholder="选填（仅本地保存）"
              onChange={(e) => {
                setStudentName(e.target.value);
                saveStudentMeta(e.target.value, studentId);
              }}
            />
          </label>
          <label className="t2-inline-input">
            <span>学号 / 班级</span>
            <input
              type="text"
              value={studentId}
              placeholder="如 20260108"
              onChange={(e) => {
                setStudentId(e.target.value);
                saveStudentMeta(studentName, e.target.value);
              }}
            />
          </label>
          <span className="t2-student-note">
            导出文件名：<code className="num">{bundle.filename}</code>
          </span>
        </div>
      )}

      {codeOpen && (
        <div className="t2-code-drawer">
          <div className="t2-code-head">
            <span>
              最小可运行 Python（NumPy）复现脚本 · 已同步当前实验参数
            </span>
            <button
              type="button"
              className="ibtn sm"
              onClick={handleCopyPython}
            >
              {copiedPy ? <Check size={13} /> : <Copy size={13} />}
              {copiedPy ? '已复制到剪贴板' : '复制脚本'}
            </button>
          </div>
          <pre className="t2-code-pre">
            <code>{bundle.pythonCode}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
