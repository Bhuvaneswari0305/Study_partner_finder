import { CATALOG, calcMatch, initials, relStatus } from '../data/catalog';
import { useApp } from '../context/AppContext';

export default function DiscoverPage() {
  const {
    currentUser,
    state,
    filters,
    setFilters,
    setModal,
    setChatPartnerId,
    setReqTab,
    setPage,
  } = useApp();

  const matches = state.users
    .filter((x) => x.id !== currentUser.id && x.visible)
    .map((x) => ({ user: x, match: calcMatch(currentUser, x) }))
    .filter(({ user, match }) => {
      const q = filters.q.toLowerCase();
      const qOk =
        !q ||
        user.name.toLowerCase().includes(q) ||
        user.courses.some((c) => c.toLowerCase().includes(q)) ||
        user.bio.toLowerCase().includes(q);
      const dOk = filters.dept === 'All' || user.department === filters.dept;
      const sOk = filters.style === 'All' || user.studyStyle === filters.style;
      return qOk && dOk && sOk && match.score >= Number(filters.min);
    })
    .sort((a, b) => b.match.score - a.match.score);

  return (
    <div className="space-y-5">
      <div className="p-3 rounded-xl bg-[var(--card)] border border-[var(--card-border)] flex flex-wrap gap-2">
        <input
          type="search"
          placeholder="Search name, course (CS 201), bio..."
          value={filters.q}
          onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
          className="flex-1 min-w-44 px-3 py-1.5 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
        />
        <select
          value={filters.dept}
          onChange={(e) => setFilters((f) => ({ ...f, dept: e.target.value }))}
          className="px-2.5 py-1.5 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
        >
          <option value="All">All Depts</option>
          {CATALOG.departments.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <select
          value={filters.style}
          onChange={(e) => setFilters((f) => ({ ...f, style: e.target.value }))}
          className="px-2.5 py-1.5 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
        >
          <option value="All">All Styles</option>
          {CATALOG.styles.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          value={filters.min}
          onChange={(e) => setFilters((f) => ({ ...f, min: Number(e.target.value) }))}
          className="px-2.5 py-1.5 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
        >
          <option value={0}>Any Match %</option>
          <option value={50}>50%+ Match</option>
          <option value={70}>70%+ Match</option>
        </select>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {matches.map(({ user, match }) => {
          const rel = relStatus(state, currentUser.id, user.id);

          let actionBtn = (
            <button
              type="button"
              onClick={() => setModal({ type: 'sendRequest', targetId: user.id })}
              className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
            >
              🤝 Send Request
            </button>
          );
          if (rel === 'connected') {
            actionBtn = (
              <button
                type="button"
                onClick={() => {
                  setChatPartnerId(user.id);
                  setPage('chat');
                }}
                className="px-3 py-1.5 rounded-lg bg-[var(--success)] text-white text-xs font-semibold cursor-pointer"
              >
                💬 Message
              </button>
            );
          } else if (rel === 'sent') {
            actionBtn = (
              <button
                type="button"
                disabled
                className="px-3 py-1.5 rounded-lg bg-[var(--content)] text-[var(--muted-foreground)] text-xs font-semibold"
              >
                ⏳ Sent
              </button>
            );
          } else if (rel === 'received') {
            actionBtn = (
              <button
                type="button"
                onClick={() => {
                  setReqTab('incoming');
                  setPage('requests');
                }}
                className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
              >
                📩 Respond
              </button>
            );
          }

          return (
            <div
              key={user.id}
              className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)] flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex justify-between items-start gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white"
                      style={{ background: user.color }}
                    >
                      {initials(user.name)}
                    </div>
                    <div>
                      <div className="text-sm font-bold">{user.name}</div>
                      <div className="text-xs text-[var(--muted-foreground)]">
                        {user.department} • {user.year}
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[var(--content)] text-[var(--success)]">
                    {match.score}% Match
                  </span>
                </div>
                <p className="text-xs mt-2.5">{user.bio}</p>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {user.courses.map((c) => (
                    <span
                      key={c}
                      className="px-2 py-0.5 rounded-full text-xs border border-[var(--card-border)] bg-[var(--content)]"
                    >
                      {c.split(' - ')[0]}
                    </span>
                  ))}
                  <span className="px-2 py-0.5 rounded-full text-xs border border-[var(--card-border)]">
                    {user.studyStyle}
                  </span>
                </div>
                <div className="text-xs text-[var(--muted-foreground)] mt-2">
                  <strong>Match:</strong>{' '}
                  {match.reasons.join(' • ') || 'Open schedule'}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-[var(--card-border)]">
                {actionBtn}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
