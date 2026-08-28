import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Plus, RotateCcw, Save, Trash2, Upload, X } from 'lucide-react';
import { defaultGradeScale } from '../data/defaultGradeScale';
import { normalizeGradeScale } from '../utils/dataValidation';
import { MAX_ALLOWED_GRADE_POINT } from '../utils/gpaCalculations';
import useModalKeyboard from '../hooks/useModalKeyboard';

const cloneScale = (scale) => scale.map((grade) => ({ ...grade }));
const newId = () => globalThis.crypto?.randomUUID?.() || `grade-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function SettingsModal({ open, onClose, gradeScale, onSaveScale, onExport, onImport, onClear }) {
  const [draft, setDraft] = useState(() => cloneScale(gradeScale));
  const modalRef = useRef(null);

  useEffect(() => {
    if (open) setDraft(cloneScale(gradeScale));
  }, [open, gradeScale]);

  useModalKeyboard(modalRef, open, onClose);

  const validation = useMemo(() => normalizeGradeScale(draft, { fallbackToDefault: false }), [draft]);

  if (!open) return null;

  const update = (id, field, value) => setDraft((previous) => previous.map((grade) => (
    grade.id === id ? { ...grade, [field]: field === 'label' ? value.toUpperCase() : value } : grade
  )));

  const add = () => {
    const labels = new Set(draft.map((grade) => String(grade.label).toUpperCase()));
    let number = draft.length + 1;
    while (labels.has(`G${number}`)) number += 1;
    setDraft((previous) => [...previous, { id: newId(), label: `G${number}`, point: 0 }]);
  };

  const remove = (id) => setDraft((previous) => previous.length > 1 ? previous.filter((grade) => grade.id !== id) : previous);

  const save = () => {
    const result = onSaveScale(draft);
    if (result?.ok) onClose();
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title" ref={modalRef} tabIndex={-1}>
        <div className="modal-header">
          <div><span className="section-kicker">Preferences & data</span><h2 id="settings-title">Settings</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close settings"><X size={20} /></button>
        </div>

        <section>
          <div className="section-heading compact">
            <div>
              <h3>Custom Grading Scale</h3>
              <p>Labels must be unique. Points can be 0–{MAX_ALLOWED_GRADE_POINT}. Historical semesters keep their saved grade points.</p>
            </div>
          </div>

          {!validation.valid && validation.errors.length > 0 && (
            <div className="validation-banner" role="alert">
              <strong>Fix the grading scale before saving.</strong>
              <ul>{validation.errors.slice(0, 4).map((error) => <li key={error}>{error}</li>)}</ul>
            </div>
          )}

          <div className="scale-list">
            {draft.map((grade, index) => (
              <div className="scale-row" key={grade.id}>
                <label>
                  <span className="sr-only">Grade label {index + 1}</span>
                  <input aria-label={`Grade label ${index + 1}`} value={grade.label} onChange={(event) => update(grade.id, 'label', event.target.value)} placeholder="A" />
                </label>
                <label>
                  <span className="sr-only">Point for {grade.label || `grade ${index + 1}`}</span>
                  <input aria-label={`Point for ${grade.label || `grade ${index + 1}`}`} type="number" min="0" max={MAX_ALLOWED_GRADE_POINT} step="0.01" inputMode="decimal" value={grade.point} onChange={(event) => update(grade.id, 'point', event.target.value)} />
                </label>
                <button className="icon-button danger" onClick={() => remove(grade.id)} disabled={draft.length <= 1} aria-label={`Remove ${grade.label || `grade ${index + 1}`}`}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>

          <div className="action-row settings-scale-actions">
            <button className="button secondary" onClick={add}><Plus size={16} /> Add Grade</button>
            <button className="button ghost" onClick={() => setDraft(cloneScale(defaultGradeScale))}><RotateCcw size={16} /> Reset Default</button>
            <button className="button primary" onClick={save} disabled={!validation.valid}><Save size={16} /> Save Grading Scale</button>
          </div>
        </section>

        <section className="data-tools">
          <h3>Backup & Restore</h3>
          <p className="muted settings-help">Export a local JSON backup or restore a backup created by this application. Import is validated before replacement.</p>
          <div className="action-row">
            <button className="button secondary" onClick={onExport}><Download size={16} /> Export Data</button>
            <label className="button secondary file-button"><Upload size={16} /> Import Data<input type="file" accept="application/json,.json" onChange={onImport} /></label>
          </div>
        </section>

        <section className="danger-zone">
          <h3>Danger Zone</h3>
          <p>Clear semester history, grading scale and theme saved by this application in the current browser.</p>
          <button className="button danger-button" onClick={onClear}><Trash2 size={16} /> Clear All Saved Data</button>
        </section>
      </div>
    </div>
  );
}
