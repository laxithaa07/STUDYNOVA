/**
 * Overlap detection. A session occupies [reminderTime, reminderTime + duration).
 * Two sessions on the same date overlap when each starts before the other ends.
 */
const toMinutes = (hhmm) => parseInt(hhmm.slice(0, 2), 10) * 60 + parseInt(hhmm.slice(3, 5), 10);

/**
 * @param existing   sessions that are on the same date as the candidate (already excludes the candidate itself)
 * @param candidate  { reminderTime: 'HH:MM', duration: number }
 */
function findOverlaps(existing, candidate) {
  const start = toMinutes(candidate.reminderTime);
  const end = start + candidate.duration;

  return existing
    .filter((other) => {
      const otherStart = toMinutes(other.reminderTime);
      const otherEnd = otherStart + other.duration;
      return start < otherEnd && otherStart < end;
    })
    .map((other) => ({
      _id: other._id,
      subject: other.subject,
      topic: other.topic,
      reminderTime: other.reminderTime,
      duration: other.duration,
    }));
}

module.exports = { findOverlaps, toMinutes };
