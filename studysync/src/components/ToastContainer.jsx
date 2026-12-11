import { useApp } from '../context/AppContext';

export default function ToastContainer() {
  const { toasts } = useApp();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-4 right-4 space-y-2 z-50">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="px-4 py-2.5 rounded-lg bg-[var(--foreground)] text-[var(--background)] text-xs font-semibold shadow-md"
        >
          {t.msg}
        </div>
      ))}
    </div>
  );
}
