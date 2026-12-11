import { createContext, useContext, useEffect, useState } from 'react';
import { CATALOG, SEED } from '../data/catalog';

const AppContext = createContext(null);

const cloneSeed = () => JSON.parse(JSON.stringify(SEED));

export function AppProvider({ children }) {
  const [state, setState] = useState(cloneSeed);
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

  const loginWithCredentials = (email, password) => {
    const normalized = email.trim().toLowerCase();
    const user = state.users.find(
      (u) => u.email.toLowerCase() === normalized && u.password === password
    );
    if (!user) return false;
    login(user.id);
    return true;
  };

  const registerStudent = ({ name, year, email, department, password }) => {
    const normalized = email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'Email already registered.' };
    }
    const newUser = {
      id: `u_${Date.now()}`,
      name: name.trim(),
      email: normalized,
      password,
      year,
      department,
      color: '#6366f1',
      bio: `Studying ${department}. Excited to find study partners!`,
      courses: (CATALOG.coursesByDept[department] || []).slice(0, 2),
      subjects: [],
      interests: [],
      studyStyle: 'Pomodoro (25/5)',
      location: 'Main Library',
      goalHours: 15,
      availability: ['Mon-Evening', 'Wed-Evening', 'Sat-Morning'],
      visible: true,
      notifs: true,
    };
    setState((prev) => ({ ...prev, users: [...prev.users, newUser] }));
    setCurrentUserId(newUser.id);
    setPage('dashboard');
    setModal({ type: 'onboarding' });
    return { ok: true };
  };

  const completeOnboarding = ({ courses, studyStyle, location, interests }) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUserId
          ? { ...u, courses, studyStyle, location, interests }
          : u
      ),
    }));
    setModal(null);
    toast('Profile setup complete!');
    setPage('discover');
  };

  const sendRequest = (toId, message) => {
    setState((prev) => ({
      ...prev,
      requests: [
        ...prev.requests,
        {
          id: `r_${Date.now()}`,
          fromId: currentUserId,
          toId,
          message,
          status: 'pending',
          date: '2026-12-10',
        },
      ],
    }));
    const target = byId(toId);
    setModal(null);
    toast(`Request sent to ${target?.name || 'student'}!`);
  };

  const acceptRequest = (reqId) => {
    setState((prev) => {
      const req = prev.requests.find((r) => r.id === reqId);
      if (!req) return prev;
      return {
        ...prev,
        requests: prev.requests.map((r) =>
          r.id === reqId ? { ...r, status: 'accepted' } : r
        ),
        partnerships: [
          ...prev.partnerships,
          { id: `p_${Date.now()}`, users: [req.fromId, req.toId] },
        ],
      };
    });
    toast('Accepted! Chat unlocked.');
  };

  const rejectRequest = (reqId) => {
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) =>
        r.id === reqId ? { ...r, status: 'rejected' } : r
      ),
    }));
    toast('Request rejected.');
  };

  const cancelRequest = (reqId) => {
    setState((prev) => ({
      ...prev,
      requests: prev.requests.filter((r) => r.id !== reqId),
    }));
  };

  const sendDirectMessage = (partnerId, text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const partner = byId(partnerId);
    const senderId = currentUserId;
    setState((prev) => ({
      ...prev,
      messages: [
        ...prev.messages,
        {
          id: `m_${Date.now()}`,
          fromId: senderId,
          toId: partnerId,
          text: trimmed,
          time: 'Just now',
        },
      ],
    }));

    setTimeout(() => {
      if (!partner) return;
      setState((prev) => ({
        ...prev,
        messages: [
          ...prev.messages,
          {
            id: `m_${Date.now() + 1}`,
            fromId: partner.id,
            toId: senderId,
            text: `Sounds good! Let's lock in a ${partner.studyStyle} session at ${partner.location}.`,
            time: 'Just now',
          },
        ],
      }));
    }, 700);
  };

  const toggleGroupMembership = (groupId) => {
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => {
        if (g.id !== groupId) return g;
        const isMember = g.members.includes(currentUserId);
        return {
          ...g,
          members: isMember
            ? g.members.filter((id) => id !== currentUserId)
            : [...g.members, currentUserId],
        };
      }),
    }));
  };

  const createGroup = ({ name, course, desc, cadence }) => {
    const newGroup = {
      id: `g_${Date.now()}`,
      name,
      course,
      desc,
      cadence,
      max: 8,
      members: [currentUserId],
    };
    setState((prev) => ({
      ...prev,
      groups: [newGroup, ...prev.groups],
      groupMessages: { ...prev.groupMessages, [newGroup.id]: [] },
    }));
    setModal(null);
    toast('Group created!');
  };

  const sendGroupMessage = (groupId, text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      groupMessages: {
        ...prev.groupMessages,
        [groupId]: [
          ...(prev.groupMessages[groupId] || []),
          { senderId: currentUserId, text: trimmed, time: 'Just now' },
        ],
      },
    }));
  };

  const scheduleSession = ({ title, withLabel, course, date, time, hours, location }) => {
    setState((prev) => ({
      ...prev,
      sessions: [
        {
          id: `s_${Date.now()}`,
          title,
          withLabel,
          course,
          date,
          time,
          hours: Number(hours),
          location,
          completed: false,
        },
        ...prev.sessions,
      ],
    }));
    setModal(null);
    toast('Session scheduled!');
  };

  const completeSession = (sessionId) => {
    const session = state.sessions.find((s) => s.id === sessionId);
    if (!session) return;
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === sessionId ? { ...s, completed: true } : s
      ),
      logs: [
        {
          id: `l_${Date.now()}`,
          userId: currentUserId,
          course: session.course,
          hours: session.hours,
          note: session.title,
          date: session.date,
        },
        ...prev.logs,
      ],
    }));
    toast(`+${session.hours}h logged!`);
  };

  const deleteSession = (sessionId) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== sessionId),
    }));
  };

  const logStudyHours = ({ course, hours, note }) => {
    setState((prev) => ({
      ...prev,
      logs: [
        {
          id: `l_${Date.now()}`,
          userId: currentUserId,
          course,
          hours: Number(hours),
          note,
          date: '2026-12-10',
        },
        ...prev.logs,
      ],
    }));
    toast('Study hours logged!');
  };

  const saveProfile = ({ name, department, bio, courses, availability }) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUserId
          ? { ...u, name, department, bio, courses, availability }
          : u
      ),
    }));
    toast('Profile saved!');
  };

  const saveSettings = ({ email, notifs, visible }) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUserId ? { ...u, email, notifs, visible } : u
      ),
    }));
    toast('Settings updated!');
  };

  const resetDemo = () => {
    setPomo({ mode: 'focus', sec: 25 * 60, running: false });
    setState(cloneSeed());
    setCurrentUserId(SEED.demoId);
    setPage('dashboard');
    toast('Demo reset!');
  };

  const value = {
    state,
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
