import { defaultGradeScale } from '../data/defaultGradeScale.js';
import { calculateOverallCGPA, MAX_ALLOWED_GRADE_POINT } from './gpaCalculations.js';

export function normalizeGradeScale(input, { fallbackToDefault = true } = {}) {
  const errors = [];
  if (!Array.isArray(input) || input.length === 0) {
    return {
      scale: fallbackToDefault ? defaultGradeScale.map((grade) => ({ ...grade })) : [],
      errors: ['Add at least one grade.'],
      valid: false,
    };
  }

  const seen = new Set();
  const seenIds = new Set();
  const scale = [];

  input.forEach((grade, index) => {
    const label = String(grade?.label ?? '').trim().toUpperCase();
    const point = Number(grade?.point);
    const row = index + 1;

    if (!label) {
      errors.push(`Grade ${row}: label is required.`);
      return;
    }
    if (seen.has(label)) {
      errors.push(`Grade ${row}: “${label}” is duplicated.`);
      return;
    }
    if (!Number.isFinite(point) || point < 0 || point > MAX_ALLOWED_GRADE_POINT) {
      errors.push(`Grade ${row}: point must be between 0 and ${MAX_ALLOWED_GRADE_POINT}.`);
      return;
    }

    seen.add(label);
    const requestedId = String(grade?.id || `grade-${index}-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`);
    let id = requestedId;
    let idSuffix = 2;
    while (seenIds.has(id)) { id = `${requestedId}-${idSuffix}`; idSuffix += 1; }
    seenIds.add(id);
    scale.push({ id, label, point });
  });

  if (scale.length && Math.max(...scale.map((grade) => grade.point)) <= 0) {
    errors.push('At least one grade must have a point greater than 0.');
  }

  const valid = errors.length === 0 && scale.length > 0;
  if (!valid && fallbackToDefault) {
    return { scale: defaultGradeScale.map((grade) => ({ ...grade })), errors, valid: false };
  }
  return { scale, errors, valid };
}

export function sanitizeGradeScale(input) {
  return normalizeGradeScale(input, { fallbackToDefault: true }).scale;
}

function snapshotPoint(item, gradeLabel) {
  if (!Array.isArray(item?.gradeScaleSnapshot)) return null;
  const match = item.gradeScaleSnapshot.find((grade) => String(grade?.label || '') === String(gradeLabel || ''));
  const point = Number(match?.point);
  return Number.isFinite(point) && point >= 0 ? point : null;
}

