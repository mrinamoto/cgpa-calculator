import { ArrowDownRight, ArrowUpRight, Copy, Download, Printer, Save } from 'lucide-react';
import { formatGpa, getStatusLabel } from '../utils/gpaCalculations';

function formatCredits(value, empty = '—') {
  return Number.isFinite(value) ? value.toFixed(1).replace(/\.0$/, '') : empty;
}

export default function ResultSummary({ result, previousCGPA, previousCredits, firstSemester, maxGpa, onSave, onPrint, onCsv, onCopy }) {
  const parsedPrevious = Number(previousCGPA);
  const diff = !firstSemester && previousCGPA !== '' && Number.isFinite(parsedPrevious) && Number.isFinite(result.semesterGPA)
    ? result.semesterGPA - parsedPrevious
    : null;
  const ratio = Number.isFinite(result.overallCGPA) && maxGpa > 0
    ? Math.max(0, Math.min(100, (result.overallCGPA / maxGpa) * 100))
    : 0;

  const stats = [
    ['Semester GPA', formatGpa(result.semesterGPA)],
    ['Overall CGPA', formatGpa(result.overallCGPA)],
    ['Current Credits', result.currentCredits > 0 ? formatCredits(result.currentCredits) : '—'],
    ['Previous Credits', firstSemester ? '0' : (result.previousCredits > 0 ? formatCredits(result.previousCredits) : '—')],
    ['Total Credits', result.totalCredits > 0 ? formatCredits(result.totalCredits) : '—'],
    ['Courses', result.courseCount || '—'],
    ['Semester QP', Number.isFinite(result.semesterGPA) ? result.semesterQualityPoints.toFixed(2) : '—'],
    ['Total Quality Points', Number.isFinite(result.overallCGPA) ? result.totalQualityPoints.toFixed(2) : '—'],
  ];

  return (
    <section className="card result-card" id="print-result" aria-live="polite">
      <div className="section-heading">
        <div><span className="section-kicker">Live result</span><h2>Academic Summary</h2></div>
        <span className="status-badge">{getStatusLabel(result.overallCGPA, maxGpa)}</span>
      </div>

      <div className="stat-grid result-stats">
        {stats.map(([label, value]) => <div className="stat" key={label}><span>{label}</span><strong>{value}</strong></div>)}
      </div>

      <div className="progress-panel">
        <div className="progress-copy"><strong>{formatGpa(result.overallCGPA)} / {maxGpa.toFixed(2)}</strong><span>General progress indicator</span></div>
        <div className="progress-track" role="progressbar" aria-label="Overall CGPA progress" aria-valuemin="0" aria-valuemax={maxGpa} aria-valuenow={Number.isFinite(result.overallCGPA) ? result.overallCGPA : 0}><span style={{ width: `${ratio}%` }} /></div>
      </div>

      {!firstSemester && (
        <div className="comparison-strip">
          <div><span>Previous CGPA</span><strong>{previousCGPA !== '' && Number.isFinite(parsedPrevious) ? parsedPrevious.toFixed(2) : '—'}</strong></div>
          <div><span>Semester GPA</span><strong>{formatGpa(result.semesterGPA)}</strong></div>
          <div><span>New Overall CGPA</span><strong>{formatGpa(result.overallCGPA)}</strong></div>
        </div>
      )}

      <div className="insight-box">
        <strong>Academic insight</strong>
        <p>{firstSemester
          ? (Number.isFinite(result.semesterGPA) ? 'This is being treated as your first academic record, so Overall CGPA equals Semester GPA.' : 'Add valid course credits and grades to generate your first result.')
          : Number.isFinite(diff) && Number(previousCredits) > 0
            ? diff > 0.005
              ? `Your current semester GPA is ${diff.toFixed(2)} higher than your previous CGPA, so this semester is improving the cumulative result.`
              : diff < -0.005
                ? `Your current semester GPA is ${Math.abs(diff).toFixed(2)} lower than your previous CGPA, so this semester would reduce the cumulative result.`
                : 'Your current semester GPA is almost identical to your previous CGPA.'
            : 'Complete the previous academic record and valid courses to see a cumulative comparison.'}</p>
        {!firstSemester && Number.isFinite(diff) && Number(previousCredits) > 0 && (
          <span className={`delta ${diff >= 0 ? 'positive' : 'negative'}`}>
            {diff >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
            {diff >= 0 ? '+' : ''}{diff.toFixed(2)} vs previous CGPA
          </span>
        )}
      </div>

      <div className="action-row no-print">
        <button className="button primary" onClick={onSave}><Save size={17} /> Save Semester Result</button>
        <button className="button secondary" onClick={onPrint}><Printer size={17} /> Print / PDF</button>
        <button className="button secondary" onClick={onCsv}><Download size={17} /> CSV</button>
        <button className="button ghost" onClick={onCopy}><Copy size={17} /> Copy Summary</button>
      </div>
    </section>
  );
}
