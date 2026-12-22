import { sessionDateKey } from './dates.js';

const percent = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

/** Totals across all of a student's sessions. */
export function overallStats(sessions) {
  const completed = sessions.filter((s) => s.status === 'Completed');
  return {
    total: sessions.length,
    completed: completed.length,
    pending: sessions.length - completed.length,
    minutesStudied: completed.reduce((sum, s) => sum + s.duration, 0),
  };
}

/** Totals for one calendar day. */
export function dayStats(sessions, key) {
  const day = sessions.filter((s) => sessionDateKey(s) === key);
  const done = day.filter((s) => s.status === 'Completed');
  return {
    total: day.length,
    completed: done.length,
    pending: day.length - done.length,
    minutesCompleted: done.reduce((sum, s) => sum + s.duration, 0),
    minutesPlanned: day.reduce((sum, s) => sum + s.duration, 0),
    percent: percent(done.length, day.length),
  };
}