export function sanitizeHistory(input) {
  if (!Array.isArray(input)) return [];
  const seenSemesterIds = new Set();

  return input.flatMap((item, semesterIndex) => {
    if (!item || typeof item !== 'object' || typeof item.semesterName !== 'string' || !Array.isArray(item.courses)) return [];

    const seenCourseIds = new Set();
    const courses = item.courses.flatMap((course, courseIndex) => {
      if (!course || typeof course !== 'object') return [];
      const credit = Number(course.credit);
      const directPoint = Number(course.gradePoint);
      const gradePoint = Number.isFinite(directPoint) && directPoint >= 0
        ? directPoint
        : snapshotPoint(item, course.grade);

      if (!Number.isFinite(credit) || credit <= 0 || credit > 10 || !Number.isFinite(gradePoint) || gradePoint < 0 || gradePoint > MAX_ALLOWED_GRADE_POINT) return [];

      const requestedCourseId = String(course.id || `legacy-course-${semesterIndex}-${courseIndex}`);
      let courseId = requestedCourseId;
      let courseIdSuffix = 2;
      while (seenCourseIds.has(courseId)) { courseId = `${requestedCourseId}-${courseIdSuffix}`; courseIdSuffix += 1; }
      seenCourseIds.add(courseId);

      return [{
        id: courseId,
        name: String(course.name || `Course ${courseIndex + 1}`).trim() || `Course ${courseIndex + 1}`,
        credit,
        grade: String(course.grade || '').trim(),
        gradePoint,
      }];
    });

    if (!courses.length) return [];

    const currentCredits = courses.reduce((sum, course) => sum + course.credit, 0);
    const semesterQualityPoints = courses.reduce((sum, course) => sum + (course.credit * course.gradePoint), 0);
    const semesterGPA = semesterQualityPoints / currentCredits;

    const explicitFirstSemester = item.firstSemester === true;
    const noPriorRecord = item.previousCGPA == null && (item.previousCredits == null || Number(item.previousCredits) === 0);
    const firstSemester = explicitFirstSemester || noPriorRecord;

    const previousCGPAValue = Number(item.previousCGPA);
    const previousCreditsValue = Number(item.previousCredits);
    const hasValidPriorRecord = Number.isFinite(previousCGPAValue) && previousCGPAValue >= 0
      && Number.isFinite(previousCreditsValue) && previousCreditsValue > 0;

    if (!firstSemester && !hasValidPriorRecord) return [];

    const previousCGPA = firstSemester ? null : previousCGPAValue;
    const previousCredits = firstSemester ? 0 : previousCreditsValue;
    const overallCGPA = calculateOverallCGPA(previousCGPA, previousCredits, semesterGPA, currentCredits, firstSemester);
    if (!Number.isFinite(overallCGPA)) return [];

    const savedDate = new Date(item.savedAt);
    const savedAt = Number.isFinite(savedDate.getTime()) ? savedDate.toISOString() : new Date().toISOString();
    const gradeScaleSnapshot = Array.isArray(item.gradeScaleSnapshot)
      ? item.gradeScaleSnapshot.flatMap((grade, gradeIndex) => {
        const label = String(grade?.label || '').trim();
        const point = Number(grade?.point);
        return label && Number.isFinite(point) && point >= 0 && point <= MAX_ALLOWED_GRADE_POINT
          ? [{ id: String(grade?.id || `snapshot-grade-${gradeIndex}`), label, point }]
          : [];
      })
      : [];

    const requestedSemesterId = String(item.id || `legacy-semester-${semesterIndex}`);
    let semesterId = requestedSemesterId;
    let semesterIdSuffix = 2;
    while (seenSemesterIds.has(semesterId)) { semesterId = `${requestedSemesterId}-${semesterIdSuffix}`; semesterIdSuffix += 1; }
    seenSemesterIds.add(semesterId);

    return [{
      ...item,
      id: semesterId,
      semesterName: item.semesterName.trim() || `Semester ${semesterIndex + 1}`,
      academicYear: typeof item.academicYear === 'string' ? item.academicYear.trim() : '',
      savedAt,
      courses,
      semesterGPA,
      previousCGPA,
      previousCredits,
      overallCGPA,
      currentCredits,
      totalCredits: previousCredits + currentCredits,
      semesterQualityPoints,
      totalQualityPoints: semesterQualityPoints + (previousCredits * (previousCGPA || 0)),
      courseCount: courses.length,
      firstSemester,
      gradeScaleSnapshot,
    }];
  });
}

export function validateBackupPayload(payload) {
  if (!payload || typeof payload !== 'object' || !Array.isArray(payload.history) || !Array.isArray(payload.gradeScale)) {
    return { valid: false, error: 'Backup must contain history and gradeScale arrays.' };
  }


  if (payload.version != null) {
    const version = Number(payload.version);
    if (!Number.isFinite(version) || version < 1 || version > 1) {
      return { valid: false, error: 'This backup version is not supported by the current application.' };
    }
  }

  const scaleResult = normalizeGradeScale(payload.gradeScale, { fallbackToDefault: false });
  if (!scaleResult.valid) {
    return { valid: false, error: scaleResult.errors[0] || 'The grading scale in this backup is invalid.' };
  }

  const history = sanitizeHistory(payload.history);
  if (payload.history.length > 0 && history.length === 0) {
    return { valid: false, error: 'The backup contains semester history, but none of it is valid.' };
  }
  if (history.length !== payload.history.length) {
    return { valid: false, error: 'One or more saved semesters in this backup are invalid. No data was replaced.' };
  }

  return {
    valid: true,
    data: {
      history,
      gradeScale: scaleResult.scale,
      theme: payload.theme === 'dark' ? 'dark' : 'light',
    },
  };
}
