import SessionCard from './SessionCard.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import useSessionActions from '../hooks/useSessionActions.js';

/** A list of session cards with complete / delete behaviour built in. */
export default function SessionList({ sessions, now, showDate = false, empty = null }) {
  const actions = useSessionActions();

  return (
    <>
      {sessions.length === 0 ? (
        empty
      ) : (
        <div className="session-list">
          {sessions.map((s) => (
            <SessionCard key={s._id} session={s} now={now} showDate={showDate} busy={actions.busyId === s._id} onToggle={actions.toggle} onDelete={actions.askDelete} />
          ))}
        </div>
      )}
      <ConfirmDialog
        open={Boolean(actions.pendingDelete)}
        title="Delete this study session?"
        message={actions.pendingDelete ? `"${actions.pendingDelete.topic}" (${actions.pendingDelete.subject}) will be permanently removed.` : ''}
        busy={actions.deleting}
        onConfirm={actions.confirmDelete}
        onCancel={actions.cancelDelete}
      />
    </>
  );
}
