import { useState } from 'react';
import { CATALOG, SEED } from '../data/catalog';
import { useApp } from '../context/AppContext';

export default function AuthView() {
  const { login, loginWithCredentials, registerStudent, toast } = useApp();
  const [tab, setTab] = useState('login');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPw, setLoginPw] = useState('');
  const [loginErr, setLoginErr] = useState('');

  const [regName, setRegName] = useState('');
  const [regYear, setRegYear] = useState('Junior');
  const [regEmail, setRegEmail] = useState('');
  const [regDept, setRegDept] = useState(CATALOG.departments[0]);
  const [regPw, setRegPw] = useState('');
  const [regErr, setRegErr] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    const ok = await loginWithCredentials(loginEmail, loginPw);
    if (!ok) {
      setLoginErr('Invalid email or password.');
      return;
    }
    setLoginErr('');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const res = await registerStudent({
      name: regName,
      year: regYear,
      email: regEmail,
      department: regDept,
      password: regPw,
    });
    if (!res.ok) {
      setRegErr(res.error);
      return;
    }
    setRegErr('');
  };

  const handleDemoLogin = () => {
    login(SEED.demoId);
    toast('Logged in as Alex Chen (Demo)');
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12">
      <div className="hidden lg:flex lg:col-span-6 bg-[var(--primary)] text-[var(--primary-foreground)] p-10 flex-col justify-center">
        <div className="max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 text-2xl font-extrabold">
            <span>🎓</span>
            <span>StudySync</span>
          </div>
          <h1 className="text-3xl font-extrabold leading-tight">
            Find your ideal college study partner.
          </h1>
          <p className="text-sm opacity-90">
            Match with classmates who share your courses, study schedule, interests, and
            learning style. Build study groups, schedule sessions, and track your academic
            progress together.
          </p>
          <div className="space-y-3 pt-2 text-xs">
            <div className="p-3 rounded-lg bg-white/10">
              <strong>✨ Equal-Weight Smart Matching</strong> — 25% Courses, 25% Schedule,
              25% Interests, 25% Study Style.
            </div>
            <div className="p-3 rounded-lg bg-white/10">
              <strong>💬 1-on-1 Chat &amp; Study Groups</strong> — Direct chat + session
              invites + course group discussions.
            </div>
            <div className="p-3 rounded-lg bg-white/10">
              <strong>⏱️ Scheduler &amp; Pomodoro Tracker</strong> — Plan sessions and
              auto-log focus hours.
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-6 shadow-sm">
          <div className="grid grid-cols-2 gap-1 bg-[var(--content)] p-1 rounded-lg mb-5">
            <button
              type="button"
              onClick={() => setTab('login')}
              className={`py-2 rounded-md text-xs font-semibold cursor-pointer ${
                tab === 'login'
                  ? 'bg-[var(--card)] text-[var(--foreground)] shadow-xs'
                  : 'text-[var(--muted-foreground)]'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => setTab('register')}
              className={`py-2 rounded-md text-xs font-semibold cursor-pointer ${
                tab === 'register'
                  ? 'bg-[var(--card)] text-[var(--foreground)] shadow-xs'
                  : 'text-[var(--muted-foreground)]'
              }`}
            >
              Register
            </button>
          </div>

          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <h2 className="text-lg font-bold">Welcome back</h2>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Sign in with your college email
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">College Email</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="alex.chen@university.edu"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Password</label>
                <input
                  type="password"
                  value={loginPw}
                  onChange={(e) => setLoginPw(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
                  required
                />
              </div>
              {loginErr && <div className="text-xs text-[var(--error)]">{loginErr}</div>}
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-sm font-semibold cursor-pointer"
              >
                Log In
              </button>
              <div className="text-center text-xs text-[var(--muted-foreground)] py-1">
                — or —
              </div>
              <button
                type="button"
                onClick={handleDemoLogin}
                className="w-full py-2.5 rounded-lg border border-[var(--card-border)] bg-[var(--content)] text-sm font-semibold cursor-pointer"
              >
                🚀 Instant Demo Login (Alex Chen — CS Junior)
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <h2 className="text-lg font-bold">Create Student Account</h2>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Quick signup, then guided course &amp; schedule setup
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Full Name</label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Jordan Taylor"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Year</label>
                  <select
                    value={regYear}
                    onChange={(e) => setRegYear(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
                  >
                    <option>Freshman</option>
                    <option>Sophomore</option>
                    <option>Junior</option>
                    <option>Senior</option>
                    <option>Graduate</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">College Email</label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="jordan.t@university.edu"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Department</label>
                  <select
                    value={regDept}
                    onChange={(e) => setRegDept(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
                  >
                    {CATALOG.departments.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Password</label>
                  <input
                    type="password"
                    minLength={6}
                    value={regPw}
                    onChange={(e) => setRegPw(e.target.value)}
                    placeholder="Min 6 chars"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
                    required
                  />
                </div>
              </div>
              {regErr && <div className="text-xs text-[var(--error)]">{regErr}</div>}
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-sm font-semibold cursor-pointer"
              >
                Create Account &amp; Setup Profile
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
