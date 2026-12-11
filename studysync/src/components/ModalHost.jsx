import { useState } from 'react';
import { ALL_COURSES, CATALOG } from '../data/catalog';
import { useApp } from '../context/AppContext';

function OnboardingContent() {
  const { currentUser, completeOnboarding } = useApp();
  const [courses, setCourses] = useState(currentUser?.courses || []);
  const [studyStyle, setStudyStyle] = useState(
    currentUser?.studyStyle || CATALOG.styles[0]
  );
  const [location, setLocation] = useState(currentUser?.location || CATALOG.locations[0]);
  const [interestsText, setInterestsText] = useState('');

  const toggleCourse = (c) => {
    setCourses((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const interests = interestsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    completeOnboarding({ courses, studyStyle, location, interests });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-xs text-[var(--muted-foreground)]">
        Select your courses, study style, and interests for Smart Matching.
      </p>
      <div className="max-h-36 overflow-y-auto border border-[var(--card-border)] rounded-lg p-2.5 space-y-1.5 text-xs">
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
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold mb-1">Study Style</label>
          <select
            value={studyStyle}
            onChange={(e) => setStudyStyle(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
          >
            {CATALOG.styles.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Location</label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
          >
            {CATALOG.locations.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold mb-1">
          Interests (comma-separated)
        </label>
        <input
          type="text"
          value={interestsText}
          onChange={(e) => setInterestsText(e.target.value)}
          placeholder="Algorithms, Coffee, Hackathons"
          className="w-full px-3 py-2 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
        />
      </div>
      <button
        type="submit"
        className="w-full py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
      >
        Save &amp; Find Partners
      </button>
    </form>
  );
}

function SendRequestContent({ targetId }) {
  const { byId, sendRequest } = useApp();
  const target = byId(targetId);
  const [msg, setMsg] = useState(
    `Hi ${target?.name.split(' ')[0] || 'there'}! Want to study together this week?`
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    sendRequest(targetId, msg);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        rows={3}
        value={msg}
        onChange={(e) => setMsg(e.target.value)}
        className="w-full p-2.5 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
      />
      <button
        type="submit"
        className="w-full py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
      >
        Send Study Request
      </button>
    </form>
  );
}

function CreateGroupContent() {
  const { createGroup } = useApp();
  const [name, setName] = useState('');
  const [course, setCourse] = useState(ALL_COURSES[0]);
  const [desc, setDesc] = useState('');
  const [cadence, setCadence] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    createGroup({ name, course, desc, cadence });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Group Name"
        className="w-full px-3 py-2 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
        required
      />
      <select
        value={course}
        onChange={(e) => setCourse(e.target.value)}
        className="w-full px-3 py-2 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
      >
        {ALL_COURSES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <input
        type="text"
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        placeholder="Short description"
        className="w-full px-3 py-2 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
        required
      />
      <input
        type="text"
        value={cadence}
        onChange={(e) => setCadence(e.target.value)}
        placeholder="Thursdays 6 PM • Library"
        className="w-full px-3 py-2 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
        required
      />
      <button
        type="submit"
        className="w-full py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
      >
        Create Group
      </button>
    </form>
  );
}

function GroupChatContent({ groupId }) {
  const { state, byId, sendGroupMessage } = useApp();
  const [text, setText] = useState('');
  const group = state.groups.find((g) => g.id === groupId);
  const msgs = state.groupMessages[groupId] || [];

  if (!group) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendGroupMessage(groupId, text);
    setText('');
  };

  return (
    <div className="space-y-3">
      <div className="text-xs text-[var(--muted-foreground)]">
        {group.course} • {group.cadence}
      </div>
      <div className="flex flex-wrap gap-1">
        {group.members.map((id) => (
          <span
            key={id}
            className="px-2 py-0.5 rounded-full text-xs bg-[var(--content)] border border-[var(--card-border)]"
          >
            👤 {byId(id)?.name || 'Student'}
          </span>
        ))}
      </div>
      <div className="max-h-52 overflow-y-auto p-2.5 rounded-lg bg-[var(--content)] border border-[var(--card-border)] space-y-2 text-xs">
        {msgs.length ? (
          msgs.map((m, idx) => (
            <div
              key={idx}
              className="p-2 rounded bg-[var(--card)] border border-[var(--card-border)]"
            >
              <strong>{byId(m.senderId)?.name || 'Student'}</strong>: {m.text}
            </div>
          ))
        ) : (
          <span className="text-[var(--muted-foreground)]">No messages yet.</span>
        )}
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message group..."
          className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
          required
        />
        <button
          type="submit"
          className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer"
        >
          Send
        </button>
      </form>
    </div>
  );
}

function ScheduleSessionContent({ prefill = '' }) {
  const { currentUser, scheduleSession } = useApp();
  const courseOptions = currentUser?.courses?.length
    ? currentUser.courses
    : ['General Study'];

  const [title, setTitle] = useState('');
  const [withLabel, setWithLabel] = useState(prefill);
  const [course, setCourse] = useState(courseOptions[0]);
  const [date, setDate] = useState('2026-12-12');
  const [time, setTime] = useState('18:00');
  const [hours, setHours] = useState(1.5);
  const [location, setLocation] = useState(currentUser?.location || 'Main Library');

  const handleSubmit = (e) => {
    e.preventDefault();
    scheduleSession({ title, withLabel, course, date, time, hours, location });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-xs">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Session Title (e.g., Midterm Review)"
        className="w-full px-3 py-2 rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
        required
      />
      <div className="grid grid-cols-2 gap-2">
        <input
          type="text"
          value={withLabel}
          onChange={(e) => setWithLabel(e.target.value)}
          placeholder="Partner or Group"
          className="w-full px-3 py-2 rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
          required
        />
        <select
          value={course}
          onChange={(e) => setCourse(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
        >
          {courseOptions.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-2 py-2 rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
          required
        />
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="px-2 py-2 rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
          required
        />
        <input
          type="number"
          step="0.5"
          min="0.5"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          className="px-2 py-2 rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
          required
        />
      </div>
      <input
        type="text"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-[var(--card-border)] bg-[var(--background)]"
        required
      />
      <button
        type="submit"
        className="w-full py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold cursor-pointer"
      >
        Schedule Session
      </button>
    </form>
  );
}

export default function ModalHost() {
  const { modal, closeModal, state, byId } = useApp();

  if (!modal) return null;

  let title = 'Modal';
  let content = null;

  if (modal.type === 'onboarding') {
    title = 'Complete Your Study Profile';
    content = <OnboardingContent />;
  } else if (modal.type === 'sendRequest') {
    const target = byId(modal.targetId);
    title = `Request ${target?.name || 'Student'}`;
    content = <SendRequestContent targetId={modal.targetId} />;
  } else if (modal.type === 'createGroup') {
    title = 'Create Study Group';
    content = <CreateGroupContent />;
  } else if (modal.type === 'groupChat') {
    const group = state.groups.find((g) => g.id === modal.groupId);
    title = group?.name || 'Group Chat';
    content = <GroupChatContent groupId={modal.groupId} />;
  } else if (modal.type === 'scheduleSession') {
    title = 'Schedule Study Session';
    content = <ScheduleSessionContent prefill={modal.prefill || ''} />;
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl w-full max-w-lg max-h-[88vh] flex flex-col shadow-lg">
        <div className="px-5 py-3.5 border-b border-[var(--card-border)] flex items-center justify-between">
          <h3 className="text-sm font-bold">{title}</h3>
          <button
            type="button"
            onClick={closeModal}
            className="px-2 py-1 text-xs rounded border border-[var(--card-border)] cursor-pointer"
          >
            ✕
          </button>
        </div>
        <div className="p-5 overflow-y-auto text-sm">{content}</div>
      </div>
    </div>
  );
}
