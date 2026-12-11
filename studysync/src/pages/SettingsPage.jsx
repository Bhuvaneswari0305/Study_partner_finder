import { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function SettingsPage() {
  const { currentUser, saveSettings, resetDemo } = useApp();

  const [email, setEmail] = useState(currentUser.email);
  const [notifs, setNotifs] = useState(currentUser.notifs);
  const [visible, setVisible] = useState(currentUser.visible);

  const handleSubmit = (e) => {
    e.preventDefault();
    saveSettings({ email: email.trim(), notifs, visible });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-5 rounded-xl bg-[var(--card)] border border-[var(--card-border)] space-y-4 max-w-lg"
    >
      <div>
        <label className="block text-xs font-semibold mb-1">College Email</label>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
        />
      </div>

      <label className="flex items-center justify-between text-xs cursor-pointer">
        <span>Email Notifications</span>
        <input
          type="checkbox"
          checked={notifs}
          onChange={(e) => setNotifs(e.target.checked)}
        />
      </label>

      <label className="flex items-center justify-between text-xs cursor-pointer">
        <span>Visible in Partner Search</span>
        <input
          type="checkbox"
          checked={visible}
          onChange={(e) => setVisible(e.target.checked)}
        />
      </label>

      <div className="flex gap-2">
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
        >
          Save Settings
        </button>
        <button
          type="button"
          onClick={resetDemo}
          className="px-4 py-2 rounded-lg border border-[var(--card-border)] text-xs font-semibold cursor-pointer"
        >
          Reset Demo
        </button>
      </div>
    </form>
  );
}
