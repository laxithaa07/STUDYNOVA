import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import ProgressRing from '../components/ProgressRing.jsx';
import Constellation from '../components/Constellation.jsx';
import { LoadingState } from '../components/States.jsx';
import { useSessions } from '../context/SessionsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useFocusTimer, { BREAK_SECONDS, FOCUS_SECONDS } from '../hooks/useFocusTimer.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { bySchedule } from '../utils/reminders.js';
import { formatShortDate, formatTime, sessionDateKey } from '../utils/dates.js';
import { subjectColor } from '../utils/colors.js';

const clock = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

export default function Focus() {
  const { sessions, loading, setStatus } = useSessions();
  const toast = useToast();
  const [params] = useSearchParams();
  const [selectedId, setSelectedId] = useState(params.get('session') || '');
  const [completing, setCompleting] = useState(false);
  const [finishedMode, setFinishedMode] = useState(null);

  const timer = useFocusTimer({
    onFinish: (mode) => {
      setFinishedMode(mode);
      if (mode === 'focus') toast.success('Focus round complete. Take a short break!');
      else toast.info('Break is over. Ready for another round?');
      // Get the next phase ready (it starts only when the student presses Start).
      timer.switchMode(mode === 'focus' ? 'break' : 'focus');
    },
  });

  const pending = useMemo(() => sessions.filter((s) => s.status === 'Pending').sort(bySchedule), [sessions]);
  const selected = useMemo(() => sessions.find((s) => s._id === selectedId) || null, [sessions, selectedId]);

  // Default to the first pending session once the list is available.
  useEffect(() => {
    if (!selectedId && !params.get('session') && pending.length > 0) setSelectedId(pending[0]._id);
  }, [pending, selectedId, params]);

  // Show the remaining time in the browser tab title while the page is open.
  useDocumentTitle(`${clock(timer.remaining)} ${timer.mode === 'focus' ? 'Focus' : 'Break'}`);

  const markComplete = async () => {
    if (!selected) return;
    setCompleting(true);
    try {
      const res = await setStatus(selected._id, 'Completed');
      toast.success(res.message);
      timer.pause();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCompleting(false);
    }
  };

  const changeMode = (mode) => {
    setFinishedMode(null);
    timer.switchMode(mode);
  };

  if (loading && sessions.length === 0) return <LoadingState label="Preparing focus mode..." />;

  const color = selected ? subjectColor(selected.subject) : '#8B5CF6';
  const isFocus = timer.mode === 'focus';
  const alreadyDone = selected && selected.status === 'Completed';

  return (
    <div className={`focus ${timer.running ? 'is-running' : ''} ${isFocus ? '' : 'is-break'}`} style={{ '--subject': color }}>
      <Constellation />

      <header className="focus-top">
        <Link to="/dashboard" className="btn btn-ghost btn-sm">
          <Icon name="chevron-left" size={16} /> Exit focus mode
        </Link>
        <div className="mode-switch" role="tablist" aria-label="Timer mode">
          <button type="button" role="tab" aria-selected={isFocus} className={isFocus ? 'active' : ''} onClick={() => changeMode('focus')}>
            Focus {FOCUS_SECONDS / 60}m
          </button>
          <button type="button" role="tab" aria-selected={!isFocus} className={!isFocus ? 'active' : ''} onClick={() => changeMode('break')}>
            Break {BREAK_SECONDS / 60}m
          </button>
        </div>
      </header>

      <main className="focus-stage">
        <div className="focus-subject">
          {selected ? (
            <>
              <span className="subject-chip">
                <i aria-hidden="true" /> {selected.subject}
              </span>
              <h1>{selected.topic}</h1>
              <p className="muted">
                {formatShortDate(sessionDateKey(selected))} at {formatTime(selected.reminderTime)} - planned {selected.duration} min
              </p>
            </>
          ) : (
            <>
              <h1>Free focus</h1>
              <p className="muted">{pending.length === 0 ? 'No pending sessions. You can still use the timer.' : 'Pick a session below, or just start the timer.'}</p>
            </>
          )}
        </div>

        <ProgressRing value={timer.progress * 100} size={300} stroke={14} label={`${clock(timer.remaining)} remaining`}>
          <span className="timer-digits" aria-live="off">
            {clock(timer.remaining)}
          </span>
          <span className="ring-small">{timer.running ? (isFocus ? 'Stay with it' : 'Breathe') : finishedMode ? 'Round finished' : 'Ready'}</span>
        </ProgressRing>

        <div className="focus-controls">
          {timer.running ? (
            <button type="button" className="btn btn-primary btn-lg" onClick={timer.pause}>
              <Icon name="pause" size={20} strokeWidth={2.6} /> Pause
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => {
                setFinishedMode(null);
                timer.start();
              }}
              disabled={timer.remaining === 0}
            >
              <Icon name="play" size={20} /> {timer.remaining === (isFocus ? FOCUS_SECONDS : BREAK_SECONDS) ? 'Start' : 'Resume'}
            </button>
          )}
          <button type="button" className="btn btn-ghost btn-lg" onClick={timer.reset}>
            <Icon name="reset" size={18} /> Reset
          </button>
        </div>

        <p className="muted">Focus rounds finished this sitting: {timer.rounds}</p>

        <div className="focus-bottom">
          <label className="focus-select">
            <span>Session</span>
            <select className="select" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
              <option value="">Free focus (no session)</option>
              {selected && selected.status === 'Completed' && (
                <option value={selected._id}>
                  {selected.subject} - {selected.topic} (completed)
                </option>
              )}
              {pending.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.subject} - {s.topic} ({formatShortDate(sessionDateKey(s))}, {formatTime(s.reminderTime)})
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="btn btn-success" onClick={markComplete} disabled={!selected || alreadyDone || completing}>
            <Icon name="check" size={18} strokeWidth={2.6} /> {alreadyDone ? 'Session completed' : completing ? 'Saving...' : 'Complete session'}
          </button>
        </div>
      </main>
    </div>
  );
}
