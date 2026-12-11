import { useApp } from '../context/AppContext';

export default function GroupsPage() {
  const { currentUser, state, toggleGroupMembership, setModal } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <p className="text-xs text-[var(--muted-foreground)]">
          Join course study groups or create your own.
        </p>
        <button
          type="button"
          onClick={() => setModal({ type: 'createGroup' })}
          className="px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
        >
          + Create Group
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {state.groups.map((g) => {
          const isMember = g.members.includes(currentUser.id);
          return (
            <div
              key={g.id}
              className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)] flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex justify-between items-start gap-2">
                  <h4 className="text-sm font-bold">{g.name}</h4>
                  <span className="text-xs text-[var(--muted-foreground)]">
                    {g.members.length}/{g.max}
                  </span>
                </div>
                <div className="text-xs text-[var(--primary)] font-semibold mt-1">
                  {g.course.split(' - ')[0]}
                </div>
                <p className="text-xs text-[var(--muted-foreground)] mt-1.5">
                  {g.desc}
                </p>
                <div className="text-xs mt-2">🗓️ {g.cadence}</div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-[var(--card-border)]">
                <button
                  type="button"
                  onClick={() => setModal({ type: 'groupChat', groupId: g.id })}
                  className="flex-1 py-1.5 rounded-lg border border-[var(--card-border)] text-xs font-semibold cursor-pointer"
                >
                  💬 Group Chat
                </button>
                <button
                  type="button"
                  onClick={() => toggleGroupMembership(g.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    isMember
                      ? 'border border-[var(--card-border)]'
                      : 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                  }`}
                >
                  {isMember ? 'Leave' : 'Join'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
