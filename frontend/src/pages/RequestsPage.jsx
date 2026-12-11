import { partnersOf } from '../data/catalog';
import { useApp } from '../context/AppContext';

export default function RequestsPage() {
  const {
    currentUser,
    state,
    byId,
    reqTab,
    setReqTab,
    acceptRequest,
    rejectRequest,
    cancelRequest,
    setChatPartnerId,
    setPage,
    setModal,
  } = useApp();

  const incoming = state.requests.filter(
    (r) => r.toId === currentUser.id && r.status === 'pending'
  );
  const outgoing = state.requests.filter(
    (r) => r.fromId === currentUser.id && r.status === 'pending'
  );
  const partners = partnersOf(state.partnerships, currentUser.id)
    .map(byId)
    .filter(Boolean);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setReqTab('incoming')}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--card-border)] cursor-pointer ${
            reqTab === 'incoming'
              ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
              : 'bg-[var(--card)]'
          }`}
        >
          Incoming ({incoming.length})
        </button>
        <button
          type="button"
          onClick={() => setReqTab('outgoing')}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--card-border)] cursor-pointer ${
            reqTab === 'outgoing'
              ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
              : 'bg-[var(--card)]'
          }`}
        >
          Sent ({outgoing.length})
        </button>
        <button
          type="button"
          onClick={() => setReqTab('partners')}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--card-border)] cursor-pointer ${
            reqTab === 'partners'
              ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
              : 'bg-[var(--card)]'
          }`}
        >
          My Partners ({partners.length})
        </button>
      </div>

      <div className="space-y-3">
        {reqTab === 'incoming' &&
          (incoming.length ? (
            incoming.map((r) => {
              const sender = byId(r.fromId);
              return (
                <div
                  key={r.id}
                  className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)] flex flex-wrap justify-between items-center gap-3"
                >
                  <div>
                    <div className="text-sm font-bold">
                      {sender?.name}{' '}
                      <span className="text-xs font-normal text-[var(--muted-foreground)]">
                        ({sender?.department})
                      </span>
                    </div>
                    <p className="text-xs mt-1">"{r.message}"</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => acceptRequest(r.id)}
                      className="px-3 py-1.5 rounded-lg bg-[var(--success)] text-white text-xs font-semibold cursor-pointer"
                    >
                      ✓ Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => rejectRequest(r.id)}
                      className="px-3 py-1.5 rounded-lg bg-[var(--error)] text-white text-xs font-semibold cursor-pointer"
                    >
                      ✕ Reject
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)] text-xs text-[var(--muted-foreground)]">
              No incoming requests.
            </div>
          ))}

        {reqTab === 'outgoing' &&
          (outgoing.length ? (
            outgoing.map((r) => (
              <div
                key={r.id}
                className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)] flex justify-between items-center"
              >
                <div className="text-xs">
                  <strong>{byId(r.toId)?.name}</strong> — Pending ({r.date})
                </div>
                <button
                  type="button"
                  onClick={() => cancelRequest(r.id)}
                  className="px-3 py-1 rounded-lg border border-[var(--card-border)] text-xs cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ))
          ) : (
            <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)] text-xs text-[var(--muted-foreground)]">
              No sent requests.
            </div>
          ))}

        {reqTab === 'partners' &&
          (partners.length ? (
            partners.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)] flex justify-between items-center gap-3"
              >
                <div>
                  <div className="text-sm font-bold">{p.name}</div>
                  <div className="text-xs text-[var(--muted-foreground)]">
                    {p.department} • {p.studyStyle}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setChatPartnerId(p.id);
                      setPage('chat');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
                  >
                    💬 Chat
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setModal({ type: 'scheduleSession', prefill: p.name })
                    }
                    className="px-3 py-1.5 rounded-lg border border-[var(--card-border)] text-xs font-semibold cursor-pointer"
                  >
                    📅 Schedule
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)] text-xs text-[var(--muted-foreground)]">
              No partners yet.
            </div>
          ))}
      </div>
    </div>
  );
}
