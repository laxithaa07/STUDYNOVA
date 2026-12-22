import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { listSessions, createSession, updateSession, deleteSession, setSessionStatus } from '../services/sessionService.js';
import { bySchedule } from '../utils/reminders.js';

const SessionsContext = createContext(null);

/**
 * Holds the signed-in student's sessions (loaded from MongoDB through the API) and the
 * actions that change them. `version` increases after every change so analytics screens can reload.
 */
export function SessionsProvider({ children }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listSessions();
      setSessions(res.data.sessions);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const bump = () => setVersion((v) => v + 1);
  const upsert = (session) =>
    setSessions((list) => [...list.filter((s) => s._id !== session._id), session].sort(bySchedule));

  const add = useCallback(async (data) => {
    const res = await createSession(data);
    upsert(res.data.session);
    bump();
    return res;
  }, []);

  const edit = useCallback(async (id, data) => {
    const res = await updateSession(id, data);
    upsert(res.data.session);
    bump();
    return res;
  }, []);

  const remove = useCallback(async (id) => {
    const res = await deleteSession(id);
    setSessions((list) => list.filter((s) => s._id !== id));
    bump();
    return res;
  }, []);

  const setStatus = useCallback(async (id, status) => {
    const res = await setSessionStatus(id, status);
    upsert(res.data.session);
    bump();
    return res;
  }, []);

  const value = useMemo(
    () => ({ sessions, loading, error, version, refresh, add, edit, remove, setStatus }),
    [sessions, loading, error, version, refresh, add, edit, remove, setStatus]
  );

  return <SessionsContext.Provider value={value}>{children}</SessionsContext.Provider>;
}

export const useSessions = () => {
  const ctx = useContext(SessionsContext);
  if (!ctx) throw new Error('useSessions must be used inside SessionsProvider');
  return ctx;
};
