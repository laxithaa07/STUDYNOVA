const test = require('node:test');
const assert = require('node:assert/strict');
const { isValidDateKey, parseDateKey, addDays, weekStart, weekdayIndex } = require('../utils/dateKeys');
const { validateRegister, validateLogin, validateProfile, validateSession, validateStatus } = require('../utils/validators');
const { findOverlaps } = require('../utils/overlap');
const { dailyAnalytics, weeklyAnalytics, subjectAnalytics } = require('../utils/analyticsCalc');

const S = (date, subject, duration, status) => ({ studyDate: new Date(`${date}T00:00:00.000Z`), subject, duration, status });

test('date keys: validation, arithmetic and week start', () => {
  assert.equal(isValidDateKey('2026-12-20'), true);
  assert.equal(isValidDateKey('2026-02-30'), false);
  assert.equal(isValidDateKey('2026-2-3'), false);
  assert.equal(isValidDateKey(['2026-12-20']), false);
  assert.equal(parseDateKey('nope'), null);
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(weekdayIndex('2026-12-20'), 6); // Sunday
  assert.equal(weekStart('2026-12-20'), '2026-12-14'); // Monday
  assert.equal(weekStart('2026-12-14'), '2026-12-14');
});

test('register validation', () => {
  const ok = validateRegister({ name: 'Asha', email: 'ASHA@Mail.com ', password: 'abcdefg1', confirmPassword: 'abcdefg1' });
  assert.equal(ok.errors.length, 0);
  assert.equal(ok.value.email, 'asha@mail.com');

  const bad = validateRegister({ name: 'A', email: 'x', password: 'short', confirmPassword: 'other' });
  assert.deepEqual(bad.errors.map((e) => e.field).sort(), ['confirmPassword', 'email', 'name', 'password']);

  assert.equal(validateRegister({ name: 'Asha', email: 'a@b.co', password: 'onlyletters', confirmPassword: 'onlyletters' }).errors[0].field, 'password');
  // NoSQL-injection style payloads are rejected because values must be strings
  assert.ok(validateLogin({ email: { $gt: '' }, password: { $gt: '' } }).errors.length >= 2);
});

test('profile validation accepts HTTPS images and rejects unsafe or malformed URLs', () => {
  const valid = validateProfile({ name: 'Asha', avatarUrl: 'https://images.example.com/asha.png' });
  assert.deepEqual(valid.errors, []);
  assert.deepEqual(valid.value, { name: 'Asha', avatarUrl: 'https://images.example.com/asha.png' });

  assert.deepEqual(validateProfile({ name: 'A', avatarUrl: 'javascript:alert(1)' }).errors.map((error) => error.field).sort(), ['avatarUrl', 'name']);
  assert.equal(validateProfile({ name: 'Asha', avatarUrl: 'http://images.example.com/asha.png' }).errors[0].field, 'avatarUrl');
  assert.equal(validateProfile({ name: 'Asha', avatarUrl: '' }).errors.length, 0);
});

test('session validation', () => {
  const good = validateSession({ subject: ' Maths ', topic: 'Algebra', studyDate: '2026-12-20', duration: '45', reminderTime: '09:30', notes: '' });
  assert.equal(good.errors.length, 0);
  assert.equal(good.value.subject, 'Maths');
  assert.equal(good.value.duration, 45);
  assert.equal(good.value.studyDate.toISOString(), '2026-12-20T00:00:00.000Z');
  assert.equal(good.value.status, undefined);

  const fields = (b) => validateSession(b).errors.map((e) => e.field);
  const base = { subject: 'S', topic: 'T', studyDate: '2026-12-20', duration: 30, reminderTime: '10:00' };
  assert.deepEqual(fields({ ...base, duration: 0 }), ['duration']);
  assert.deepEqual(fields({ ...base, duration: 1.5 }), ['duration']);
  assert.deepEqual(fields({ ...base, duration: -5 }), ['duration']);
  assert.deepEqual(fields({ ...base, reminderTime: '24:00' }), ['reminderTime']);
  assert.deepEqual(fields({ ...base, studyDate: '2026-13-01' }), ['studyDate']);
  assert.deepEqual(fields({ ...base, status: 'Done' }), ['status']);
  assert.deepEqual(fields({}).sort(), ['duration', 'reminderTime', 'studyDate', 'subject', 'topic']);
  assert.equal(validateStatus({ status: 'Completed' }).errors.length, 0);
  assert.equal(validateStatus({ status: 'x' }).errors.length, 1);
});

