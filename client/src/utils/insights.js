import { addDays, startOfWeek, weekdayIndex, sessionDateKey, sessionStart, minutesOfDay, WEEKDAYS_LONG } from './dates.js';

/**
 * Personal productivity insights. Every number comes straight from the student's own sessions
 * using plain JavaScript arithmetic - no AI services involved.
 */
export function computeInsights(sessions, today) {
  const completed = sessions.filter((s) => s.status === 'Completed');

  // Most productive subject = most completed minutes (case-insensitive grouping).
  const bySubject = new Map();
  for (const s of completed) {
    const key = s.subject.trim().toLowerCase();
    const row = bySubject.get(key) || { subject: s.subject.trim(), minutes: 0, sessions: 0 };
    row.minutes += s.duration;
    row.sessions += 1;
    bySubject.set(key, row);
  }
  const mostProductiveSubject = [...bySubject.values()].sort((a, b) => b.minutes - a.minutes || b.sessions - a.sessions)[0] || null;

  // Total study time this Monday-Sunday week.
  const monday = startOfWeek(today);
  const sunday = addDays(monday, 6);
  const weeklyMinutes = completed.filter((s) => sessionDateKey(s) >= monday && sessionDateKey(s) <= sunday).reduce((n, s) => n + s.duration, 0);

  // Most consistent day = weekday with the most distinct dates that have a completed session.
  const datesByWeekday = Array.from({ length: 7 }, () => new Set());
  for (const s of completed) datesByWeekday[weekdayIndex(sessionDateKey(s))].add(sessionDateKey(s));
  let bestDay = null;
  datesByWeekday.forEach((set, i) => {
    if (set.size > 0 && (!bestDay || set.size > bestDay.dates)) bestDay = { weekday: WEEKDAYS_LONG[i], dates: set.size };
  });

  const pending = sessions.filter((s) => s.status === 'Pending');
  const now = new Date();
  const overdue = pending.filter((s) => new Date(sessionStart(s).getTime() + s.duration * 60000) < now).length;

  return {
    mostProductiveSubject,
    weeklyMinutes,
    mostConsistentDay: bestDay,
    pendingCount: pending.length,
    overdueCount: overdue,
  };
}

/**
 * Free study windows computed from existing sessions.
 * Looks at the next `days` days between `dayStart` and `dayEnd` (minutes since midnight)
 * and returns gaps of at least `minGap` minutes. Past time today is skipped.
 */
export function recommendSlots(sessions, today, now = new Date(), options = {}) {
  const { days = 3, dayStart = 8 * 60, dayEnd = 21 * 60, minGap = 45, max = 5 } = options;
  const slots = [];

  for (let i = 0; i < days; i += 1) {
    const key = addDays(today, i);
    const busy = sessions
      .filter((s) => sessionDateKey(s) === key)
      .map((s) => ({ start: minutesOfDay(s.reminderTime), end: minutesOfDay(s.reminderTime) + s.duration }))
      .sort((a, b) => a.start - b.start);

    let cursor = dayStart;
    if (key === today) {
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      cursor = Math.max(cursor, Math.ceil((nowMinutes + 15) / 15) * 15);
    }

    const pushGap = (from, to) => {
      if (to - from >= minGap) slots.push({ date: key, start: from, end: to, gap: to - from, suggestedDuration: Math.min(to - from, 60) });
    };

    for (const block of busy) {
      pushGap(cursor, block.start);
      cursor = Math.max(cursor, block.end);
    }
    pushGap(cursor, dayEnd);
  }

  return slots.slice(0, max);
}
