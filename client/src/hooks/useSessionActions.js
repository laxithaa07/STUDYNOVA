import { useCallback, useState } from 'react';
import { useSessions } from '../context/SessionsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

/** Shared "mark complete" and "delete with confirmation" behaviour for any list of sessions. */
export default function useSessionActions() {
  const { setStatus, remove } = useSessions();
  const toast = useToast();
  const [busyId, setBusyId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const toggle = useCallback(
    async (session) => {
      const next = session.status === 'Completed' ? 'Pending' : 'Completed';
      setBusyId(session._id);
      try {
        const res = await setStatus(session._id, next);
        toast.success(res.message);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setBusyId(null);
      }
    },
    [setStatus, toast]
  );

  const confirmDelete = useCallback(async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const res = await remove(pendingDelete._id);
      toast.success(res.message);
      setPendingDelete(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  }, [pendingDelete, remove, toast]);

  return {
    busyId,
    toggle,
    pendingDelete,
    deleting,
    askDelete: setPendingDelete,
    cancelDelete: () => setPendingDelete(null),
    confirmDelete,
  };
}
