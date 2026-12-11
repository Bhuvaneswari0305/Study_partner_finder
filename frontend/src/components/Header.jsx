import { PAGE_TITLES } from '../data/catalog';
import { useApp } from '../context/AppContext';

export default function Header() {
  const { page, state, currentUser } = useApp();
  const userLogsCount = state.logs.filter((l) => l.userId === currentUser?.id).length;
  const streak = Math.max(1, userLogsCount + 2);

  return (
    <header className="px-5 py-3 border-b border-[var(--card-border)] bg-[var(--card)] flex items-center justify-between gap-3">
      <h2 className="text-base font-bold">{PAGE_TITLES[page] || 'StudySync'}</h2>
      <div className="flex items-center gap-2 text-xs">
        <span className="px-2.5 py-1 rounded-full bg-[var(--content)] border border-[var(--card-border)] font-semibold">
          🔥 <span>{streak}</span> day streak
        </span>
      </div>
    </header>
  );
}
