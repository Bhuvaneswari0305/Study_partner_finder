import { useState } from 'react';
import { ALL_COURSES, CATALOG } from '../data/catalog';
import { useApp } from '../context/AppContext';

export default function ProfilePage() {
  const { currentUser, saveProfile } = useApp();

  const [name, setName] = useState(currentUser.name);
  const [department, setDepartment] = useState(currentUser.department);
  const [bio, setBio] = useState(currentUser.bio);
  const [courses, setCourses] = useState(currentUser.courses || []);
  const [availability, setAvailability] = useState(currentUser.availability || []);

  const toggleCourse = (c) => {
    setCourses((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  const toggleSlot = (key) => {
    setAvailability((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveProfile({
      name: name.trim(),
      department,
      bio: bio.trim(),
      courses,
      availability,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-5 rounded-xl bg-[var(--card)] border border-[var(--card-border)] space-y-4 max-w-3xl"
    >
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold mb-1">Full Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Department</label>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
          >
            {CATALOG.departments.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold mb-1">Bio</label>
        <textarea
          rows={2}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="w-full px-3 py-2 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold mb-1">Courses</label>
        <div className="grid sm:grid-cols-2 gap-1.5 max-h-32 overflow-y-auto p-2.5 border border-[var(--card-border)] rounded-lg text-xs">
          {ALL_COURSES.map((c) => (
            <label key={c} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={courses.includes(c)}
                onChange={() => toggleCourse(c)}
              />
              <span>{c}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold mb-1">
          Weekly Availability (click to toggle)
        </label>
        <div className="grid grid-cols-8 gap-1 text-center text-xs">
          <div />
          {CATALOG.days.map((d) => (
            <div key={d} className="font-bold py-1">
              {d}
            </div>
          ))}
          {CATALOG.slots.map((sl) => (
            <div key={sl} className="contents">
              <div className="font-semibold flex items-center justify-end pr-1">
                {sl}
              </div>
              {CATALOG.days.map((d) => {
                const key = `${d}-${sl}`;
                const on = availability.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleSlot(key)}
                    className={`py-1.5 rounded border border-[var(--card-border)] cursor-pointer ${
                      on
                        ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                        : 'bg-[var(--content)]'
                    }`}
                  >
                    {on ? '✓' : '·'}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        className="px-4 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
      >
        Save Profile
      </button>
    </form>
  );
}
