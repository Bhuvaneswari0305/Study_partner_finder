import { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function ProgressPage() {
  const { currentUser, state, pomo, setPomo, logStudyHours, toast } = useApp();

  const courseOptions = currentUser.courses.length
    ? currentUser.courses
    : ['General Study'];

  const [course, setCourse] = useState(courseOptions[0]);
  const [hours, setHours] = useState(1);
  const [note, setNote] = useState('');

  const myLogs = state.logs.filter((l) => l.userId === currentUser.id);
  const totalHours = myLogs.reduce((sum, l) => sum + l.hours, 0);
  const pct = Math.min(
    100,
    Math.round((totalHours / (currentUser.goalHours || 15)) * 100)
  );

  const mm = String(Math.floor(pomo.sec / 60)).padStart(2, '0');
  const ss = String(pomo.sec % 60).padStart(2, '0');

  const handleLogSubmit = (e) => {
    e.preventDefault();
    logStudyHours({ course, hours, note });
    setNote('');
  };

  return (
    <div className="space-y-5">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-[var(--card)] border border-[var(--card-border)] text-center space-y-3">
          <h3 className="text-sm font-bold">🍅 Pomodoro Focus Timer</h3>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => setPomo({ mode: 'focus', sec: 25 * 60, running: false })}
              className={`px-3 py-1 rounded-full text-xs font-semibold border border-[var(--card-border)] cursor-pointer ${
                pomo.mode === 'focus'
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : ''
              }`}
            >
              25m Focus
            </button>
            <button
              type="button"
              onClick={() => setPomo({ mode: 'break', sec: 5 * 60, running: false })}
              className={`px-3 py-1 rounded-full text-xs font-semibold border border-[var(--card-border)] cursor-pointer ${
                pomo.mode === 'break'
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : ''
              }`}
            >
              5m Break
            </button>
          </div>

          <div className="text-4xl font-extrabold font-mono">
            {mm}:{ss}
          </div>

          <div className="flex justify-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() =>
                setPomo((prev) => ({ ...prev, running: !prev.running }))
              }
              className="px-4 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
            >
              {pomo.running ? '⏸ Pause' : '▶ Start'}
            </button>
            <button
              type="button"
              onClick={() =>
                setPomo((prev) => ({
                  ...prev,
                  running: false,
                  sec: prev.mode === 'focus' ? 25 * 60 : 5 * 60,
                }))
              }
              className="px-3 py-1.5 rounded-lg border border-[var(--card-border)] text-xs font-semibold cursor-pointer"
            >
              ↺ Reset
            </button>
            <button
              type="button"
              onClick={() => {
                logStudyHours({
                  course: currentUser.courses[0] || 'General Study',
                  hours: 0.5,
                  note: 'Pomodoro Focus Block',
                });
                toast('+0.5h logged!');
              }}
              className="px-3 py-1.5 rounded-lg bg-[var(--success)] text-white text-xs font-semibold cursor-pointer"
            >
              ✓ Log (+0.5h)
            </button>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[var(--card)] border border-[var(--card-border)] space-y-3">
          <h3 className="text-sm font-bold">
            🎯 Weekly Goal ({totalHours.toFixed(1)}h / {currentUser.goalHours}h • {pct}
            %)
          </h3>
          <div className="w-full h-2.5 rounded-full bg-[var(--content)] overflow-hidden">
            <div
              className="h-full bg-[var(--primary)]"
              style={{ width: `${pct}%` }}
            />
          </div>
          <form onSubmit={handleLogSubmit} className="space-y-2 pt-2">
            <div className="grid grid-cols-2 gap-2">
              <select
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
              >
                {courseOptions.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
              />
            </div>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Topic studied..."
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
              required
            />
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
            >
              Log Study Hours
            </button>
          </form>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--card-border)] space-y-2">
        <h4 className="text-sm font-bold">Recent Study Logs</h4>
        {myLogs.map((l) => (
          <div
            key={l.id}
            className="flex justify-between text-xs py-1.5 border-b border-[var(--card-border)]"
          >
            <span>
              <strong>{l.course.split(' - ')[0]}</strong> — {l.note}
            </span>
            <span className="font-bold text-[var(--primary)]">+{l.hours}h</span>
          </div>
        ))}
      </div>
    </div>
  );
}
