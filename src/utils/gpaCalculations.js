export const MAX_ALLOWED_GRADE_POINT = 10;

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export function getMaxGpa(scale) {
  const points = Array.isArray(scale)
    ? scale.map((item) => Number(item.point)).filter((point) => Number.isFinite(point) && point >= 0)
    : [];
  const maximum = points.length ? Math.max(...points) : 4;
  return maximum > 0 ? maximum : 4;
}

export function calculateQualityPoints(credit, gradePoint) {
  const normalizedCredit = Number(credit);
  const normalizedPoint = Number(gradePoint);
  if (!Number.isFinite(normalizedCredit) || !Number.isFinite(normalizedPoint) || normalizedCredit <= 0 || normalizedPoint < 0) return 0;
  return normalizedCredit * normalizedPoint;
}

export function resolveCourseGradePoint(course, scale) {
  const storedPoint = Number(course?.gradePointOverride);
  if (Number.isFinite(storedPoint) && storedPoint >= 0) return storedPoint;

  const activeGrade = Array.isArray(scale)
    ? scale.find((grade) => grade.label === course?.grade)
    : undefined;
  const activePoint = Number(activeGrade?.point);
  return Number.isFinite(activePoint) && activePoint >= 0 ? activePoint : null;
}

export function validCourses(courses, scale) {
  return (courses || []).filter((course) => {
    const credit = Number(course?.credit);
    const gradePoint = resolveCourseGradePoint(course, scale);
    return Number.isFinite(credit) && credit > 0 && Number.isFinite(gradePoint);
  });
}

export function calculateSemesterGPA(courses, scale) {
  const valid = validCourses(courses, scale);
  const credits = valid.reduce((sum, course) => sum + Number(course.credit), 0);
  const qualityPoints = valid.reduce(
    (sum, course) => sum + calculateQualityPoints(course.credit, resolveCourseGradePoint(course, scale)),
    0,
  );

  return {
    gpa: credits > 0 ? qualityPoints / credits : null,
    credits,
    qualityPoints,
    courseCount: valid.length,
  };
}

export function calculateOverallCGPA(previousCGPA, previousCredits, semesterGPA, semesterCredits, firstSemester) {
  const currentGpa = Number(semesterGPA);
  const currentCredits = Number(semesterCredits);
  if (!Number.isFinite(currentGpa) || !Number.isFinite(currentCredits) || currentCredits <= 0) return null;
  if (firstSemester) return currentGpa;

  const priorGpa = Number(previousCGPA);
  const priorCredits = Number(previousCredits);
  if (!Number.isFinite(priorGpa) || priorGpa < 0 || !Number.isFinite(priorCredits) || priorCredits <= 0) return null;

  const totalCredits = priorCredits + currentCredits;
  return ((priorGpa * priorCredits) + (currentGpa * currentCredits)) / totalCredits;
}

export function calculateRequiredFutureGPA(currentCGPA, currentCredits, futureCredits, targetCGPA) {
  const current = Number(currentCGPA);
  const credits = Number(currentCredits);
  const future = Number(futureCredits);
  const target = Number(targetCGPA);
  if (![current, credits, future, target].every(Number.isFinite) || current < 0 || target < 0 || credits <= 0 || future <= 0) return null;
  return ((target * (credits + future)) - (current * credits)) / future;
}

export function getStatusLabel(value, maxGpa) {
  if (!Number.isFinite(value) || !Number.isFinite(maxGpa) || maxGpa <= 0) return 'No result yet';
  const ratio = value / maxGpa;
  if (ratio >= 0.9) return 'Excellent';
  if (ratio >= 0.8) return 'Very Good';
  if (ratio >= 0.7) return 'Good';
  return 'Needs Improvement';
}

export function formatGpa(value) {
  return Number.isFinite(value) ? value.toFixed(2) : '—';
}
