import { initials } from '../data/catalog';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { id: 'dashboard', label: '🏠 Dashboard' },
  { id: 'discover', label: '🔍 Find Partners' },
  { id: 'requests', label: '🤝 Requests', hasBadge: true },
  { id: 'chat', label: '💬 Messages' },
  { id: 'groups', label: '👥 Study Groups' },
  { id: 'schedule', label: '📅 Sessions' },
  { id: 'progress', label: '📈 Progress' },
  { id: 'profile', label: '🪪 My Profile' },
  { id: 'settings', label: '⚙️ Settings' },
];

export default function Sidebar() {
  const { currentUser, state, page, setPage, logout } = useApp();

  if (!currentUser) return null;

  const pendingCount = state.requests.filter(
    (r) => r.toId === currentUser.id && r.status === 'pending'
  ).length;

  return (
    <aside className="md:w-60 bg-[var(--sidebar)] border-b md:border-b-0 md:border-r border-[var(--card-border)] p-3 flex flex-col gap-2 shrink-0">
      <div className="flex items-center justify-between px-2 py-1">
        <div className="flex items-center gap-2 font-extrabold text-base text-[var(--primary)]">
          <span>🎓</span>
          <span>StudySync</span>
        </div>
        <button
          type="button"
          onClick={logout}
          className="text-xs px-2 py-1 rounded border border-[var(--card-border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
        >
          Log Out
        </button>
      </div>

      <nav className="flex md:flex-col gap-1 overflow-x-auto whitespace-nowrap pb-1 md:pb-0">
        {NAV_ITEMS.map((item) => {
          const active = page === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPage(item.id)}
              className={`text-left px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                item.hasBadge ? 'flex items-center justify-between gap-2' : ''
              } ${
                active
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'text-[var(--muted-foreground)] hover:bg-[var(--content)]'
              }`}
            >
              <span>{item.label}</span>
              {item.hasBadge && pendingCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-xs bg-[var(--primary)] text-[var(--primary-foreground)]">
                  {pendingCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="hidden md:flex mt-auto pt-3 border-t border-[var(--card-border)] items-center gap-2 px-1">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
          style={{ background: currentUser.color }}
        >
          {initials(currentUser.name)}
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold truncate">{currentUser.name}</div>
          <div className="text-xs text-[var(--muted-foreground)] truncate">
            {currentUser.department} • {currentUser.year}
          </div>
        </div>
      </div>
    </aside>
  );
}
