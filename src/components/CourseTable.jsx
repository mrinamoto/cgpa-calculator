import { Plus, Trash2 } from 'lucide-react';
import { calculateQualityPoints, resolveCourseGradePoint } from '../utils/gpaCalculations';

const newId = () => globalThis.crypto?.randomUUID?.() || `course-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function CourseTable({ courses, setCourses, gradeScale, errors }) {
  const addCourse = () => setCourses((previous) => [...previous, { id: newId(), name: '', credit: '', grade: '' }]);
  const removeCourse = (id) => setCourses((previous) => previous.filter((course) => course.id !== id));
  const update = (id, field, value) => setCourses((previous) => previous.map((course) => {
    if (course.id !== id) return course;
    if (field === 'grade') {
      const updated = { ...course, grade: value };
      delete updated.gradePointOverride;
      return updated;
    }
    return { ...course, [field]: value };
  }));

  return (
    <section className="card course-card">
      <div className="section-heading">
        <div><span className="section-kicker">Current semester</span><h2>Courses</h2></div>
        <span className="pill">{courses.length} row{courses.length === 1 ? '' : 's'}</span>
      </div>
      <div className="course-table-head" aria-hidden="true">
        <span>Course Name</span><span>Credit</span><span>Grade</span><span>Grade Point</span><span>Action</span>
      </div>
      <div className="course-list">
        {courses.map((course, index) => {
          const gradePoint = resolveCourseGradePoint(course, gradeScale);
          const credit = Number(course.credit);
          const hasValidContribution = Number.isFinite(credit) && credit > 0 && Number.isFinite(gradePoint);
          const qualityPoints = hasValidContribution ? calculateQualityPoints(credit, gradePoint) : null;
          const activeGradeExists = gradeScale.some((grade) => grade.label === course.grade);
          const usingSavedPoint = Number.isFinite(Number(course.gradePointOverride));

          return (
            <div className="course-row" key={course.id}>
              <label className="mobile-label">
                <span>Course Name</span>
                <input value={course.name} onChange={(event) => update(course.id, 'name', event.target.value)} placeholder={`Course ${index + 1}`} />
              </label>
              <label className="mobile-label">
                <span>Credit</span>
                <input type="number" min="0.1" max="10" step="0.1" inputMode="decimal" value={course.credit} onChange={(event) => update(course.id, 'credit', event.target.value)} placeholder="3.0" className={errors[course.id]?.credit ? 'invalid' : ''} />
                {errors[course.id]?.credit && <small className="field-error">{errors[course.id].credit}</small>}
              </label>
              <label className="mobile-label">
                <span>Grade</span>
                <select value={course.grade} onChange={(event) => update(course.id, 'grade', event.target.value)} className={errors[course.id]?.grade ? 'invalid' : ''}>
                  <option value="">Select grade</option>
                  {usingSavedPoint && course.grade && !activeGradeExists && <option value={course.grade}>{course.grade} (saved)</option>}
                  {gradeScale.map((grade) => <option key={grade.id} value={grade.label}>{grade.label}</option>)}
                </select>
                {errors[course.id]?.grade && <small className="field-error">{errors[course.id].grade}</small>}
              </label>
              <div className="grade-point">
                <span className="mobile-only-label">Grade Point</span>
                <strong>{Number.isFinite(gradePoint) ? Number(gradePoint).toFixed(2) : '—'}</strong>
                <small>{qualityPoints !== null ? `${qualityPoints.toFixed(2)} QP` : 'Quality points'}{usingSavedPoint ? ' • saved scale' : ''}</small>
              </div>
              <button className="icon-button danger remove-course" aria-label={`Remove course ${index + 1}`} onClick={() => removeCourse(course.id)}><Trash2 size={18} /></button>
            </div>
          );
        })}
      </div>
      {courses.length === 0 && <div className="empty-inline">No course rows. Add a course to start calculating.</div>}
      <button className="button add-course" onClick={addCourse}><Plus size={18} /> Add Course</button>
    </section>
  );
}
