import { CopyPlus, Eye, History, RotateCcw, Trash2 } from 'lucide-react';
import { formatGpa } from '../utils/gpaCalculations';

export default function SemesterHistory({ history, onView, onLoad, onDuplicate, onDelete }) {
  if (!history.length) {
    return (
      <section className="card empty-state">
        <History size={34} />
        <h2>No saved semesters</h2>
        <p>Save your first semester result to build history, compare progress, and unlock the analytics charts.</p>
      </section>
    );
  }

  return (
    <section className="history-grid" aria-label="Saved semester history">
      {history.map((item) => (
        <article className="card history-card" key={item.id}>
          <div className="history-top">
            <div>
              <span className="section-kicker">{new Date(item.savedAt).toLocaleDateString()}{item.academicYear ? ` • ${item.academicYear}` : ''}</span>
              <h3>{item.semesterName}</h3>
            </div>
            <span className="pill">{item.currentCredits} credits</span>
          </div>
          <div className="history-stats">
            <div><span>Semester GPA</span><strong>{formatGpa(item.semesterGPA)}</strong></div>
            <div><span>Overall CGPA</span><strong>{formatGpa(item.overallCGPA)}</strong></div>
            <div><span>Courses</span><strong>{item.courseCount}</strong></div>
          </div>
          <div className="history-actions">
            <button className="button secondary" onClick={() => onView(item)}><Eye size={16} /> Details</button>
            <button className="button ghost compact-action" onClick={() => onLoad(item)}><RotateCcw size={16} /> Load</button>
            <button className="button ghost compact-action" onClick={() => onDuplicate(item)}><CopyPlus size={16} /> Duplicate</button>
            <button className="button ghost compact-action danger-text" onClick={() => onDelete(item)}><Trash2 size={16} /> Delete</button>
          </div>
        </article>
      ))}
    </section>
  );
}
