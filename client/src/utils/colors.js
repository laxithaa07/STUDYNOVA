// Distinctive colours tuned for the dark midnight theme.
export const SUBJECT_COLORS = ['#8B5CF6', '#22D3EE', '#F472B6', '#FBBF24', '#34D399', '#60A5FA', '#FB923C', '#A3E635', '#E879F9', '#2DD4BF', '#F87171', '#A78BFA'];

/** A stable colour for a subject name: the same name always gets the same colour. */
export function subjectColor(name = '') {
  let hash = 2166136261; // FNV-1a
  const text = name.trim().toLowerCase();
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return SUBJECT_COLORS[(hash >>> 0) % SUBJECT_COLORS.length];
}
