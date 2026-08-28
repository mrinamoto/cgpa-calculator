import assert from 'node:assert/strict';
import {
  calculateOverallCGPA,
  calculateQualityPoints,
  calculateRequiredFutureGPA,
  calculateSemesterGPA,
  getMaxGpa,
  resolveCourseGradePoint,
} from '../src/utils/gpaCalculations.js';

const scale = [
  { id: 'a', label: 'A', point: 4.0 },
  { id: 'b-plus', label: 'B+', point: 3.5 },
  { id: 'c', label: 'C', point: 2.0 },
  { id: 'f', label: 'F', point: 0 },
];

// Equal-credit reference example: (3×4 + 3×3.5) / 6 = 3.75.
const reference = calculateSemesterGPA([
  { credit: 3, grade: 'A' },
  { credit: 3, grade: 'B+' },
], scale);
assert.equal(reference.gpa, 3.75);
assert.equal(reference.credits, 6);
assert.equal(reference.qualityPoints, 22.5);

// Different credits prove that GPA is weighted, not a simple grade-point average.
const weighted = calculateSemesterGPA([
  { credit: 4, grade: 'A' },
  { credit: 1, grade: 'C' },
], scale);
assert.ok(Math.abs(weighted.gpa - 3.6) < 1e-12);
assert.notEqual(weighted.gpa, 3.0); // Simple average would incorrectly be (4 + 2) / 2 = 3.0.

// Decimal credits and a zero-point F grade are valid.
const decimal = calculateSemesterGPA([
  { credit: 1.5, grade: 'A' },
  { credit: 2.5, grade: 'F' },
], scale);
assert.equal(decimal.credits, 4);
assert.equal(decimal.qualityPoints, 6);
assert.equal(decimal.gpa, 1.5);

assert.equal(calculateQualityPoints(4, 3.7), 14.8);
assert.equal(calculateQualityPoints(3, 0), 0);

// Loaded historical courses can preserve a stored grade point after the active scale changes.
assert.equal(resolveCourseGradePoint({ grade: 'A', gradePointOverride: 3.75 }, scale), 3.75);
assert.ok(Math.abs(calculateSemesterGPA([{ credit: 3, grade: 'OLD', gradePointOverride: 3.2 }], scale).gpa - 3.2) < 1e-12);

// Overall CGPA uses quality-point weighting.
const cumulative = calculateOverallCGPA(3.6, 60, 3.8, 15, false);
assert.ok(Math.abs(cumulative - 3.64) < 1e-12);
assert.notEqual(cumulative, 3.7); // Incorrect simple average.
assert.equal(calculateOverallCGPA(0, 0, 3.75, 15, true), 3.75);
assert.equal(calculateOverallCGPA(3.6, 0, 3.8, 15, false), null);
assert.equal(calculateOverallCGPA(3.6, '', 3.8, 15, false), null);

// Target planner datasets.
assert.equal(calculateRequiredFutureGPA(3.5, 60, 15, 3.6), 4); // normal / near maximum
assert.equal(calculateRequiredFutureGPA(3.6, 60, 15, 3.6), 3.6); // target equals current
assert.ok(calculateRequiredFutureGPA(3.8, 90, 15, 3.6) < 3.6); // easier target than current CGPA
assert.ok(calculateRequiredFutureGPA(3.5, 60, 15, 3.9) > 4); // impossible on a 4.00 scale
assert.equal(calculateRequiredFutureGPA(4.2, 60, 15, 4.36), 5); // valid under a custom 5.00 maximum
assert.equal(getMaxGpa([{ point: 4 }, { point: 5 }]), 5);

const invalid = calculateSemesterGPA([
  { credit: 0, grade: 'A' },
  { credit: -3, grade: 'A' },
  { credit: 3, grade: 'UNKNOWN' },
], scale);
assert.equal(invalid.gpa, null);
assert.equal(invalid.credits, 0);

process.stdout.write('Calculation audit passed.\n');