test('overlap detection', () => {
  const existing = [{ _id: 'a', subject: 'X', topic: 't', reminderTime: '10:00', duration: 60 }];
  assert.equal(findOverlaps(existing, { reminderTime: '10:30', duration: 30 }).length, 1); // inside
  assert.equal(findOverlaps(existing, { reminderTime: '09:30', duration: 45 }).length, 1); // starts before, ends inside
  assert.equal(findOverlaps(existing, { reminderTime: '11:00', duration: 30 }).length, 0); // back to back is fine
  assert.equal(findOverlaps(existing, { reminderTime: '09:00', duration: 60 }).length, 0); // ends exactly at start
});

test('daily analytics', () => {
  const sessions = [S('2026-12-20', 'A', 30, 'Completed'), S('2026-12-20', 'B', 45, 'Pending'), S('2026-12-19', 'A', 60, 'Completed')];
  const d = dailyAnalytics(sessions, '2026-12-20', 7);
  assert.equal(d.today.totalSessions, 2);
  assert.equal(d.today.completionPercent, 50);
  assert.equal(d.today.minutesCompleted, 30);
  assert.equal(d.today.minutesPlanned, 75);
  assert.equal(d.days.length, 7);
  assert.equal(d.days[6].date, '2026-12-20');
  assert.equal(d.days[5].completedMinutes, 60);
  assert.equal(d.days[0].date, '2026-12-14');
});

test('weekly analytics', () => {
  // Week of Mon 2026-12-14 .. Sun 2026-12-20
  const sessions = [
    S('2026-12-14', 'A', 60, 'Completed'),
    S('2026-12-15', 'A', 30, 'Completed'),
    S('2026-12-16', 'B', 30, 'Pending'),
    S('2026-12-20', 'B', 30, 'Pending'),
    S('2026-12-07', 'A', 90, 'Completed'), // previous Monday
  ];
  const w = weeklyAnalytics(sessions, '2026-12-20');
  assert.equal(w.weekStart, '2026-12-14');
  assert.equal(w.weekEnd, '2026-12-20');
  assert.equal(w.totals.completed, 2);
  assert.equal(w.totals.pending, 2);
  assert.equal(w.totals.productivityPercent, 50);
  assert.equal(w.totals.completedMinutes, 90);
  assert.equal(w.totals.activeDays, 2);
  assert.equal(w.previousWeek.completedMinutes, 90);
  assert.equal(w.consistency.activeDaysLast7, 2);
  assert.equal(w.consistency.percent, 29);
  assert.equal(w.trend.length, 4);
  assert.equal(w.trend[3].weekStart, '2026-12-14');
  assert.equal(w.mostConsistentDay.weekday, 'Monday'); // two distinct Mondays
  assert.equal(weeklyAnalytics([], '2026-12-20').mostConsistentDay, null);
});

test('subject analytics', () => {
  const sessions = [S('2026-12-20', 'Maths', 30, 'Completed'), S('2026-12-20', 'maths ', 30, 'Pending'), S('2026-12-20', 'ML', 90, 'Completed')];
  const r = subjectAnalytics(sessions);
  assert.equal(r.basis, 'completed');
  assert.equal(r.subjects.length, 2);
  assert.equal(r.subjects[0].subject, 'ML');
  assert.equal(r.subjects[0].sharePercent, 75);
  const maths = r.subjects.find((s) => s.subject === 'Maths');
  assert.equal(maths.totalSessions, 2);
  assert.equal(maths.completionPercent, 50);
  assert.deepEqual(r.overall, { completed: 2, pending: 1, total: 3, completedMinutes: 120, plannedMinutes: 150 });
  assert.equal(subjectAnalytics([S('2026-12-20', 'X', 40, 'Pending')]).basis, 'planned');
});
