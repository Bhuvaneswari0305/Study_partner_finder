import { useState } from 'react';
import { initials, partnersOf } from '../data/catalog';
import { useApp } from '../context/AppContext';

export default function ChatPage() {
  const {
    currentUser,
    state,
    byId,
    chatPartnerId,
    setChatPartnerId,
    sendDirectMessage,
    setPage,
    setModal,
  } = useApp();
  const [draft, setDraft] = useState('');

  const partners = partnersOf(state.partnerships, currentUser.id)
    .map(byId)
    .filter(Boolean);

  if (!partners.length) {
    return (
      <div className="p-6 rounded-xl bg-[var(--card)] border border-[var(--card-border)] text-center space-y-2">
        <p className="text-sm font-bold">No connected partners yet</p>
        <button
          type="button"
          onClick={() => setPage('discover')}
          className="px-4 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
        >
          Find Partners
        </button>
      </div>
    );
  }

  const activePartner =
    partners.find((p) => p.id === chatPartnerId) || partners[0];

  const thread = state.messages.filter(
    (m) =>
      (m.fromId === currentUser.id && m.toId === activePartner.id) ||
      (m.fromId === activePartner.id && m.toId === currentUser.id)
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendDirectMessage(activePartner.id, draft);
    setDraft('');
  };

  return (
    <div
      className="grid md:grid-cols-12 rounded-xl bg-[var(--card)] border border-[var(--card-border)] overflow-hidden"
      style={{ minHeight: 430 }}
    >
      <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[var(--card-border)]">
        {partners.map((p) => (
          <div
            key={p.id}
            onClick={() => setChatPartnerId(p.id)}
            className={`p-3 border-b border-[var(--card-border)] cursor-pointer flex items-center gap-2.5 ${
              p.id === activePartner.id ? 'bg-[var(--content)] font-bold' : ''
            }`}
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
              style={{ background: p.color }}
            >
              {initials(p.name)}
            </div>
            <div className="text-xs truncate">{p.name}</div>
          </div>
        ))}
      </div>

      <div className="md:col-span-8 flex flex-col">
        <div className="p-3 border-b border-[var(--card-border)] flex justify-between items-center">
          <div className="text-xs font-bold">
            {activePartner.name}{' '}
            <span className="font-normal text-[var(--muted-foreground)]">
              • {activePartner.location}
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              setModal({ type: 'scheduleSession', prefill: activePartner.name })
            }
            className="px-2.5 py-1 rounded-lg border border-[var(--card-border)] text-xs font-semibold cursor-pointer"
          >
            📅 Invite to Session
          </button>
        </div>

        <div className="flex-1 p-4 space-y-2.5 overflow-y-auto max-h-72">
          {thread.map((m) => (
            <div
              key={m.id}
              className={`max-w-[78%] p-2.5 rounded-xl text-xs ${
                m.fromId === currentUser.id
                  ? 'ml-auto bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'bg-[var(--content)] border border-[var(--card-border)]'
              }`}
            >
              <div>{m.text}</div>
              <div className="opacity-70 text-[10px] mt-1">{m.time}</div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-3 border-t border-[var(--card-border)] flex gap-2"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Message ${activePartner.name}...`}
            className="flex-1 px-3 py-1.5 text-xs rounded-full border border-[var(--card-border)] bg-[var(--background)]"
            required
          />
          <button
            type="submit"
            className="px-4 py-1.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
