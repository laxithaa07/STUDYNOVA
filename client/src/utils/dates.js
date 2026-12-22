/**
 * Calendar helpers built around "date keys" ("YYYY-MM-DD") in the user's LOCAL time zone.
 * A study session's date is stored as a key, so it never shifts when time zones change.
 */
export const WEEKDAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const WEEKDAYS_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const pad = (n) => String(n).padStart(2, '0');

export const toDateKey = (date = new Date()) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Local midnight of a date key. */
export const keyToDate = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (key, n) => {
  const d = keyToDate(key);
  d.setDate(d.getDate() + n);
  return toDateKey(d);
};

/** Monday = 0 ... Sunday = 6 */
export const weekdayIndex = (key) => (keyToDate(key).getDay() + 6) % 7;

export const startOfWeek = (key) => addDays(key, -weekdayIndex(key));

/** The calendar date of a study session returned by the API (ISO string -> "YYYY-MM-DD"). */
export const sessionDateKey = (session) => String(session.studyDate).slice(0, 10);

export const formatLongDate = (key) => {
  const d = keyToDate(key);
  return `${WEEKDAYS_LONG[weekdayIndex(key)]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

export const formatShortDate = (key) => {
  const d = keyToDate(key);
  return `${WEEKDAYS_SHORT[weekdayIndex(key)]}, ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;
};

export const formatMonthYear = (year, month) => `${MONTHS[month]} ${year}`;

export const minutesOfDay = (hhmm) => parseInt(hhmm.slice(0, 2), 10) * 60 + parseInt(hhmm.slice(3, 5), 10);

export const minutesToHHMM = (total) => `${pad(Math.floor(total / 60) % 24)}:${pad(total % 60)}`;

/** "14:05" -> "2:05 PM" */
export const formatTime = (hhmm) => {
  const h = parseInt(hhmm.slice(0, 2), 10);
  const m = hhmm.slice(3, 5);
  return `${h % 12 === 0 ? 12 : h % 12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
};

/** 90 -> "1h 30m" */
export const formatDuration = (minutes) => {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest ? `${h}h ${rest}m` : `${h}h`;
};

/** Local start time of a study session. */
export const sessionStart = (session) => {
  const [y, mo, d] = sessionDateKey(session).split('-').map(Number);
  return new Date(y, mo - 1, d, parseInt(session.reminderTime.slice(0, 2), 10), parseInt(session.reminderTime.slice(3, 5), 10));
};

export const sessionEnd = (session) => new Date(sessionStart(session).getTime() + session.duration * 60000);

/** 42 date keys (6 weeks, Monday first) covering a month, for calendar grids. */
export const monthGrid = (year, month) => {
  const first = toDateKey(new Date(year, month, 1));
  const start = startOfWeek(first);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
};

export const greetingFor = (date = new Date()) => {
  const h = date.getHours();
  if (h < 5) return 'Still up';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 21) return 'Good evening';
  return 'Good night';
};
