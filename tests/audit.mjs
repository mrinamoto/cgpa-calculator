import assert from 'node:assert/strict';
import { defaultGradeScale } from '../src/data/defaultGradeScale.js';
import { normalizeGradeScale, sanitizeHistory, validateBackupPayload } from '../src/utils/dataValidation.js';
import { buildSemesterCsv, escapeCsvCell, slugify } from '../src/utils/exportUtils.js';
import { loadStorage, safeParse, saveStorage } from '../src/utils/storage.js';

const duplicateScale = normalizeGradeScale([
  { id: '1', label: 'A', point: 4 },
  { id: '2', label: 'a', point: 3.8 },
], { fallbackToDefault: false });
assert.equal(duplicateScale.valid, false);
assert.ok(duplicateScale.errors.some((error) => error.includes('duplicated')));

const negativeScale = normalizeGradeScale([{ id: 'x', label: 'A', point: -1 }], { fallbackToDefault: false });
assert.equal(negativeScale.valid, false);

const zeroOnlyScale = normalizeGradeScale([{ id: 'x', label: 'F', point: 0 }], { fallbackToDefault: false });
assert.equal(zeroOnlyScale.valid, false);

const customScale = normalizeGradeScale([
  { id: 'a', label: 'a+', point: '5' },
  { id: 'f', label: 'f', point: '0' },
], { fallbackToDefault: false });
assert.equal(customScale.valid, true);
assert.deepEqual(customScale.scale.map((grade) => [grade.label, grade.point]), [['A+', 5], ['F', 0]]);

const history = sanitizeHistory([{
  id: 'semester-1',
  semesterName: 'Fall 2026',
  savedAt: '2026-12-20T10:00:00.000Z',
  firstSemester: false,
  previousCGPA: 3.6,
  previousCredits: 60,
  semesterGPA: 0.1, // deliberately wrong stored value; sanitizer must recompute.
  overallCGPA: 0.2,
  courses: [
    { id: 'c1', name: 'Database, Systems', credit: 3, grade: 'A', gradePoint: 4 },
    { id: 'c2', name: 'Compiler "Design"', credit: 3, grade: 'B+', gradePoint: 3.5 },
  ],
  gradeScaleSnapshot: defaultGradeScale,
}]);
assert.equal(history.length, 1);
assert.equal(history[0].semesterGPA, 3.75);
assert.ok(Math.abs(history[0].overallCGPA - ((3.6 * 60 + 3.75 * 6) / 66)) < 1e-12);
assert.equal(history[0].currentCredits, 6);
assert.equal(history[0].totalCredits, 66);

const invalidHistory = sanitizeHistory([{ semesterName: 'Broken', courses: [], firstSemester: false }]);
assert.deepEqual(invalidHistory, []);

const backup = validateBackupPayload({ version: 1, history, gradeScale: defaultGradeScale, theme: 'dark' });
assert.equal(backup.valid, true);
assert.equal(backup.data.theme, 'dark');
const badBackup = validateBackupPayload({ history: 'not-array', gradeScale: [] });
assert.equal(badBackup.valid, false);

const mixedInvalidBackup = validateBackupPayload({
  version: 1,
  history: [history[0], { semesterName: 'Broken semester', courses: [] }],
  gradeScale: defaultGradeScale,
  theme: 'light',
});
assert.equal(mixedInvalidBackup.valid, false);

const outOfRangeHistory = sanitizeHistory([{
  semesterName: 'Out of range',
  firstSemester: true,
  courses: [{ name: 'Invalid', credit: 3, grade: 'A', gradePoint: 11 }],
}]);
assert.deepEqual(outOfRangeHistory, []);

assert.deepEqual(safeParse('{"ok":true}', {}), { ok: true });
assert.deepEqual(safeParse('{broken', { fallback: true }), { fallback: true });

const memoryStorage = new Map();
globalThis.window = {
  localStorage: {
    getItem: (key) => memoryStorage.has(key) ? memoryStorage.get(key) : null,
    setItem: (key, value) => memoryStorage.set(key, value),
  },
};
assert.equal(saveStorage('audit.key', { saved: true }), true);
assert.deepEqual(loadStorage('audit.key', {}), { saved: true });
memoryStorage.set('audit.bad', '{broken');
assert.deepEqual(loadStorage('audit.bad', { fallback: true }), { fallback: true });
globalThis.window.localStorage.getItem = () => { throw new Error('storage unavailable'); };
assert.deepEqual(loadStorage('audit.throw', { safe: true }), { safe: true });
delete globalThis.window;
assert.equal(slugify('Fall 2026 / CSE'), 'fall-2026-cse');
assert.equal(escapeCsvCell('Compiler "Design", Lab'), '"Compiler ""Design"", Lab"');

const csv = buildSemesterCsv(history[0], defaultGradeScale);
assert.ok(csv.includes('"Database, Systems"'));
assert.ok(csv.includes('"Compiler ""Design"""'));
assert.ok(csv.includes('"Semester GPA","3.75"'));

process.stdout.write('Data, storage, history, and export audit passed.\n');
