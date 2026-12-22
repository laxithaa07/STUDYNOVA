import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, toDateKey, startOfWeek, weekdayIndex, formatTime, formatDuration, monthGrid, sessionStart } from '../src/utils/dates.js';
import { getReminderStatus, describeReminder, REMINDER } from '../src/utils/reminders.js';
import { computeStreaks } from '../src/utils/streaks.js';
import { overallStats, dayStats } from '../src/utils/summary.js';
import { computeInsights, recommendSlots } from '../src/utils/insights.js';
import { findOverlaps } from '../src/utils/overlap.js';
import { subjectColor } from '../src/utils/colors.js';
import { validateSessionForm, validateRegister } from '../src/utils/validation.js';

const mk = (date, time, duration, status = 'Pending', subject = 'Maths') => ({
  _id: `${date}-${time}`,
  subject,
  topic: 't',
  studyDate: `${date}T00:00:00.000Z`,
  reminderTime: time,
  duration,
  status,
});

test('date helpers', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-08', 1), '2026-03-09'); // across a DST change in some zones
  assert.equal(weekdayIndex('2026-12-20'), 6);
  assert.equal(startOfWeek('2026-12-20'), '2026-12-14');
  assert.equal(formatTime('00:05'), '12:05 AM');
  assert.equal(formatTime('12:00'), '12:00 PM');
  assert.equal(formatTime('18:30'), '6:30 PM');
  assert.equal(formatDuration(45), '45m');
  assert.equal(formatDuration(90), '1h 30m');
  assert.equal(formatDuration(120), '2h');
  const grid = monthGrid(2026, 11);
  assert.equal(grid.length, 42);
  assert.equal(grid[0], '2026-11-30'); // Dec 1 2026 is a Tuesday -> grid starts Monday 30 Nov
  assert.ok(grid.includes('2026-12-31'));
  assert.equal(toDateKey(sessionStart(mk('2026-12-20', '09:30', 30))), '2026-12-20');
});

test('reminder status uses current date and time', () => {
  const s = mk('2026-12-20', '10:00', 60);
  assert.equal(getReminderStatus(s, new Date(2026, 11, 20, 9, 59)), REMINDER.UPCOMING);
  assert.equal(getReminderStatus(s, new Date(2026, 11, 20, 10, 0)), REMINDER.DUE_NOW);
  assert.equal(getReminderStatus(s, new Date(2026, 11, 20, 10, 59)), REMINDER.DUE_NOW);
  assert.equal(getReminderStatus(s, new Date(2026, 11, 20, 11, 0)), REMINDER.OVERDUE);
  assert.equal(getReminderStatus(s, new Date(2026, 11, 21, 8, 0)), REMINDER.OVERDUE);
  assert.equal(getReminderStatus(s, new Date(2026, 11, 19, 8, 0)), REMINDER.UPCOMING);
  assert.equal(getReminderStatus({ ...s, status: 'Completed' }, new Date(2027, 0, 1)), REMINDER.COMPLETED);
  assert.equal(describeReminder(s, new Date(2026, 11, 20, 7, 45)).label, 'Starts in 2h 15m');
  assert.equal(describeReminder(s, new Date(2026, 11, 20, 10, 20)).label, 'Started 20m ago - 40m left');
  assert.equal(describeReminder(s, new Date(2026, 11, 23, 11, 0)).label, 'Missed 3 days ago');
});

