/**
 * Pure analytics calculations (no database access) so they are easy to read and test.
 * "Study minutes" always means minutes of COMPLETED sessions; "planned" means every session.
 * A day counts as "active" when at least one session scheduled on it is completed.
 */
const { addDays, weekStart, weekdayIndex, dateKeyOf, WEEKDAY_LABELS, WEEKDAY_NAMES } = require('./dateKeys');

const pct = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : 0);
const isDone = (s) => s.status === 'Completed';

function bucketByDate(sessions) {
  const map = new Map();
  for (const s of sessions) {
    const key = dateKeyOf(s);
    const b = map.get(key) || { completed: 0, pending: 0, completedMinutes: 0, plannedMinutes: 0 };
    if (isDone(s)) {
      b.completed += 1;
      b.completedMinutes += s.duration;
    } else {
      b.pending += 1;
    }
    b.plannedMinutes += s.duration;
    map.set(key, b);
  }
  return map;
}

const EMPTY = Object.freeze({ completed: 0, pending: 0, completedMinutes: 0, plannedMinutes: 0 });
const bucket = (map, key) => map.get(key) || EMPTY;

function dayEntry(map, key) {
  const b = bucket(map, key);
  return {
    date: key,
    weekday: WEEKDAY_LABELS[weekdayIndex(key)],
    completed: b.completed,
    pending: b.pending,
    completedMinutes: b.completedMinutes,
    plannedMinutes: b.plannedMinutes,
  };
}

function sumRange(map, startKey, count) {
  const total = { completed: 0, pending: 0, completedMinutes: 0, plannedMinutes: 0, activeDays: 0 };
  for (let i = 0; i < count; i += 1) {
    const b = bucket(map, addDays(startKey, i));
    total.completed += b.completed;
    total.pending += b.pending;
    total.completedMinutes += b.completedMinutes;
    total.plannedMinutes += b.plannedMinutes;
    if (b.completed > 0) total.activeDays += 1;
  }
  return total;
}

/** Today's summary + the last `days` days (oldest first). */
function dailyAnalytics(sessions, today, days = 7) {
  const map = bucketByDate(sessions);
  const t = bucket(map, today);
  const totalSessions = t.completed + t.pending;

  const list = [];
  for (let i = days - 1; i >= 0; i -= 1) list.push(dayEntry(map, addDays(today, -i)));

  return {
    today: {
      date: today,
      totalSessions,
      completedSessions: t.completed,
      pendingSessions: t.pending,
      minutesCompleted: t.completedMinutes,
      minutesPlanned: t.plannedMinutes,
      completionPercent: pct(t.completed, totalSessions),
    },
    days: list,
  };
}

/** Current Monday-Sunday week, previous week, 4-week trend and consistency. */
function weeklyAnalytics(sessions, today) {
  const map = bucketByDate(sessions);
  const start = weekStart(today);

  const days = [];
  for (let i = 0; i < 7; i += 1) days.push(dayEntry(map, addDays(start, i)));

  const week = sumRange(map, start, 7);
  const prev = sumRange(map, addDays(start, -7), 7);
  const total = week.completed + week.pending;
  const prevTotal = prev.completed + prev.pending;

  const trend = [];
  for (let w = 3; w >= 0; w -= 1) {
    const ws = addDays(start, -7 * w);
    const s = sumRange(map, ws, 7);
    trend.push({
      weekStart: ws,
      completedMinutes: s.completedMinutes,
      completedSessions: s.completed,
      productivityPercent: pct(s.completed, s.completed + s.pending),
    });
  }

  // Consistency = active days in the rolling last 7 days (including today) / 7.
  const rolling = sumRange(map, addDays(today, -6), 7);

  // Most consistent weekday across all history: the weekday with the most distinct active dates.
  const byWeekday = Array.from({ length: 7 }, () => new Set());
  for (const s of sessions) if (isDone(s)) byWeekday[weekdayIndex(dateKeyOf(s))].add(dateKeyOf(s));
  let best = -1;
  let bestCount = 0;
  byWeekday.forEach((set, i) => {
    if (set.size > bestCount) {
      best = i;
      bestCount = set.size;
    }
  });

  return {
    weekStart: start,
    weekEnd: addDays(start, 6),
    days,
    totals: {
      sessions: total,
      completed: week.completed,
      pending: week.pending,
      completedMinutes: week.completedMinutes,
      plannedMinutes: week.plannedMinutes,
      productivityPercent: pct(week.completed, total),
      activeDays: week.activeDays,
    },
    previousWeek: {
      completedMinutes: prev.completedMinutes,
      productivityPercent: pct(prev.completed, prevTotal),
    },
    consistency: {
      activeDaysLast7: rolling.activeDays,
      percent: pct(rolling.activeDays, 7),
    },
    trend,
    mostConsistentDay: best === -1 ? null : { weekday: WEEKDAY_NAMES[best], activeDates: bestCount },
  };
}

/** Per-subject statistics (case-insensitive grouping). */
function subjectAnalytics(sessions) {
  const map = new Map();
  for (const s of sessions) {
    const key = s.subject.trim().toLowerCase();
    const row = map.get(key) || {
      subject: s.subject.trim(),
      totalSessions: 0,
      completedSessions: 0,
      pendingSessions: 0,
      completedMinutes: 0,
      plannedMinutes: 0,
    };
    row.totalSessions += 1;
    if (isDone(s)) {
      row.completedSessions += 1;
      row.completedMinutes += s.duration;
    } else {
      row.pendingSessions += 1;
    }
    row.plannedMinutes += s.duration;
    map.set(key, row);
  }

  const rows = [...map.values()];
  const completedTotal = rows.reduce((n, r) => n + r.completedMinutes, 0);
  const plannedTotal = rows.reduce((n, r) => n + r.plannedMinutes, 0);
  const basis = completedTotal > 0 ? 'completed' : 'planned';
  const denominator = basis === 'completed' ? completedTotal : plannedTotal;

  const subjects = rows
    .map((r) => ({
      ...r,
      completionPercent: pct(r.completedSessions, r.totalSessions),
      sharePercent: pct(basis === 'completed' ? r.completedMinutes : r.plannedMinutes, denominator),
    }))
    .sort((a, b) => b.completedMinutes - a.completedMinutes || b.totalSessions - a.totalSessions || a.subject.localeCompare(b.subject));

  const completed = rows.reduce((n, r) => n + r.completedSessions, 0);
  const pending = rows.reduce((n, r) => n + r.pendingSessions, 0);

  return {
    basis,
    subjects,
    overall: { completed, pending, total: completed + pending, completedMinutes: completedTotal, plannedMinutes: plannedTotal },
  };
}

module.exports = { dailyAnalytics, weeklyAnalytics, subjectAnalytics, pct };
