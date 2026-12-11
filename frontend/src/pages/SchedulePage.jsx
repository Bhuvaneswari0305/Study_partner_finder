import { useApp } from '../context/AppContext';

export default function SchedulePage() {
  const { state, setModal, completeSession, deleteSession } = useApp();

  const upcoming = state.sessions.filter((s) => !s.completed);
  const completed = state.sessions.filter((s) => s.completed);

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <p className="text-xs text-[var(--muted-foreground)]">
          Completing a session automatically logs study hours to Progress.
        </p>
        <button
          type="button"
          onClick={() => setModal({ type: 'scheduleSession' })}
          className="px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
        >
          + Schedule Session
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {upcoming.map((s) => (
          <div
            key={s.id}
            className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)] space-y-2"
          >
            <div className="flex justify-between items-start text-xs font-bold">
              <span>{s.title}</span>
              <span className="text-[var(--primary)]">
                {s.date} {s.time}
              </span>
            </div>
            <div className="text-xs text-[var(--muted-foreground)]">
              With {s.withLabel} • {s.hours}h • 📍 {s.location}
            </div>
            <div className="flex gap-2 pt-2 border-t border-[var(--card-border)]">
              <button
                type="button"
                onClick={() => completeSession(s.id)}
                className="px-3 py-1.5 rounded-lg bg-[var(--success)] text-white text-xs font-semibold cursor-pointer"
              >
                ✓ Complete (+{s.hours}h)
              </button>
              <button
                type="button"
                onClick={() => deleteSession(s.id)}
                className="px-3 py-1.5 rounded-lg border border-[var(--card-border)] text-xs cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {completed.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-[var(--muted-foreground)]">
            Completed ({completed.length})
          </h4>
          {completed.map((s) => (
            <div
              key={s.id}
              className="p-3 rounded-lg bg-[var(--card)] border border-[var(--card-border)] text-xs opacity-75"
            >
              ✓ {s.title} ({s.hours}h)
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
