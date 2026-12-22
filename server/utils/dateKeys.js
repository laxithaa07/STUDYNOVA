/**
 * Calendar-date helpers that work on "YYYY-MM-DD" strings (date keys).
 * Everything is done in UTC so results never shift with server time zones.
 */
const DAY_MS = 86400000;
const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKDAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function toUTCDate(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function toKey(date) {
  return date.toISOString().slice(0, 10);
}

function isValidDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = toUTCDate(value);
  return !Number.isNaN(date.getTime()) && toKey(date) === value;
}

/** Parses "YYYY-MM-DD" into a Date at 00:00 UTC, or returns null when invalid. */
function parseDateKey(value) {
  return isValidDateKey(value) ? toUTCDate(value) : null;
}

function addDays(key, n) {
  return toKey(new Date(toUTCDate(key).getTime() + n * DAY_MS));
}

/** Monday = 0 ... Sunday = 6 */
function weekdayIndex(key) {
  return (toUTCDate(key).getUTCDay() + 6) % 7;
}

function weekStart(key) {
  return addDays(key, -weekdayIndex(key));
}

function todayKeyUTC() {
  return toKey(new Date());
}

/** The calendar date stored on a study session, as a key. */
function dateKeyOf(session) {
  const value = session.studyDate instanceof Date ? session.studyDate.toISOString() : String(session.studyDate);
  return value.slice(0, 10);
}

module.exports = {
  WEEKDAY_LABELS,
  WEEKDAY_NAMES,
  isValidDateKey,
  parseDateKey,
  addDays,
  weekdayIndex,
  weekStart,
  todayKeyUTC,
  dateKeyOf,
};
