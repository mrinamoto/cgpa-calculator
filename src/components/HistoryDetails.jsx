import { useRef } from 'react';
import { Download, Printer, RotateCcw, X } from 'lucide-react';
import { formatGpa } from '../utils/gpaCalculations';
import useModalKeyboard from '../hooks/useModalKeyboard';

export default function HistoryDetails({ item, onClose, onLoad, onPrint, onCsv }) {
  const modalRef = useRef(null);

  useModalKeyboard(modalRef, Boolean(item), onClose);

  if (!item) return null;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal history-modal" role="dialog" aria-modal="true" aria-labelledby="history-detail-title" ref={modalRef} tabIndex={-1}>
        <div className="modal-header">
          <div><span className="section-kicker">Saved semester</span><h2 id="history-detail-title">{item.semesterName}</h2><p className="modal-subtitle">Saved {new Date(item.savedAt).toLocaleString()}{item.academicYear ? ` • ${item.academicYear}` : ''}</p></div>
          <button className="icon-button" onClick={onClose} aria-label="Close details"><X size={20} /></button>
        </div>

        <div className="history-detail-summary">
          <span>Semester GPA <strong>{formatGpa(item.semesterGPA)}</strong></span>
          <span>Overall CGPA <strong>{formatGpa(item.overallCGPA)}</strong></span>
          <span>Semester Credits <strong>{item.currentCredits}</strong></span>
          <span>Previous Credits <strong>{item.previousCredits}</strong></span>
          <span>Total Credits <strong>{item.totalCredits}</strong></span>
          <span>Courses <strong>{item.courseCount}</strong></span>
        </div>

        <div className="history-stability-note">Saved grade points are stored with this semester. Changing the active grading scale does not rewrite this historical result.</div>

        <div className="detail-table">
          <div className="detail-head"><span>Course</span><span>Credit</span><span>Grade</span><span>Point</span><span>QP</span></div>
          {item.courses.map((course, index) => (
            <div className="detail-row" key={course.id || index}>
              <span data-label="Course">{course.name || `Course ${index + 1}`}</span>
              <span data-label="Credit">{course.credit}</span>
              <span data-label="Grade">{course.grade}</span>
              <span data-label="Point">{Number(course.gradePoint).toFixed(2)}</span>
              <span data-label="QP">{(Number(course.credit) * Number(course.gradePoint)).toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="action-row">
          <button className="button primary" onClick={() => onLoad(item)}><RotateCcw size={16} /> Load into Calculator</button>
          <button className="button secondary" onClick={() => onPrint(item)}><Printer size={16} /> Print / PDF</button>
          <button className="button secondary" onClick={() => onCsv(item)}><Download size={16} /> CSV</button>
        </div>
      </div>
    </div>
  );
}
