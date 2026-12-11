import { calcMatch, initials, partnersOf } from '../data/catalog';
import { useApp } from '../context/AppContext';

export default function DashboardPage() {
  const { currentUser, state, setPage, setModal } = useApp();

  const partnerIds = partnersOf(state.partnerships, currentUser.id);
  const pending = state.requests.filter(
    (r) => r.toId === currentUser.id && r.status === 'pending'
  );
  const upcoming = state.sessions.filter((s) => !s.completed);
  const hrs = state.logs
    .filter((l) => l.userId === currentUser.id)
    .reduce((sum, l) => sum + l.hours, 0);
  const myGroupsCount = state.groups.filter((g) =>
    g.members.includes(currentUser.id)
  ).length;

  const topMatches = state.users
    .filter((x) => x.id !== currentUser.id && x.visible)
    .map((x) => ({ user: x, match: calcMatch(currentUser, x) }))
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, 3);

  return (
    <div className="space-y-5">
      <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--card-border)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold">
            Welcome back, {currentUser.name.split(' ')[0]}! 👋
          </h3>
          <p className="text-xs text-[var(--muted-foreground)]">
            You have {upcoming.length} upcoming sessions and {pending.length} pending
            requests.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPage('discover')}
            className="px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
          >
            🔍 Find Partners
          </button>
          <button
            type="button"
            onClick={() => setModal({ type: 'scheduleSession' })}
            className="px-3.5 py-2 rounded-lg bg-[var(--content)] border border-[var(--card-border)] text-xs font-semibold cursor-pointer"
          >
            📅 Schedule Session
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)]">
          <div className="text-xs text-[var(--muted-foreground)]">Hours Logged</div>
          <div className="text-2xl font-extrabold mt-1">{hrs.toFixed(1)}h</div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)]">
          <div className="text-xs text-[var(--muted-foreground)]">Study Partners</div>
          <div className="text-2xl font-extrabold mt-1">{partnerIds.length}</div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)]">
          <div className="text-xs text-[var(--muted-foreground)]">Upcoming Sessions</div>
          <div className="text-2xl font-extrabold mt-1">{upcoming.length}</div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)]">
          <div className="text-xs text-[var(--muted-foreground)]">Study Groups</div>
          <div className="text-2xl font-extrabold mt-1">{myGroupsCount}</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)] space-y-3">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-bold">✨ Top Smart Matches</h4>
            <button
              type="button"
              onClick={() => setPage('discover')}
              className="text-xs text-[var(--link)] cursor-pointer"
            >
              See all →
            </button>
          </div>
          {topMatches.map(({ user, match }) => (
            <div
              key={user.id}
              className="p-3 rounded-lg border border-[var(--card-border)] flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                  style={{ background: user.color }}
                >
                  {initials(user.name)}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{user.name}</div>
                  <div className="text-xs text-[var(--muted-foreground)] truncate">
                    {match.reasons.join(' • ') || user.department}
                  </div>
                </div>
              </div>
              <span className="px-2 py-1 rounded-full text-xs font-bold bg-[var(--content)] text-[var(--success)] shrink-0">
                {match.score}%
              </span>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)] space-y-3">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-bold">📅 Upcoming Sessions</h4>
            <button
              type="button"
              onClick={() => setPage('schedule')}
              className="text-xs text-[var(--link)] cursor-pointer"
            >
              Manage →
            </button>
          </div>
          {upcoming.length ? (
            upcoming.slice(0, 3).map((s) => (
              <div
                key={s.id}
                className="p-3 rounded-lg border border-[var(--card-border)]"
              >
                <div className="flex justify-between gap-2 text-xs font-bold">
                  <span>{s.title}</span>
                  <span className="text-[var(--primary)]">
                    {s.date} {s.time}
                  </span>
                </div>
                <div className="text-xs text-[var(--muted-foreground)] mt-1">
                  With {s.withLabel} • 📍 {s.location}
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-[var(--muted-foreground)]">
              No upcoming sessions.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
