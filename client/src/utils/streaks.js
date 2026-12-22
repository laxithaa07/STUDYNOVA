import { addDays, startOfWeek, sessionDateKey, WEEKDAYS_SHORT } from './dates.js';

/**
 * Streak = consecutive CALENDAR days that each have at least one completed study session.
 * A session belongs to the day it was scheduled for (its study date).
 * The current streak stays alive through today: if today has no completed session yet,
 * the streak is counted back from yesterday.
 */
export function computeStreaks(sessions, today) {
  const days = new Set(sessions.filter((s) => s.status === 'Completed').map(sessionDateKey));

  let cursor = days.has(today) ? today : addDays(today, -1);
  let current = 0;
  while (days.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  let best = 0;
  let run = 0;
  let previous = null;
  for (const key of [...days].sort()) {
    run = previous && addDays(previous, 1) === key ? run + 1 : 1;
    best = Math.max(best, run);
    previous = key;
  }

  const monday = startOfWeek(today);
  const week = WEEKDAYS_SHORT.map((label, i) => {
    const key = addDays(monday, i);
    return { key, label, active: days.has(key), isToday: key === today, isFuture: key > today };
  });

  let activeLast7 = 0;
  for (let i = 0; i < 7; i += 1) if (days.has(addDays(today, -i))) activeLast7 += 1;

  return {
    current,
    best,
    todayDone: days.has(today),
    week,
    activeLast7,
    weeklyConsistency: Math.round((activeLast7 / 7) * 100),
    message: streakMessage(current, days.has(today), days.size),
  };
}

export function streakMessage(current, todayDone, totalActiveDays = 0) {
  if (current === 0) {
    return totalActiveDays === 0
      ? 'Complete your first session to light up your streak.'
      : 'A fresh start is one session away. Complete one today to restart your streak.';
  }
  if (!todayDone) return `Your ${current}-day streak is alive. Complete a session today to keep it going.`;
  if (current === 1) return 'Day one done. Come back tomorrow and build momentum.';
  if (current < 5) return `${current} days in a row. Nice rhythm, keep it steady.`;
  if (current < 10) return `${current} days strong. Your consistency is becoming a habit.`;
  return `${current} days of focus. That is real discipline.`;
}
