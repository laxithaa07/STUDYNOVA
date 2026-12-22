import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import FormField from '../components/FormField.jsx';
import Icon from '../components/Icon.jsx';
import { ErrorState, LoadingState } from '../components/States.jsx';
import { useSessions } from '../context/SessionsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getSession } from '../services/sessionService.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { formatTime, sessionDateKey, toDateKey } from '../utils/dates.js';
import { subjectColor } from '../utils/colors.js';
import { findOverlaps } from '../utils/overlap.js';
import { validateSessionForm } from '../utils/validation.js';

const DURATIONS = [25, 45, 60, 90];

const blank = (params) => ({
  subject: params.get('subject') || '',
  topic: '',
  studyDate: /^\d{4}-\d{2}-\d{2}$/.test(params.get('date') || '') ? params.get('date') : toDateKey(),
  duration: params.get('duration') || '45',
  reminderTime: /^\d{2}:\d{2}$/.test(params.get('time') || '') ? params.get('time') : '',
  notes: '',
  status: 'Pending',
});

export default function SessionFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  useDocumentTitle(editing ? 'Edit session' : 'New session');

  const navigate = useNavigate();
  const [params] = useSearchParams();
  const toast = useToast();
  const { sessions, add, edit } = useSessions();

  const [form, setForm] = useState(() => blank(params));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState('');

  const backTo = params.get('from') === 'calendar' ? '/calendar' : '/schedule';

  // When editing, fetch the session from the API (works even right after a page refresh).
  useEffect(() => {
    if (!editing) return undefined;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadError('');
      try {
        const res = await getSession(id);
        const s = res.data.session;
        if (!cancelled) {
          setForm({ subject: s.subject, topic: s.topic, studyDate: sessionDateKey(s), duration: String(s.duration), reminderTime: s.reminderTime, notes: s.notes || '', status: s.status });
        }
      } catch (err) {
        if (!cancelled) setLoadError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [editing, id]);

  const subjects = useMemo(() => [...new Set(sessions.map((s) => s.subject))].sort((a, b) => a.localeCompare(b)), [sessions]);
  const overlaps = useMemo(() => findOverlaps(sessions, form, id || null), [sessions, form, id]);

  const set = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
    setFormError('');
  };
  const onChange = (e) => set(e.target.name, e.target.value);

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validateSessionForm(form);
    if (Object.keys(found).length) {
      setErrors(found);
      return;
    }

    // Re-use the existing spelling of a subject if it only differs by letter case.
    const typed = form.subject.trim();
    const subject = subjects.find((s) => s.toLowerCase() === typed.toLowerCase()) || typed;
    const payload = {
      subject,
      topic: form.topic.trim(),
      studyDate: form.studyDate,
      duration: Number(form.duration),
      reminderTime: form.reminderTime,
      notes: form.notes.trim(),
    };
    if (editing) payload.status = form.status;

    setBusy(true);
    setFormError('');
    try {
      const res = editing ? await edit(id, payload) : await add(payload);
      toast.success(res.message);
      if (res.data.overlaps?.length) toast.warning(`Saved, but it overlaps with ${res.data.overlaps.length} other session${res.data.overlaps.length > 1 ? 's' : ''}.`);
      navigate(backTo);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setFormError(err.message);
      setBusy(false);
    }
  };

  const header = (
    <PageHeader
      title={editing ? 'Edit study session' : 'New study session'}
      subtitle={editing ? 'Update the details and save your changes.' : 'Plan what you will study and when.'}
      actions={
        <Link to={backTo} className="btn btn-ghost">
          <Icon name="chevron-left" size={16} /> Back
        </Link>
      }
    />
  );

  if (loading) return <LoadingState label="Loading session..." />;
  if (loadError) {
    return (
      <div className="page">
        {header}
        <ErrorState message={loadError} />
      </div>
    );
  }

  return (
    <div className="page narrow">
      {header}
      <form className="card form form-grid" onSubmit={onSubmit} noValidate>
        {formError && (
          <div className="form-alert span-2" role="alert">
            <Icon name="alert" size={18} /> {formError}
          </div>
        )}

        <div className="span-2">
          <FormField label="Subject" error={errors.subject}>
            {(p) => (
              <>
                <input {...p} name="subject" list="subject-options" placeholder="e.g. Data Structures" maxLength={60} value={form.subject} onChange={onChange} autoComplete="off" />
                <datalist id="subject-options">
                  {subjects.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </>
            )}
          </FormField>
          {subjects.length > 0 && (
            <div className="subject-picks" aria-label="Your subjects">
              {subjects.slice(0, 8).map((s) => (
                <button key={s} type="button" className="subject-pick" style={{ '--subject': subjectColor(s) }} onClick={() => set('subject', s)}>
                  <i aria-hidden="true" /> {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="span-2">
          <FormField label="Topic" error={errors.topic}>
            {(p) => <input {...p} name="topic" placeholder="What will you study?" maxLength={120} value={form.topic} onChange={onChange} />}
          </FormField>
        </div>

        <FormField label="Study date" error={errors.studyDate}>
          {(p) => <input {...p} name="studyDate" type="date" value={form.studyDate} onChange={onChange} />}
        </FormField>

        <FormField label="Reminder time" error={errors.reminderTime} hint="The session starts, and the reminder fires, at this time.">
          {(p) => <input {...p} name="reminderTime" type="time" value={form.reminderTime} onChange={onChange} />}
        </FormField>

        <div className="span-2">
          <FormField label="Duration (minutes)" error={errors.duration}>
            {(p) => <input {...p} name="duration" type="number" inputMode="numeric" min="1" max="1440" step="1" value={form.duration} onChange={onChange} />}
          </FormField>
          <div className="subject-picks" aria-label="Quick durations">
            {DURATIONS.map((d) => (
              <button key={d} type="button" className={`chip ${Number(form.duration) === d ? 'active' : ''}`} onClick={() => set('duration', String(d))}>
                {d} min
              </button>
            ))}
          </div>
        </div>

        {overlaps.length > 0 && (
          <div className="form-warning span-2" role="status">
            <Icon name="alert" size={18} />
            <div>
              <strong>This overlaps with another session</strong>
              <ul>
                {overlaps.map((o) => (
                  <li key={o._id}>
                    {o.subject} - {o.topic} ({formatTime(o.reminderTime)}, {o.duration} min)
                  </li>
                ))}
              </ul>
              <span>You can still save it, but consider choosing another time.</span>
            </div>
          </div>
        )}

        {editing && (
          <div className="span-2">
            <FormField label="Status">
              {(p) => (
                <select {...p} name="status" className="select" value={form.status} onChange={onChange}>
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                </select>
              )}
            </FormField>
          </div>
        )}

        <div className="span-2">
          <FormField label="Notes" optional error={errors.notes} hint={`${form.notes.length}/500`}>
            {(p) => <textarea {...p} name="notes" rows={3} maxLength={500} placeholder="Chapters, goals, resources..." value={form.notes} onChange={onChange} />}
          </FormField>
        </div>

        <div className="form-actions span-2">
          <Link to={backTo} className="btn btn-ghost">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving...' : editing ? 'Save changes' : 'Create session'}
          </button>
        </div>
      </form>
    </div>
  );
}
