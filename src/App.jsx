import { useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/Header';
import NavigationTabs from './components/NavigationTabs';
import CourseTable from './components/CourseTable';
import ResultSummary from './components/ResultSummary';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import TargetPlanner from './components/TargetPlanner';
import WhatIfSimulator from './components/WhatIfSimulator';
import SemesterHistory from './components/SemesterHistory';
import HistoryDetails from './components/HistoryDetails';
import SettingsModal from './components/SettingsModal';
import ConfirmDialog from './components/ConfirmDialog';
import Toast from './components/Toast';
import useLocalStorage from './hooks/useLocalStorage';
import { defaultGradeScale } from './data/defaultGradeScale';
import {
  calculateOverallCGPA,
  calculateSemesterGPA,
  getMaxGpa,
  resolveCourseGradePoint,
} from './utils/gpaCalculations';
import { normalizeGradeScale, sanitizeGradeScale, sanitizeHistory, validateBackupPayload } from './utils/dataValidation';
import { exportBackup, exportSemesterCsv } from './utils/exportUtils';
import { STORAGE_KEYS } from './utils/storage';

const newId = () => globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const freshCourses = () => [
  { id: newId(), name: '', credit: '', grade: '' },
  { id: newId(), name: '', credit: '', grade: '' },
  { id: newId(), name: '', credit: '', grade: '' },
];

function nextSemesterName(baseName, history) {
  const base = baseName.trim();
  const used = new Set(history.map((item) => item.semesterName.trim().toLowerCase()));
  if (!used.has(base.toLowerCase())) return base;
  let suffix = 2;
  while (used.has(`${base} (${suffix})`.toLowerCase())) suffix += 1;
  return `${base} (${suffix})`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('calculator');
  const [themeRaw, setThemeRaw] = useLocalStorage(STORAGE_KEYS.theme, 'light');
  const theme = themeRaw === 'dark' ? 'dark' : 'light';
  const setTheme = (value) => setThemeRaw(value === 'dark' ? 'dark' : 'light');

  const [historyRaw, setHistoryRaw] = useLocalStorage(STORAGE_KEYS.history, []);
  const history = useMemo(() => sanitizeHistory(historyRaw), [historyRaw]);
  const setHistory = (updater) => setHistoryRaw((previousRaw) => {
    const safePrevious = sanitizeHistory(previousRaw);
    const next = typeof updater === 'function' ? updater(safePrevious) : updater;
    return sanitizeHistory(next);
  });

  const [gradeScaleRaw, setGradeScaleRaw] = useLocalStorage(STORAGE_KEYS.gradeScale, defaultGradeScale);
  const gradeScale = useMemo(() => sanitizeGradeScale(gradeScaleRaw), [gradeScaleRaw]);
  const maxGpa = useMemo(() => getMaxGpa(gradeScale), [gradeScale]);

  const [courses, setCourses] = useState(freshCourses);
  const workingMaxGpa = useMemo(() => Math.max(
    maxGpa,
    ...courses.map((course) => Number(course.gradePointOverride)).filter((point) => Number.isFinite(point) && point >= 0),
  ), [maxGpa, courses]);
  const [semesterName, setSemesterName] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [firstSemester, setFirstSemester] = useState(false);
  const [previousCGPA, setPreviousCGPA] = useState('');
  const [previousCredits, setPreviousCredits] = useState('');
  const [targetSemesterGpa, setTargetSemesterGpa] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState(null);
  const [printItem, setPrintItem] = useState(null);
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const toastTimer = useRef();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  useEffect(() => {
    const clearPrintItem = () => setPrintItem(null);
    window.addEventListener('afterprint', clearPrintItem);
    return () => window.removeEventListener('afterprint', clearPrintItem);
  }, []);

  const notify = (message, type = 'success') => {
    clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  const requestConfirmation = (config) => setConfirmDialog(config);
  const cancelConfirmation = () => setConfirmDialog(null);
  const acceptConfirmation = () => {
    const action = confirmDialog?.onConfirm;
    setConfirmDialog(null);
    action?.();
  };

  const courseErrors = useMemo(() => {
    const errors = {};
    courses.forEach((course) => {
      const credit = Number(course.credit);
      const row = {};
      const hasStoredPoint = Number.isFinite(Number(course.gradePointOverride)) && Number(course.gradePointOverride) >= 0;
      const touched = Boolean(course.name.trim() || course.credit !== '' || course.grade || hasStoredPoint);

      if (touched && (course.credit === '' || !Number.isFinite(credit) || credit <= 0 || credit > 10)) {
        row.credit = 'Use a credit value greater than 0 and up to 10.';
      }
      if (touched && !course.grade) {
        row.grade = 'Select a grade for this course.';
      } else if (course.grade && !hasStoredPoint && !gradeScale.some((grade) => grade.label === course.grade)) {
        row.grade = 'Grade is not in the active scale.';
      }

      if (Object.keys(row).length) errors[course.id] = row;
    });
    return errors;
  }, [courses, gradeScale]);

  const semester = useMemo(() => calculateSemesterGPA(courses, gradeScale), [courses, gradeScale]);
  const parsedPreviousCGPA = Number(previousCGPA);
  const parsedPreviousCredits = Number(previousCredits);
  const previousValid = firstSemester || (
    previousCGPA !== ''
    && previousCredits !== ''
    && Number.isFinite(parsedPreviousCGPA)
    && parsedPreviousCGPA >= 0
    && parsedPreviousCGPA <= workingMaxGpa
    && Number.isFinite(parsedPreviousCredits)
    && parsedPreviousCredits > 0
  );

  const overall = useMemo(
    () => calculateOverallCGPA(parsedPreviousCGPA, parsedPreviousCredits, semester.gpa, semester.credits, firstSemester),
    [parsedPreviousCGPA, parsedPreviousCredits, semester.gpa, semester.credits, firstSemester],
  );

  const priorCreditsForResult = !firstSemester && previousValid ? parsedPreviousCredits : 0;
  const priorQualityPointsForResult = !firstSemester && previousValid ? parsedPreviousCGPA * parsedPreviousCredits : 0;
  const result = {
    semesterGPA: semester.gpa,
    overallCGPA: previousValid ? overall : null,
    currentCredits: semester.credits,
    previousCredits: priorCreditsForResult,
    totalCredits: semester.credits + priorCreditsForResult,
    courseCount: semester.courseCount,
    semesterQualityPoints: semester.qualityPoints,
    totalQualityPoints: semester.qualityPoints + priorQualityPointsForResult,
  };

  const normalizedCourses = () => courses.map((course, index) => ({
    id: course.id || newId(),
    name: course.name.trim() || `Course ${index + 1}`,
    credit: Number(course.credit),
    grade: course.grade,
    gradePoint: resolveCourseGradePoint(course, gradeScale),
  })).filter((course) => Number.isFinite(course.credit) && course.credit > 0 && Number.isFinite(course.gradePoint));

  const currentSnapshot = () => ({
    id: newId(),
    semesterName: semesterName.trim() || 'Untitled Semester',
    academicYear: academicYear.trim(),
    savedAt: new Date().toISOString(),
    courses: normalizedCourses(),
    semesterGPA: result.semesterGPA,
    previousCGPA: firstSemester ? null : parsedPreviousCGPA,
    previousCredits: firstSemester ? 0 : parsedPreviousCredits,
    overallCGPA: result.overallCGPA,
    currentCredits: result.currentCredits,
    totalCredits: result.totalCredits,
    semesterQualityPoints: result.semesterQualityPoints,
    totalQualityPoints: result.totalQualityPoints,
    courseCount: result.courseCount,
    firstSemester,
    gradeScaleSnapshot: gradeScale.map((grade) => ({ id: grade.id, label: grade.label, point: Number(grade.point) })),
  });

  const validateForOutput = ({ requireName = false } = {}) => {
    if (requireName && !semesterName.trim()) return 'Enter a semester name before saving.';
    if (!result.courseCount || !Number.isFinite(result.semesterGPA)) return 'Add at least one course with valid credit and grade.';
    if (Object.keys(courseErrors).length) return 'Fix invalid or incomplete course inputs first.';
    if (!previousValid || !Number.isFinite(result.overallCGPA)) {
      return firstSemester
        ? 'Complete valid course data first.'
        : `Enter a valid previous CGPA and completed credits greater than 0. CGPA must be between 0 and ${workingMaxGpa.toFixed(2)}.`;
    }
    return null;
  };

  const saveSemester = () => {
    const error = validateForOutput({ requireName: true });
    if (error) return notify(error, 'error');
    const finalName = nextSemesterName(semesterName, history);
    setHistory((previous) => [{ ...currentSnapshot(), semesterName: finalName }, ...previous]);
    notify(`Semester saved as ${finalName}.`);
  };

  const loadSemester = (item) => {
    setSemesterName(item.semesterName);
    setAcademicYear(item.academicYear || '');
    setCourses(item.courses.map((course) => ({
      id: newId(),
      name: course.name,
      credit: String(course.credit),
      grade: course.grade,
      gradePointOverride: Number(course.gradePoint),
    })));
    setFirstSemester(Boolean(item.firstSemester));
    setPreviousCGPA(item.firstSemester ? '' : String(item.previousCGPA ?? ''));
    setPreviousCredits(item.firstSemester ? '' : String(item.previousCredits ?? ''));
    setSelectedHistory(null);
    setActiveTab('calculator');
    notify('Saved semester loaded with its historical grade points preserved.');
  };

  const duplicateSemester = (item) => {
    const duplicateName = nextSemesterName(`${item.semesterName} Copy`, history);
    const copy = {
      ...item,
      id: newId(),
      semesterName: duplicateName,
      savedAt: new Date().toISOString(),
      courses: item.courses.map((course) => ({ ...course, id: newId() })),
    };
    setHistory((previous) => [copy, ...previous]);
    notify(`Duplicated as ${duplicateName}.`);
  };

  const deleteSemester = (item) => {
    requestConfirmation({
      title: 'Delete saved semester?',
      message: `“${item.semesterName}” and its saved course details will be removed. This action cannot be undone.`,
      confirmLabel: 'Delete Semester',
      tone: 'danger',
      onConfirm: () => {
        setHistory((previous) => previous.filter((semesterItem) => semesterItem.id !== item.id));
        if (selectedHistory?.id === item.id) setSelectedHistory(null);
        notify('Semester deleted.');
      },
    });
  };

  const copySummary = async () => {
    const error = validateForOutput();
    if (error) return notify(error, 'error');
    const text = [
      `Semester: ${semesterName.trim() || 'Current Semester'}`,
      `Semester GPA: ${result.semesterGPA.toFixed(2)}`,
      `Overall CGPA: ${result.overallCGPA.toFixed(2)}`,
      `Semester Credits: ${result.currentCredits}`,
      `Total Credits: ${result.totalCredits}`,
      '',
      'Generated using CGPA Calculator by Ann Noor Muhammad Mrinmoy',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      notify('Result summary copied.');
    } catch {
      notify('Clipboard access was unavailable. Use Print / PDF or CSV instead.', 'error');
    }
  };

  const printCurrent = () => {
    const error = validateForOutput();
    if (error) return notify(error, 'error');
    setPrintItem(currentSnapshot());
    window.setTimeout(() => window.print(), 80);
  };

  const printSaved = (item) => {
    setPrintItem(item);
    window.setTimeout(() => window.print(), 80);
  };

  const csvCurrent = () => {
    const error = validateForOutput();
    if (error) return notify(error, 'error');
    exportSemesterCsv(currentSnapshot(), gradeScale);
    notify('CSV downloaded.');
  };

  const saveGradeScale = (draft) => {
    const normalized = normalizeGradeScale(draft, { fallbackToDefault: false });
    if (!normalized.valid) {
      notify(normalized.errors[0] || 'Fix the grading scale before saving.', 'error');
      return { ok: false, errors: normalized.errors };
    }
    setGradeScaleRaw(normalized.scale);
    notify('Grading scale saved. Existing history was not changed.');
    return { ok: true, errors: [] };
  };

  const exportData = () => {
    exportBackup({ history, gradeScale, theme });
    notify('Backup exported.');
  };

  const importData = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const payload = JSON.parse(await file.text());
      const validation = validateBackupPayload(payload);
      if (!validation.valid) throw new Error(validation.error);

      requestConfirmation({
        title: 'Replace saved app data?',
        message: 'Importing this backup will replace your current semester history, grading scale, and theme with the validated backup data.',
        confirmLabel: 'Import Backup',
        tone: 'primary',
        onConfirm: () => {
          setHistoryRaw(validation.data.history);
          setGradeScaleRaw(validation.data.gradeScale);
          setTheme(validation.data.theme);
          notify('Backup imported successfully.');
        },
      });
    } catch (error) {
      notify(error?.message || 'Invalid or unsupported backup JSON.', 'error');
    }
  };

  const clearAll = () => {
    requestConfirmation({
      title: 'Clear all saved data?',
      message: 'This removes saved semester history, your custom grading scale, and theme preference from this browser. It cannot be undone.',
      confirmLabel: 'Clear All Data',
      tone: 'danger',
      onConfirm: () => {
        Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key));
        setHistoryRaw([]);
        setGradeScaleRaw(defaultGradeScale.map((grade) => ({ ...grade })));
        setTheme('light');
        setSettingsOpen(false);
        notify('All saved application data cleared.');
      },
    });
  };

  const previousErrors = {
    cgpa: !firstSemester && previousCGPA !== '' && (
      !Number.isFinite(parsedPreviousCGPA) || parsedPreviousCGPA < 0 || parsedPreviousCGPA > workingMaxGpa
    ) ? `Use a CGPA from 0 to ${workingMaxGpa.toFixed(2)}.` : '',
    credits: !firstSemester && previousCredits !== '' && (
      !Number.isFinite(parsedPreviousCredits) || parsedPreviousCredits <= 0
    ) ? 'Completed credits must be greater than 0.' : '',
    pair: !firstSemester && ((previousCGPA === '') !== (previousCredits === ''))
      ? 'Enter both previous CGPA and completed credits.'
      : '',
  };

  const simulatorKey = `${courses.map((course) => `${course.id}:${course.grade}:${course.credit}:${course.name}:${course.gradePointOverride ?? ''}`).join('|')}::${gradeScale.map((grade) => `${grade.label}:${grade.point}`).join('|')}`;

  return (
    <div className="app-shell">
      <div className="page-wrap">
        <Header
          theme={theme}
          onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          onOpenSettings={() => setSettingsOpen(true)}
        />
        <NavigationTabs active={activeTab} onChange={setActiveTab} />

        {activeTab === 'calculator' && (
          <main className="calculator-layout" id="calculator-panel" role="tabpanel" aria-labelledby="calculator-tab">
            <section className="hero-card card">
              <div>
                <span className="section-kicker">Calculate smarter. Track progress. Plan your next goal.</span>
                <h2>Your academic numbers, explained clearly.</h2>
                <p>Use weighted credit-based calculations, save semester snapshots, and explore future outcomes without a backend.</p>
              </div>
              <div className="hero-metric" aria-live="polite">
                <span>Projected Overall CGPA</span>
                <strong>{Number.isFinite(result.overallCGPA) ? result.overallCGPA.toFixed(2) : '—'}</strong>
                <small>Maximum {maxGpa.toFixed(2)}</small>
              </div>
            </section>

            <section className="card setup-card">
              <div className="section-heading">
                <div><span className="section-kicker">Academic setup</span><h2>Semester Information</h2></div>
              </div>
              <div className="form-grid two-col">
                <label>
                  <span>Semester Name *</span>
                  <input value={semesterName} onChange={(event) => setSemesterName(event.target.value)} placeholder="Fall 2026" />
                </label>
                <label>
                  <span>Academic Year <small>Optional</small></span>
                  <input value={academicYear} onChange={(event) => setAcademicYear(event.target.value)} placeholder="2026–2027" />
                </label>
              </div>

              <label className="checkbox-row">
                <input type="checkbox" checked={firstSemester} onChange={(event) => setFirstSemester(event.target.checked)} />
                <span><strong>I have no previous semester record</strong><small>Overall CGPA will equal the current Semester GPA.</small></span>
              </label>

              {!firstSemester && (
                <div className="form-grid two-col previous-record">
                  <label>
                    <span>Previous CGPA</span>
                    <input
                      className={previousErrors.cgpa || previousErrors.pair ? 'invalid' : ''}
                      type="number"
                      min="0"
                      max={maxGpa}
                      step="0.01"
                      inputMode="decimal"
                      value={previousCGPA}
                      onChange={(event) => setPreviousCGPA(event.target.value)}
                      placeholder="3.60"
                    />
                    <small className="field-error">{previousErrors.cgpa || previousErrors.pair}</small>
                  </label>
                  <label>
                    <span>Previous Completed Credits</span>
                    <input
                      className={previousErrors.credits || previousErrors.pair ? 'invalid' : ''}
                      type="number"
                      min="0.1"
                      step="0.1"
                      inputMode="decimal"
                      value={previousCredits}
                      onChange={(event) => setPreviousCredits(event.target.value)}
                      placeholder="60"
                    />
                    <small className="field-error">{previousErrors.credits || previousErrors.pair}</small>
                  </label>
                </div>
              )}
            </section>

            <CourseTable courses={courses} setCourses={setCourses} gradeScale={gradeScale} errors={courseErrors} />
            <ResultSummary
              result={result}
              previousCGPA={previousCGPA}
              previousCredits={previousCredits}
              firstSemester={firstSemester}
              maxGpa={workingMaxGpa}
              onSave={saveSemester}
              onPrint={printCurrent}
              onCsv={csvCurrent}
              onCopy={copySummary}
            />
            <WhatIfSimulator
              key={simulatorKey}
              courses={courses}
              gradeScale={gradeScale}
              previousCGPA={previousCGPA}
              previousCredits={previousCredits}
              firstSemester={firstSemester}
              targetSemesterGpa={targetSemesterGpa}
              setTargetSemesterGpa={setTargetSemesterGpa}
              maxGpa={workingMaxGpa}
            />
          </main>
        )}

        {activeTab === 'history' && (
          <main id="history-panel" role="tabpanel" aria-labelledby="history-tab">
            <SemesterHistory
              history={history}
              onView={setSelectedHistory}
              onLoad={loadSemester}
              onDuplicate={duplicateSemester}
              onDelete={deleteSemester}
            />
          </main>
        )}
        {activeTab === 'analytics' && <main id="analytics-panel" role="tabpanel" aria-labelledby="analytics-tab"><AnalyticsDashboard history={history} maxGpa={maxGpa} /></main>}
        {activeTab === 'planner' && (
          <main id="planner-panel" role="tabpanel" aria-labelledby="planner-tab">
            <TargetPlanner defaults={{ currentCGPA: result.overallCGPA, currentCredits: result.totalCredits }} maxGpa={maxGpa} />
          </main>
        )}

        <footer className="footer no-print">
          <strong>CGPA Calculator</strong>
          <span>Created by Ann Noor Muhammad Mrinmoy</span>
          <small>Frontend-only • React • localStorage</small>
        </footer>
      </div>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        gradeScale={gradeScale}
        onSaveScale={saveGradeScale}
        onExport={exportData}
        onImport={importData}
        onClear={clearAll}
      />
      <HistoryDetails
        item={selectedHistory}
        onClose={() => setSelectedHistory(null)}
        onLoad={loadSemester}
        onPrint={printSaved}
        onCsv={(item) => {
          exportSemesterCsv(item, item.gradeScaleSnapshot?.length ? item.gradeScaleSnapshot : gradeScale);
          notify('CSV downloaded.');
        }}
      />
      <ConfirmDialog
        dialog={confirmDialog}
        onCancel={cancelConfirmation}
        onConfirm={acceptConfirmation}
      />
      <Toast toast={toast} />

      {printItem && (
        <section className="print-only print-sheet" aria-label="Printable academic result">
          <header className="print-header">
            <h1>CGPA Calculator</h1>
            <p className="print-creator">Created by Ann Noor Muhammad Mrinmoy</p>
            <div className="print-semester-meta">
              <h2>{printItem.semesterName}</h2>
              {printItem.academicYear && <p>Academic Year: {printItem.academicYear}</p>}
            </div>
          </header>
          <table>
            <thead>
              <tr><th>Course</th><th>Credit</th><th>Grade</th><th>Grade Point</th><th>Quality Points</th></tr>
            </thead>
            <tbody>
              {printItem.courses.map((course, index) => (
                <tr key={course.id || index}>
                  <td>{course.name || `Course ${index + 1}`}</td>
                  <td>{course.credit}</td>
                  <td>{course.grade}</td>
                  <td>{Number(course.gradePoint).toFixed(2)}</td>
                  <td>{(Number(course.credit) * Number(course.gradePoint)).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="print-summary">
            <p>Semester GPA: <strong>{Number(printItem.semesterGPA).toFixed(2)}</strong></p>
            <p>Previous CGPA: <strong>{printItem.firstSemester ? 'N/A' : Number(printItem.previousCGPA).toFixed(2)}</strong></p>
            <p>Overall CGPA: <strong>{Number(printItem.overallCGPA).toFixed(2)}</strong></p>
            <p>Previous Credits: <strong>{printItem.firstSemester ? '0' : printItem.previousCredits}</strong></p>
            <p>Semester Credits: <strong>{printItem.currentCredits}</strong></p>
            <p>Total Credits: <strong>{printItem.totalCredits}</strong></p>
          </div>
          <p className="generated">Generated on: {new Date().toLocaleString()}</p>
        </section>
      )}
    </div>
  );
}