test('streaks use calendar dates', () => {
  const today = '2026-12-20';
  const done = (d) => mk(d, '09:00', 30, 'Completed');

  // Completed on 17, 18, 19 (not today yet) -> streak alive at 3
  let r = computeStreaks([done('2026-12-17'), done('2026-12-18'), done('2026-12-19')], today);
  assert.equal(r.current, 3);
  assert.equal(r.todayDone, false);
  assert.equal(r.best, 3);

  // Including today -> 4
  r = computeStreaks([done('2026-12-17'), done('2026-12-18'), done('2026-12-19'), done('2026-12-20')], today);
  assert.equal(r.current, 4);

  // Gap yesterday -> streak is broken, only today counts
  r = computeStreaks([done('2026-12-15'), done('2026-12-16'), done('2026-12-17'), done('2026-12-20')], today);
  assert.equal(r.current, 1);
  assert.equal(r.best, 3);

  // Two sessions the same day count once; pending sessions never count
  r = computeStreaks([done('2026-12-19'), done('2026-12-19'), mk('2026-12-18', '08:00', 30, 'Pending')], today);
  assert.equal(r.current, 1);

  // Across a month and year boundary
  r = computeStreaks([done('2026-12-30'), done('2026-12-31'), done('2027-01-01')], '2027-01-01');
  assert.equal(r.current, 3);

  assert.equal(computeStreaks([], today).current, 0);
  assert.equal(computeStreaks([done('2026-12-14'), done('2026-12-16')], today).week.filter((d) => d.active).length, 2);
  assert.equal(computeStreaks([done('2026-12-14'), done('2026-12-16')], today).weeklyConsistency, 29);
});

test('summary stats', () => {
  const list = [mk('2026-12-20', '09:00', 30, 'Completed'), mk('2026-12-20', '11:00', 60), mk('2026-12-19', '11:00', 45, 'Completed')];
  assert.deepEqual(overallStats(list), { total: 3, completed: 2, pending: 1, minutesStudied: 75 });
  const d = dayStats(list, '2026-12-20');
  assert.equal(d.percent, 50);
  assert.equal(d.minutesCompleted, 30);
  assert.equal(dayStats(list, '2026-01-01').percent, 0);
});

test('insights and recommended slots', () => {
  const list = [
    mk('2026-12-14', '09:00', 60, 'Completed', 'ML'),
    mk('2026-12-15', '09:00', 30, 'Completed', 'Maths'),
    mk('2026-12-07', '09:00', 60, 'Completed', 'ML'),
    mk('2026-12-20', '15:00', 60, 'Pending', 'DBMS'),
  ];
  const i = computeInsights(list, '2026-12-20');
  assert.equal(i.mostProductiveSubject.subject, 'ML');
  assert.equal(i.mostProductiveSubject.minutes, 120);
  assert.equal(i.weeklyMinutes, 90);
  assert.equal(i.mostConsistentDay.weekday, 'Monday');
  assert.equal(i.pendingCount, 1);

  // Now = 12:00 on 20 Dec. Busy 15:00-16:00 today. Cursor starts at 12:15 (now + 15 min buffer).
  const slots = recommendSlots(list, '2026-12-20', new Date(2026, 11, 20, 12, 0), { days: 1 });
  assert.deepEqual(
    slots.map((s) => [s.start, s.end]),
    [[735, 900], [960, 1260]]
  );
  assert.equal(slots[0].suggestedDuration, 60);
});

test('overlap warning', () => {
  const list = [mk('2026-12-20', '10:00', 60)];
  const candidate = { studyDate: '2026-12-20', reminderTime: '10:30', duration: 30 };
  assert.equal(findOverlaps(list, candidate).length, 1);
  assert.equal(findOverlaps(list, candidate, list[0]._id).length, 0);
  assert.equal(findOverlaps(list, { ...candidate, reminderTime: '11:00' }).length, 0);
  assert.equal(findOverlaps(list, { ...candidate, studyDate: '2026-12-21' }).length, 0);
});

test('colours and validation', () => {
  assert.equal(subjectColor('Maths'), subjectColor(' maths '));
  assert.match(subjectColor('x'), /^#[0-9A-F]{6}$/i);
  const ok = { subject: 'A', topic: 'B', studyDate: '2026-12-20', duration: '30', reminderTime: '09:00', notes: '' };
  assert.deepEqual(validateSessionForm(ok), {});
  assert.ok(validateSessionForm({ ...ok, duration: '0' }).duration);
  assert.ok(validateSessionForm({ ...ok, duration: '' }).duration);
  assert.ok(validateSessionForm({ ...ok, reminderTime: '' }).reminderTime);
  assert.deepEqual(Object.keys(validateRegister({ name: '', email: '', password: '', confirmPassword: 'x' })).sort(), ['confirmPassword', 'email', 'name', 'password']);
});
