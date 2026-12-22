import { sessionDateKey, minutesOfDay } from './dates.js';

/**
 * Sessions of the same date whose time range overlaps the candidate's.
 * @param sessions   all the student's sessions
 * @param candidate  { studyDate: 'YYYY-MM-DD', reminderTime: 'HH:MM', duration: number }
 * @param ignoreId   the session being edited (so it does not clash with itself)
 */
export function findOverlaps(sessions, candidate, ignoreId = null) {
  if (!candidate.studyDate || !candidate.reminderTime || !(Number(candidate.duration) > 0)) return [];
  const start = minutesOfDay(candidate.reminderTime);
  const end = start + Number(candidate.duration);

  return sessions.filter((s) => {
    if (ignoreId && s._id === ignoreId) return false;
    if (sessionDateKey(s) !== candidate.studyDate) return false;
    const otherStart = minutesOfDay(s.reminderTime);
    return start < otherStart + s.duration && otherStart < end;
  });
}
