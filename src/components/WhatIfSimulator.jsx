import { useMemo, useState } from 'react';
import { FlaskConical, RotateCcw } from 'lucide-react';
import { calculateOverallCGPA, calculateSemesterGPA, formatGpa } from '../utils/gpaCalculations';

export default function WhatIfSimulator({ courses, gradeScale, previousCGPA, previousCredits, firstSemester, targetSemesterGpa, setTargetSemesterGpa, maxGpa }) {
  const [simCourses, setSimCourses] = useState(() => courses.map((course) => ({ ...course })));
  const actualSemester = useMemo(() => calculateSemesterGPA(courses, gradeScale), [courses, gradeScale]);
  const actualOverall = useMemo(
    () => calculateOverallCGPA(Number(previousCGPA), Number(previousCredits), actualSemester.gpa, actualSemester.credits, firstSemester),
    [previousCGPA, previousCredits, actualSemester.gpa, actualSemester.credits, firstSemester],
  );
  const projectedSemester = useMemo(() => calculateSemesterGPA(simCourses, gradeScale), [simCourses, gradeScale]);
  const projectedOverall = useMemo(
    () => calculateOverallCGPA(Number(previousCGPA), Number(previousCredits), projectedSemester.gpa, projectedSemester.credits, firstSemester),
    [previousCGPA, previousCredits, projectedSemester.gpa, projectedSemester.credits, firstSemester],
  );

  const updateGrade = (id, grade) => setSimCourses((previous) => previous.map((course) => {
    if (course.id !== id) return course;
    const updated = { ...course, grade };
    delete updated.gradePointOverride;
    return updated;
  }));
  const reset = () => setSimCourses(courses.map((course) => ({ ...course })));

  const parsedTarget = targetSemesterGpa === '' ? null : Number(targetSemesterGpa);
  const targetValid = parsedTarget !== null && Number.isFinite(parsedTarget) && parsedTarget >= 0 && parsedTarget <= maxGpa;
  const difference = targetValid && Number.isFinite(projectedSemester.gpa) ? projectedSemester.gpa - parsedTarget : null;
  const projectedDelta = Number.isFinite(projectedSemester.gpa) && Number.isFinite(actualSemester.gpa) ? projectedSemester.gpa - actualSemester.gpa : null;

  return (
    <section className="card whatif-card">
      <div className="section-heading">
        <div><span className="section-kicker">Projection only</span><h2>What-If Analysis</h2></div>
        <FlaskConical size={24} />
      </div>
      <div className="whatif-notice">
        <strong>Actual input stays unchanged.</strong>
        <span>Grade changes below affect only this temporary projection. Saved history is never overwritten.</span>
      </div>

      <div className="whatif-list">
        {simCourses.length ? simCourses.map((course, index) => (
          <div className="whatif-row" key={course.id}>
            <span>{course.name?.trim() || `Course ${index + 1}`} <small>{course.credit || '—'} cr</small></span>
            <select aria-label={`What-if grade for ${course.name?.trim() || `Course ${index + 1}`}`} value={course.grade} onChange={(event) => updateGrade(course.id, event.target.value)}>
              <option value="">Select</option>
              {gradeScale.map((grade) => <option key={grade.id} value={grade.label}>{grade.label}</option>)}
            </select>
          </div>
        )) : <div className="empty-inline">Add courses in Calculator first.</div>}
      </div>

      <div className="whatif-controls">
        <label className="goal-input">
          <span>Target Semester GPA</span>
          <input className={targetSemesterGpa !== '' && !targetValid ? 'invalid' : ''} type="number" min="0" max={maxGpa} step="0.01" inputMode="decimal" value={targetSemesterGpa} onChange={(event) => setTargetSemesterGpa(event.target.value)} placeholder="3.75" />
          <small className="field-error">{targetSemesterGpa !== '' && !targetValid ? `Use 0 to ${maxGpa.toFixed(2)}.` : ''}</small>
        </label>
        <button className="button ghost reset-simulation" onClick={reset}><RotateCcw size={16} /> Reset Projection</button>
      </div>

      <div className="mini-stat-grid whatif-stats" aria-live="polite">
        <div><span>Actual Semester GPA</span><strong>{formatGpa(actualSemester.gpa)}</strong></div>
        <div className="projected-stat"><span>What-If Semester GPA</span><strong>{formatGpa(projectedSemester.gpa)}</strong><small>{Number.isFinite(projectedDelta) ? `${projectedDelta >= 0 ? '+' : ''}${projectedDelta.toFixed(2)} vs actual` : 'Projection'}</small></div>
        <div><span>What-If Overall CGPA</span><strong>{formatGpa(projectedOverall)}</strong><small>Actual: {formatGpa(actualOverall)}</small></div>
        <div><span>Difference vs Goal</span><strong>{Number.isFinite(difference) ? `${difference >= 0 ? '+' : ''}${difference.toFixed(2)}` : '—'}</strong><small>{targetValid ? (difference >= 0 ? 'Goal met in projection' : 'Below target') : 'Set a valid target'}</small></div>
      </div>
    </section>
  );
}
