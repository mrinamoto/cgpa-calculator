function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function escapeCsvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

export function buildSemesterCsv(semester, scale = []) {
  const header = ['Course Name', 'Credit', 'Grade', 'Grade Point', 'Quality Points'];
  const rows = (semester.courses || []).map((course, index) => {
    const scalePoint = scale.find((grade) => grade.label === course.grade)?.point;
    const storedPoint = Number(course.gradePoint);
    const gradePoint = Number.isFinite(storedPoint) ? storedPoint : Number(scalePoint ?? 0);
    const name = course.name?.trim() || `Course ${index + 1}`;
    return [name, course.credit, course.grade, gradePoint, Number(course.credit || 0) * gradePoint];
  });
  const summary = [
    [],
    ['Semester GPA', semester.semesterGPA],
    ['Previous CGPA', semester.firstSemester ? 'N/A' : semester.previousCGPA],
    ['Overall CGPA', semester.overallCGPA],
    ['Previous Credits', semester.firstSemester ? 0 : semester.previousCredits],
    ['Semester Credits', semester.currentCredits],
    ['Total Credits', semester.totalCredits],
  ];

  return [header, ...rows, ...summary]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');
}

export function exportSemesterCsv(semester, scale) {
  const csv = `\uFEFF${buildSemesterCsv(semester, scale)}`;
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `${slugify(semester.semesterName || 'semester')}.csv`);
}

export function exportBackup(payload) {
  downloadBlob(
    new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), ...payload }, null, 2)], { type: 'application/json;charset=utf-8' }),
    'cgpa-calculator-backup.json',
  );
}

export function slugify(value) {
  return String(value || 'semester').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'semester';
}
