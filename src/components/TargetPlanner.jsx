import { useMemo, useState } from 'react';
import { Target } from 'lucide-react';
import { calculateRequiredFutureGPA } from '../utils/gpaCalculations';

function parseNumber(value) {
  if (value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export default function TargetPlanner({ defaults, maxGpa }) {
  const [form, setForm] = useState({
    currentCGPA: Number.isFinite(defaults.currentCGPA) ? defaults.currentCGPA.toFixed(2) : '',
    currentCredits: Number.isFinite(defaults.currentCredits) && defaults.currentCredits > 0 ? String(defaults.currentCredits) : '',
    futureCredits: '15',
    targetCGPA: '',
    semesters: 1,
  });

  const minGpa = 0;
  const currentCGPA = parseNumber(form.currentCGPA);
  const currentCredits = parseNumber(form.currentCredits);
  const futureCreditsPerSemester = parseNumber(form.futureCredits);
  const targetCGPA = parseNumber(form.targetCGPA);
  const semesters = Number(form.semesters);
  const totalFutureCredits = Number.isFinite(futureCreditsPerSemester) ? futureCreditsPerSemester * semesters : null;

  const errors = {
    currentCGPA: form.currentCGPA !== '' && (currentCGPA === null || currentCGPA < 0 || currentCGPA > maxGpa) ? `Use 0 to ${maxGpa.toFixed(2)}.` : '',
    currentCredits: form.currentCredits !== '' && (currentCredits === null || currentCredits <= 0) ? 'Current credits must be greater than 0.' : '',
    futureCredits: form.futureCredits !== '' && (futureCreditsPerSemester === null || futureCreditsPerSemester <= 0) ? 'Future credits must be greater than 0.' : '',
    targetCGPA: form.targetCGPA !== '' && (targetCGPA === null || targetCGPA < 0 || targetCGPA > maxGpa) ? `Target must be between 0 and ${maxGpa.toFixed(2)}.` : '',
  };

  const complete = [currentCGPA, currentCredits, futureCreditsPerSemester, targetCGPA].every((value) => value !== null)
    && !Object.values(errors).some(Boolean)
    && Number.isFinite(totalFutureCredits)
    && totalFutureCredits > 0;

  const required = useMemo(
    () => complete ? calculateRequiredFutureGPA(currentCGPA, currentCredits, totalFutureCredits, targetCGPA) : null,
    [complete, currentCGPA, currentCredits, totalFutureCredits, targetCGPA],
  );

  let label = 'Enter your current record and a target to calculate the required future GPA.';
  let tone = 'neutral';
  let resultText = '—';
  let badge = 'Waiting for valid inputs';

  if (Number.isFinite(required)) {
    if (required > maxGpa) {
      resultText = 'Not achievable';
      badge = 'Impossible with this credit plan';
      label = `The required average would be ${required.toFixed(2)}, above the active maximum GPA of ${maxGpa.toFixed(2)}.`;
      tone = 'danger';
    } else if (required <= minGpa) {
      resultText = `${minGpa.toFixed(2)} / ${maxGpa.toFixed(2)}`;
      badge = 'Target already mathematically secured';
      label = 'Even the minimum possible future GPA on this scale is enough to remain at or above the selected target.';
      tone = 'success';
    } else {
      resultText = `${required.toFixed(2)} / ${maxGpa.toFixed(2)}`;
      if (required >= maxGpa * 0.95) {
        badge = 'Requires near-perfect performance';
        label = `You need about ${required.toFixed(2)} average GPA across ${totalFutureCredits} planned future credits.`;
        tone = 'warning';
      } else if (required <= currentCGPA) {
        badge = 'Reachable without improving your current average';
        label = `An average future GPA of ${required.toFixed(2)} is sufficient under this credit plan.`;
        tone = 'success';
      } else if (required <= maxGpa * 0.8) {
        badge = 'Mathematically reachable';
        label = `You need about ${required.toFixed(2)} average GPA across the selected future credits.`;
        tone = 'success';
      } else {
        badge = 'Mathematically possible';
        label = `You need a strong average GPA of about ${required.toFixed(2)} across ${totalFutureCredits} planned future credits.`;
        tone = 'neutral';
      }
    }
  }

  const update = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));

  return (
    <section className="planner-grid">
      <div className="card planner-card">
        <div className="section-heading">
          <div><span className="section-kicker">Advanced planning</span><h2>Target CGPA Planner</h2></div>
          <Target size={24} />
        </div>
        <p className="muted planner-intro">Estimate the average GPA required across one, two, or three future semesters. The calculation uses weighted quality points and your active grading-scale maximum.</p>

        <div className="form-grid two-col">
          <label>
            <span>Current CGPA</span>
            <input className={errors.currentCGPA ? 'invalid' : ''} type="number" min="0" max={maxGpa} step="0.01" inputMode="decimal" value={form.currentCGPA} onChange={(event) => update('currentCGPA', event.target.value)} placeholder="3.50" />
            <small className="field-error">{errors.currentCGPA}</small>
          </label>
          <label>
            <span>Current Completed Credits</span>
            <input className={errors.currentCredits ? 'invalid' : ''} type="number" min="0.1" step="0.1" inputMode="decimal" value={form.currentCredits} onChange={(event) => update('currentCredits', event.target.value)} placeholder="60" />
            <small className="field-error">{errors.currentCredits}</small>
          </label>
          <label>
            <span>Planned Credits Per Semester</span>
            <input className={errors.futureCredits ? 'invalid' : ''} type="number" min="0.1" step="0.1" inputMode="decimal" value={form.futureCredits} onChange={(event) => update('futureCredits', event.target.value)} />
            <small className="field-error">{errors.futureCredits}</small>
          </label>
          <label>
            <span>Planning Horizon</span>
            <select value={form.semesters} onChange={(event) => update('semesters', Number(event.target.value))}>
              <option value={1}>1 semester</option>
              <option value={2}>2 semesters</option>
              <option value={3}>3 semesters</option>
            </select>
          </label>
          <label>
            <span>Target Overall CGPA</span>
            <input className={errors.targetCGPA ? 'invalid' : ''} type="number" min="0" max={maxGpa} step="0.01" inputMode="decimal" value={form.targetCGPA} onChange={(event) => update('targetCGPA', event.target.value)} placeholder="3.60" />
            <small className="field-error">{errors.targetCGPA}</small>
          </label>
          <div className="plan-credit-summary" aria-label="Total planned future credits">
            <span>Total planned future credits</span>
            <strong>{Number.isFinite(totalFutureCredits) && totalFutureCredits > 0 ? totalFutureCredits : '—'}</strong>
          </div>
        </div>

        <div className={`planner-result ${tone}`} aria-live="polite">
          <span>Required average GPA</span>
          <strong>{resultText}</strong>
          <b>{badge}</b>
          <p>{label}</p>
        </div>
      </div>

      <div className="card formula-card">
        <span className="section-kicker">Formula</span>
        <h3>Why credits matter</h3>
        <p>Required GPA is solved from cumulative quality points, not by averaging CGPA values. Multi-semester mode assumes the same planned credit load in each selected semester and returns the required average across all planned future credits.</p>
        <code>Required GPA = [Target × (Current Credits + Future Credits) − (Current CGPA × Current Credits)] ÷ Future Credits</code>
        <p className="muted">Active maximum GPA: {maxGpa.toFixed(2)}</p>
      </div>
    </section>
  );
}
