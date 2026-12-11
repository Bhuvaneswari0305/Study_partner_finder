import { createContext, useContext, useEffect, useState } from 'react';
import { SEED } from '../data/catalog';
import { api } from '../api/client';

const AppContext = createContext(null);

const cloneSeed = () => JSON.parse(JSON.stringify(SEED));

export function AppProvider({ children }) {
  const [state, setState] = useState(cloneSeed);
  const [backendReady, setBackendReady] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [page, setPage] = useState('dashboard');
  const [reqTab, setReqTab] = useState('incoming');
  const [chatPartnerId, setChatPartnerId] = useState(null);
  const [filters, setFilters] = useState({ q: '', dept: 'All', style: 'All', min: 0 });
  const [modal, setModal] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [pomo, setPomo] = useState({ mode: 'focus', sec: 25 * 60, running: false });

  const toast = (msg) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, msg }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  useEffect(() => {
    let active = true;
    api
      .getState()
      .then((remoteState) => {
        if (!active) return;
        setState(remoteState);
        setBackendReady(true);
      })
      .catch(() => {
        // Fallback to local seed if backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!pomo.running) return;
    const timer = setInterval(() => {
      setPomo((prev) => {
        if (!prev.running) return prev;
        const nextSec = Math.max(0, prev.sec - 1);
        if (nextSec === 0) {
          toast('Pomodoro complete!');
          return { ...prev, sec: 0, running: false };
        }
        return { ...prev, sec: nextSec };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [pomo.running]);

  const currentUser = state.users.find((u) => u.id === currentUserId) || null;
  const byId = (id) => state.users.find((u) => u.id === id);

  const login = (uid) => {
    setCurrentUserId(uid);
    setPage('dashboard');
  };

  const logout = () => {
    setPomo((prev) => ({ ...prev, running: false }));
    setCurrentUserId(null);
    setModal(null);
    toast('Logged out.');
  };

  const loginWithCredentials = async (email, password) => {
    try {
      const { user } = await api.login(email, password);
      setState((prev) => ({
        ...prev,
        users: prev.users.some((u) => u.id === user.id)
          ? prev.users.map((u) => (u.id === user.id ? user : u))
          : [...prev.users, user],
      }));
      login(user.id);
      return true;
    } catch {
      return false;
    }
  };

  const registerStudent = async ({ name, year, email, department, password }) => {
    try {
      const { user } = await api.register({ name, year, email, department, password });
      setState((prev) => ({ ...prev, users: [...prev.users, user] }));
      setCurrentUserId(user.id);
      setPage('dashboard');
      setModal({ type: 'onboarding' });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || 'Registration failed.' };
    }
  };

  const completeOnboarding = async ({ courses, studyStyle, location, interests }) => {
    try {
      const { user } = await api.saveOnboarding(currentUserId, {
        courses,
        studyStyle,
        location,
        interests,
      });
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUserId ? user : u)),
      }));
      setModal(null);
      toast('Profile setup complete!');
      setPage('discover');
    } catch (err) {
      toast(err.message || 'Failed to save onboarding.');
    }
  };

  const sendRequest = async (toId, message) => {
    try {
      const created = await api.sendRequest(currentUserId, toId, message);
      setState((prev) => ({ ...prev, requests: [...prev.requests, created] }));
      const target = byId(toId);
      setModal(null);
      toast(`Request sent to ${target?.name || 'student'}!`);
    } catch (err) {
      toast(err.message || 'Failed to send request.');
    }
  };

  const acceptRequest = async (reqId) => {
    try {
      const { request, partnership } = await api.acceptRequest(reqId);
      setState((prev) => ({
        ...prev,
        requests: prev.requests.map((r) => (r.id === reqId ? request : r)),
        partnerships: prev.partnerships.some((p) => p.id === partnership.id)
          ? prev.partnerships
          : [...prev.partnerships, partnership],
      }));
      toast('Accepted! Chat unlocked.');
    } catch (err) {
      toast(err.message || 'Failed to accept request.');
    }
  };

  const rejectRequest = async (reqId) => {
    try {
      const { request } = await api.rejectRequest(reqId);
      setState((prev) => ({
        ...prev,
        requests: prev.requests.map((r) => (r.id === reqId ? request : r)),
      }));
      toast('Request rejected.');
    } catch (err) {
      toast(err.message || 'Failed to reject request.');
    }
  };

  const cancelRequest = async (reqId) => {
    try {
      await api.cancelRequest(reqId);
      setState((prev) => ({
        ...prev,
        requests: prev.requests.filter((r) => r.id !== reqId),
      }));
    } catch (err) {
      toast(err.message || 'Failed to cancel request.');
    }
  };

  const sendDirectMessage = async (partnerId, text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const partner = byId(partnerId);
    const senderId = currentUserId;

    try {
      const created = await api.sendMessage(senderId, partnerId, trimmed);
      setState((prev) => ({ ...prev, messages: [...prev.messages, created] }));

      setTimeout(async () => {
        if (!partner) return;
        try {
          const reply = await api.sendMessage(
            partner.id,
            senderId,
            `Sounds good! Let's lock in a ${partner.studyStyle} session at ${partner.location}.`
          );
          setState((prev) => ({ ...prev, messages: [...prev.messages, reply] }));
        } catch {
          // Ignore simulated reply persistence error
        }
      }, 700);
    } catch (err) {
      toast(err.message || 'Failed to send message.');
    }
  };

  const toggleGroupMembership = async (groupId) => {
    try {
      const updated = await api.toggleGroupMembership(groupId, currentUserId);
      setState((prev) => ({
        ...prev,
        groups: prev.groups.map((g) => (g.id === groupId ? updated : g)),
      }));
    } catch (err) {
      toast(err.message || 'Failed to update group membership.');
    }
  };

  const createGroup = async ({ name, course, desc, cadence }) => {
    try {
      const newGroup = await api.createGroup({
        name,
        course,
        desc,
        cadence,
        creatorId: currentUserId,
      });
      setState((prev) => ({
        ...prev,
        groups: [newGroup, ...prev.groups],
        groupMessages: { ...prev.groupMessages, [newGroup.id]: [] },
      }));
      setModal(null);
      toast('Group created!');
    } catch (err) {
      toast(err.message || 'Failed to create group.');
    }
  };

  const sendGroupMessage = async (groupId, text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    try {
      const created = await api.sendGroupMessage(groupId, currentUserId, trimmed);
      setState((prev) => ({
        ...prev,
        groupMessages: {
          ...prev.groupMessages,
          [groupId]: [...(prev.groupMessages[groupId] || []), created],
        },
      }));
    } catch (err) {
      toast(err.message || 'Failed to send group message.');
    }
  };

  const scheduleSession = async ({ title, withLabel, course, date, time, hours, location }) => {
    try {
      const created = await api.scheduleSession({
        title,
        withLabel,
        course,
        date,
        time,
        hours,
        location,
      });
      setState((prev) => ({
        ...prev,
        sessions: [created, ...prev.sessions],
      }));
      setModal(null);
      toast('Session scheduled!');
    } catch (err) {
      toast(err.message || 'Failed to schedule session.');
    }
  };

  const completeSession = async (sessionId) => {
    try {
      const { session, log } = await api.completeSession(sessionId, currentUserId);
      setState((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) => (s.id === sessionId ? session : s)),
        logs: [log, ...prev.logs],
      }));
      toast(`+${session.hours}h logged!`);
    } catch (err) {
      toast(err.message || 'Failed to complete session.');
    }
  };

  const deleteSession = async (sessionId) => {
    try {
      await api.deleteSession(sessionId);
      setState((prev) => ({
        ...prev,
        sessions: prev.sessions.filter((s) => s.id !== sessionId),
      }));
    } catch (err) {
      toast(err.message || 'Failed to delete session.');
    }
  };

  const logStudyHours = async ({ course, hours, note }) => {
    try {
      const created = await api.logHours({
        userId: currentUserId,
        course,
        hours,
        note,
      });
      setState((prev) => ({
        ...prev,
        logs: [created, ...prev.logs],
      }));
      toast('Study hours logged!');
    } catch (err) {
      toast(err.message || 'Failed to log hours.');
    }
  };

  const saveProfile = async ({ name, department, bio, courses, availability }) => {
    try {
      const { user } = await api.saveProfile(currentUserId, {
        name,
        department,
        bio,
        courses,
        availability,
      });
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUserId ? user : u)),
      }));
      toast('Profile saved!');
    } catch (err) {
      toast(err.message || 'Failed to save profile.');
    }
  };

  const saveSettings = async ({ email, notifs, visible }) => {
    try {
      const { user } = await api.saveSettings(currentUserId, { email, notifs, visible });
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUserId ? user : u)),
      }));
      toast('Settings updated!');
    } catch (err) {
      toast(err.message || 'Failed to update settings.');
    }
  };

  const resetDemo = async () => {
    setPomo({ mode: 'focus', sec: 25 * 60, running: false });
    try {
      const freshState = await api.resetState();
      setState(freshState);
      setCurrentUserId(freshState.demoId || SEED.demoId);
      setPage('dashboard');
      toast('Demo reset!');
    } catch {
      setState(cloneSeed());
      setCurrentUserId(SEED.demoId);
      setPage('dashboard');
      toast('Demo reset (local).');
    }
  };

  const value = {
    state,
    backendReady,
    currentUserId,
    currentUser,
    byId,
    page,
    setPage,
    reqTab,
    setReqTab,
    chatPartnerId,
    setChatPartnerId,
    filters,
    setFilters,
    modal,
    setModal,
    closeModal: () => setModal(null),
    toasts,
    toast,
    pomo,
    setPomo,
    login,
    logout,
    loginWithCredentials,
    registerStudent,
    completeOnboarding,
    sendRequest,
    acceptRequest,
    rejectRequest,
    cancelRequest,
    sendDirectMessage,
    toggleGroupMembership,
    createGroup,
    sendGroupMessage,
    scheduleSession,
    completeSession,
    deleteSession,
    logStudyHours,
    saveProfile,
    saveSettings,
    resetDemo,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
