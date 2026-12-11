// StudySync — Main Application Controller

(function () {
  const STORAGE_KEY = 'studysync_state_v1';

  // --- STATE MANAGEMENT ---
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('Failed to parse saved state, resetting.', e);
    }
    const initial = {
      currentUserId: null,
      users: JSON.parse(JSON.stringify(window.SEED_DATA.users)),
      partnerships: JSON.parse(JSON.stringify(window.SEED_DATA.partnerships)),
      requests: JSON.parse(JSON.stringify(window.SEED_DATA.requests)),
      messages: JSON.parse(JSON.stringify(window.SEED_DATA.messages)),
      groups: JSON.parse(JSON.stringify(window.SEED_DATA.groups)),
      groupMessages: JSON.parse(JSON.stringify(window.SEED_DATA.groupMessages)),
      sessions: JSON.parse(JSON.stringify(window.SEED_DATA.sessions)),
      progressLogs: JSON.parse(JSON.stringify(window.SEED_DATA.progressLogs))
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  let state = loadState();
  let currentPage = 'dashboard';
  let activeChatPartnerId = null;
  let requestsTab = 'incoming';
  let discoverFilters = { query: '', department: 'All', style: 'All', location: 'All', minMatch: 0 };

  // Pomodoro state
  let pomo = {
    mode: 'focus', // 'focus' | 'break'
    secondsLeft: 25 * 60,
    running: false,
    intervalId: null
  };

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getCurrentUser() {
    return state.users.find(u => u.id === state.currentUserId) || null;
  }

  function getUserById(id) {
    return state.users.find(u => u.id === id);
  }

  function getInitials(name) {
    return (name || '?')
      .split(' ')
      .map(p => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  // --- PARTNERSHIP HELPERS ---
  function getConnectedPartnerIds(userId) {
    return state.partnerships
      .filter(p => p.status === 'accepted' && p.users.includes(userId))
      .map(p => (p.users[0] === userId ? p.users[1] : p.users[0]));
  }

  function getRequestStatusBetween(meId, otherId) {
    if (getConnectedPartnerIds(meId).includes(otherId)) return 'connected';
    const sent = state.requests.find(r => r.fromId === meId && r.toId === otherId && r.status === 'pending');
    if (sent) return 'sent';
    const received = state.requests.find(r => r.fromId === otherId && r.toId === meId && r.status === 'pending');
    if (received) return 'received';
    return 'none';
  }

  // --- MODAL HELPERS ---
  function openModal(title, htmlContent) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = htmlContent;
    document.getElementById('modal-backdrop').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
    document.getElementById('modal-body').innerHTML = '';
  }

  // --- AUTHENTICATION ---
  function initAuth() {
    const deptSelect = document.getElementById('reg-dept');
    deptSelect.innerHTML = window.STUDY_CATALOG.departments
      .map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`)
      .join('');

    document.querySelectorAll('.auth-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const mode = tab.dataset.authTab;
        document.getElementById('login-form').classList.toggle('hidden', mode !== 'login');
        document.getElementById('register-form').classList.toggle('hidden', mode !== 'register');
      });
    });

    document.getElementById('login-form').addEventListener('submit', e => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim().toLowerCase();
      const pw = document.getElementById('login-password').value;
      const user = state.users.find(u => u.email.toLowerCase() === email && u.password === pw);
      const errEl = document.getElementById('login-error');
      if (!user) {
        errEl.textContent = 'Invalid college email or password.';
        errEl.classList.remove('hidden');
        return;
      }
      errEl.classList.add('hidden');
      loginUser(user.id);
    });

    document.getElementById('demo-login-btn').addEventListener('click', () => {
      loginUser(window.SEED_DATA.demoUserId);
      showToast('Logged in as Alex Chen (Demo)');
    });

    document.getElementById('register-form').addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const year = document.getElementById('reg-year').value;
      const email = document.getElementById('reg-email').value.trim().toLowerCase();
      const department = document.getElementById('reg-dept').value;
      const password = document.getElementById('reg-password').value;
      const errEl = document.getElementById('register-error');

      if (state.users.some(u => u.email.toLowerCase() === email)) {
        errEl.textContent = 'An account with this email already exists.';
        errEl.classList.remove('hidden');
        return;
      }

      errEl.classList.add('hidden');
      const colors = ['#4f46e5', '#0ea5e9', '#10b981', '#ec4899', '#f59e0b', '#8b5cf6'];
      const newUser = {
        id: 'u_' + Date.now(),
        name,
        email,
        password,
        year,
        department,
        avatarColor: colors[Math.floor(Math.random() * colors.length)],
        bio: `${year} in ${department}. Looking for motivated study partners!`,
        courses: (window.STUDY_CATALOG.coursesByDept[department] || []).slice(0, 2),
        subjects: [],
        interests: [],
        studyStyle: 'Pomodoro (25/5)',
        location: 'Main Library',
        goalHoursPerWeek: 15,
        availability: ['Mon-Evening', 'Wed-Evening', 'Sat-Morning'],
        settings: { emailNotifs: true, profileVisible: true, darkMode: false }
      };
      state.users.push(newUser);
      saveState();
      loginUser(newUser.id);
      openOnboardingModal();
    });
  }

  function loginUser(userId) {
    state.currentUserId = userId;
    saveState();
    const user = getCurrentUser();
    document.body.classList.toggle('dark', Boolean(user.settings?.darkMode));
    document.getElementById('auth-view').classList.add('hidden');
    document.getElementById('app-view').classList.remove('hidden');
    updateSidebarUser();
    navigate('dashboard');
  }

  function logoutUser() {
    if (pomo.intervalId) clearInterval(pomo.intervalId);
    pomo.running = false;
    state.currentUserId = null;
    saveState();
    document.body.classList.remove('dark');
    document.getElementById('app-view').classList.add('hidden');
    document.getElementById('auth-view').classList.remove('hidden');
    showToast('You have been logged out.');
  }

  // --- GUIDED ONBOARDING MODAL AFTER SIGNUP ---
  function openOnboardingModal() {
    const me = getCurrentUser();
    const deptCourses = window.STUDY_CATALOG.coursesByDept[me.department] || [];
    const allCourses = [...new Set([...deptCourses, ...Object.values(window.STUDY_CATALOG.coursesByDept).flat()])];

    openModal('Complete Your Study Profile', `
      <p class="muted" style="margin-bottom:14px;">Select your current courses, study style, and weekly availability so Smart Matching can find your best partners.</p>
      <form id="onboarding-form">
        <div class="form-group">
          <label>Select Your Courses</label>
          <div style="max-height:140px;overflow-y:auto;border:1px solid var(--border);padding:10px;border-radius:8px;display:grid;gap:6px;">
            ${allCourses.map(c => `
              <label style="display:flex;align-items:center;gap:8px;font-weight:400;margin:0;cursor:pointer;">
                <input type="checkbox" name="ob-course" value="${escapeHtml(c)}" ${me.courses.includes(c) ? 'checked' : ''} style="width:auto;" />
                <span>${escapeHtml(c)}</span>
              </label>
            `).join('')}
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Preferred Study Style</label>
            <select id="ob-style">
              ${window.STUDY_CATALOG.studyStyles.map(s => `<option value="${escapeHtml(s)}" ${me.studyStyle === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Preferred Location</label>
            <select id="ob-loc">
              ${window.STUDY_CATALOG.locations.map(l => `<option value="${escapeHtml(l)}" ${me.location === l ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Interests & Subjects (comma-separated)</label>
          <input type="text" id="ob-interests" placeholder="e.g., Algorithms, Coffee, Exam Prep, Hackathons" value="${escapeHtml(me.interests.join(', '))}" />
        </div>
        <button type="submit" class="btn btn-primary btn-full">Save Profile & Find Partners</button>
      </form>
    `);

    document.getElementById('onboarding-form').addEventListener('submit', e => {
      e.preventDefault();
      me.courses = [...document.querySelectorAll('input[name="ob-course"]:checked')].map(el => el.value);
      me.studyStyle = document.getElementById('ob-style').value;
      me.location = document.getElementById('ob-loc').value;
      me.interests = document.getElementById('ob-interests').value
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
      saveState();
      closeModal();
      showToast('Profile setup complete!');
      navigate('discover');
    });
  }

  // --- NAVIGATION & SIDEBAR ---
  function updateSidebarUser() {
    const me = getCurrentUser();
    if (!me) return;
    const av = document.getElementById('sidebar-avatar');
    av.textContent = getInitials(me.name);
    av.style.background = me.avatarColor || '#4f46e5';
    document.getElementById('sidebar-user-name').textContent = me.name;
    document.getElementById('sidebar-user-meta').textContent = `${me.department} • ${me.year}`;

    const pendingIn = state.requests.filter(r => r.toId === me.id && r.status === 'pending').length;
    const badgeReq = document.getElementById('nav-badge-requests');
    badgeReq.textContent = pendingIn;
    badgeReq.classList.toggle('hidden', pendingIn === 0);

    const logsCount = state.progressLogs.filter(l => l.userId === me.id).length;
    document.getElementById('topbar-streak').textContent = Math.max(1, logsCount + 2);
  }

  function navigate(page) {
    currentPage = page;
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.page === page);
    });
    const titles = {
      dashboard: 'Personal Dashboard',
      discover: 'Find Study Partners',
      requests: 'Study Requests & Partners',
      chat: 'Student Messages',
      groups: 'Study Groups',
      schedule: 'Study Session Scheduler',
      progress: 'Study Progress & Pomodoro',
      profile: 'My Student Profile',
      settings: 'Account Settings'
    };
    document.getElementById('page-title').textContent = titles[page] || 'StudySync';
    document.getElementById('sidebar').classList.remove('open');
    renderPage();
  }

  function renderPage() {
    updateSidebarUser();
    const area = document.getElementById('content-area');
    switch (currentPage) {
      case 'dashboard': renderDashboard(area); break;
      case 'discover': renderDiscover(area); break;
      case 'requests': renderRequests(area); break;
      case 'chat': renderChat(area); break;
      case 'groups': renderGroups(area); break;
      case 'schedule': renderSchedule(area); break;
      case 'progress': renderProgress(area); break;
      case 'profile': renderProfile(area); break;
      case 'settings': renderSettings(area); break;
    }
  }

  // --- 1. PERSONAL DASHBOARD ---
  function renderDashboard(area) {
    const me = getCurrentUser();
    const partnerIds = getConnectedPartnerIds(me.id);
    const pendingIn = state.requests.filter(r => r.toId === me.id && r.status === 'pending');
    const upcomingSessions = state.sessions.filter(s => !s.completed);
    const myLogs = state.progressLogs.filter(l => l.userId === me.id);
    const totalHours = myLogs.reduce((sum, l) => sum + Number(l.hours || 0), 0);

    const topMatches = state.users
      .filter(u => u.id !== me.id && u.settings?.profileVisible !== false)
      .map(u => ({ user: u, match: window.calculateMatchScore(me, u) }))
      .sort((a, b) => b.match.score - a.match.score)
      .slice(0, 3);

    area.innerHTML = `
      <div class="card" style="margin-bottom:20px;background:linear-gradient(135deg, var(--primary-soft), var(--surface));">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;">
          <div>
            <h2 style="font-size:1.45rem;">Welcome back, ${escapeHtml(me.name.split(' ')[0])}! 👋</h2>
            <p class="muted">You have <strong>${upcomingSessions.length} upcoming study session${upcomingSessions.length === 1 ? '' : 's'}</strong> and <strong>${pendingIn.length} pending partner request${pendingIn.length === 1 ? '' : 's'}</strong>.</p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button class="btn btn-primary" id="dash-find-btn">🔍 Find Partners</button>
            <button class="btn btn-secondary" id="dash-sched-btn">📅 Schedule Session</button>
          </div>
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:22px;">
        <div class="stat-card">
          <div class="stat-label">Study Hours Logged</div>
          <div class="stat-value">${totalHours.toFixed(1)}h</div>
          <div class="stat-sub">Goal: ${me.goalHoursPerWeek || 15}h / week</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Study Partners</div>
          <div class="stat-value">${partnerIds.length}</div>
          <div class="stat-sub">${pendingIn.length} incoming request${pendingIn.length === 1 ? '' : 's'}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Upcoming Sessions</div>
          <div class="stat-value">${upcomingSessions.length}</div>
          <div class="stat-sub">Stay consistent!</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">My Study Groups</div>
          <div class="stat-value">${state.groups.filter(g => g.members.includes(me.id)).length}</div>
          <div class="stat-sub">Active collaborations</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3>✨ Top Smart Matches</h3>
            <button class="btn btn-ghost btn-sm" id="dash-see-all-matches">See all →</button>
          </div>
          <div style="display:grid;gap:12px;">
            ${topMatches.map(({ user, match }) => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px;border:1px solid var(--border);border-radius:10px;">
                <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                  <div class="avatar avatar-sm" style="background:${user.avatarColor}">${getInitials(user.name)}</div>
                  <div style="min-width:0;">
                    <div style="font-weight:600;">${escapeHtml(user.name)}</div>
                    <div class="muted" style="font-size:0.8rem;">${escapeHtml(user.department)} • ${escapeHtml(user.year)}</div>
                    <div class="muted" style="font-size:0.78rem;">${escapeHtml(match.reasons.join(' • ') || 'Compatible schedule')}</div>
                  </div>
                </div>
                <span class="match-badge">${match.score}% Match</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>📅 Upcoming Study Sessions</h3>
            <button class="btn btn-ghost btn-sm" id="dash-see-sessions">Manage →</button>
          </div>
          ${upcomingSessions.length === 0 ? `<p class="muted">No upcoming sessions scheduled yet.</p>` : `
            <div style="display:grid;gap:12px;">
              ${upcomingSessions.slice(0, 3).map(s => `
                <div style="padding:12px;border:1px solid var(--border);border-radius:10px;">
                  <div style="display:flex;justify-content:space-between;gap:8px;">
                    <strong>${escapeHtml(s.title)}</strong>
                    <span class="tag tag-primary">${escapeHtml(s.date)} • ${escapeHtml(s.time)}</span>
                  </div>
                  <div class="muted" style="font-size:0.82rem;margin-top:4px;">With ${escapeHtml(s.withLabel)} • 📍 ${escapeHtml(s.location)}</div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;

    document.getElementById('dash-find-btn').onclick = () => navigate('discover');
    document.getElementById('dash-sched-btn').onclick = () => openSessionModal();
    document.getElementById('dash-see-all-matches').onclick = () => navigate('discover');
    document.getElementById('dash-see-sessions').onclick = () => navigate('schedule');
  }

  // --- 2. DISCOVER / SMART MATCHING & FILTERS ---
  function renderDiscover(area) {
    const me = getCurrentUser();
    const candidates = state.users
      .filter(u => u.id !== me.id && u.settings?.profileVisible !== false)
      .map(u => ({ user: u, match: window.calculateMatchScore(me, u) }))
      .filter(({ user, match }) => {
        const q = discoverFilters.query.toLowerCase();
        const textMatch = !q ||
          user.name.toLowerCase().includes(q) ||
          user.department.toLowerCase().includes(q) ||
          user.courses.some(c => c.toLowerCase().includes(q)) ||
          user.subjects.some(s => s.toLowerCase().includes(q)) ||
          user.bio.toLowerCase().includes(q);
        const deptOk = discoverFilters.department === 'All' || user.department === discoverFilters.department;
        const styleOk = discoverFilters.style === 'All' || user.studyStyle === discoverFilters.style;
        const locOk = discoverFilters.location === 'All' || user.location === discoverFilters.location;
        const scoreOk = match.score >= Number(discoverFilters.minMatch || 0);
        return textMatch && deptOk && styleOk && locOk && scoreOk;
      })
      .sort((a, b) => b.match.score - a.match.score);

    area.innerHTML = `
      <div class="filter-bar">
        <input type="search" id="f-query" placeholder="Search by name, course (e.g. CS 201), or subject..." value="${escapeHtml(discoverFilters.query)}" />
        <select id="f-dept">
          <option value="All">All Departments</option>
          ${window.STUDY_CATALOG.departments.map(d => `<option value="${escapeHtml(d)}" ${discoverFilters.department === d ? 'selected' : ''}>${escapeHtml(d)}</option>`).join('')}
        </select>
        <select id="f-style">
          <option value="All">All Study Styles</option>
          ${window.STUDY_CATALOG.studyStyles.map(s => `<option value="${escapeHtml(s)}" ${discoverFilters.style === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
        </select>
        <select id="f-loc">
          <option value="All">All Locations</option>
          ${window.STUDY_CATALOG.locations.map(l => `<option value="${escapeHtml(l)}" ${discoverFilters.location === l ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('')}
        </select>
        <select id="f-match">
          <option value="0" ${discoverFilters.minMatch == 0 ? 'selected' : ''}>Any Match %</option>
          <option value="50" ${discoverFilters.minMatch == 50 ? 'selected' : ''}>50%+ Match</option>
          <option value="70" ${discoverFilters.minMatch == 70 ? 'selected' : ''}>70%+ Match</option>
        </select>
      </div>

      ${candidates.length === 0 ? `
        <div class="card" style="text-align:center;padding:40px;">
          <h3>No matching students found</h3>
          <p class="muted" style="margin-top:6px;">Try clearing some filters or adding more courses/interests to your profile.</p>
        </div>
      ` : `
        <div class="grid-2">
          ${candidates.map(({ user, match }) => {
            const rel = getRequestStatusBetween(me.id, user.id);
            let actionBtn = `<button class="btn btn-primary btn-sm send-req-btn" data-id="${user.id}">🤝 Send Request</button>`;
            if (rel === 'connected') actionBtn = `<button class="btn btn-success btn-sm msg-partner-btn" data-id="${user.id}">💬 Message Partner</button>`;
            if (rel === 'sent') actionBtn = `<button class="btn btn-secondary btn-sm" disabled>⏳ Request Sent</button>`;
            if (rel === 'received') actionBtn = `<button class="btn btn-primary btn-sm go-req-btn">📩 Respond to Request</button>`;

            return `
              <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                    <div style="display:flex;gap:12px;align-items:center;">
                      <div class="avatar" style="background:${user.avatarColor}">${getInitials(user.name)}</div>
                      <div>
                        <h3 style="font-size:1.05rem;">${escapeHtml(user.name)}</h3>
                        <div class="muted" style="font-size:0.83rem;">${escapeHtml(user.department)} • ${escapeHtml(user.year)}</div>
                      </div>
                    </div>
                    <span class="match-badge">${match.score}% Match</span>
                  </div>

                  <p style="margin-top:10px;font-size:0.9rem;">${escapeHtml(user.bio)}</p>

                  <div class="tag-list">
                    ${user.courses.map(c => `<span class="tag ${match.sharedCourses.includes(c) ? 'tag-primary' : ''}">${escapeHtml(c.split(' - ')[0])}</span>`).join('')}
                    <span class="tag">${escapeHtml(user.studyStyle)}</span>
                    <span class="tag">📍 ${escapeHtml(user.location)}</span>
                  </div>

                  <div class="muted" style="font-size:0.8rem;margin-top:10px;">
                    <strong>Why you match:</strong> ${escapeHtml(match.reasons.join(' • ') || 'Open to new study partners')}
                  </div>
                </div>

                <div style="display:flex;gap:8px;justify-content:flex-end;border-top:1px solid var(--border);padding-top:12px;">
                  <button class="btn btn-secondary btn-sm view-profile-btn" data-id="${user.id}">View Profile</button>
                  ${actionBtn}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;

    document.getElementById('f-query').addEventListener('input', e => {
      discoverFilters.query = e.target.value;
      renderDiscover(area);
      const inp = document.getElementById('f-query');
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    });
    document.getElementById('f-dept').onchange = e => { discoverFilters.department = e.target.value; renderDiscover(area); };
    document.getElementById('f-style').onchange = e => { discoverFilters.style = e.target.value; renderDiscover(area); };
    document.getElementById('f-loc').onchange = e => { discoverFilters.location = e.target.value; renderDiscover(area); };
    document.getElementById('f-match').onchange = e => { discoverFilters.minMatch = e.target.value; renderDiscover(area); };

    area.querySelectorAll('.view-profile-btn').forEach(btn => {
      btn.onclick = () => openStudentProfileModal(btn.dataset.id);
    });
    area.querySelectorAll('.send-req-btn').forEach(btn => {
      btn.onclick = () => openSendRequestModal(btn.dataset.id);
    });
    area.querySelectorAll('.msg-partner-btn').forEach(btn => {
      btn.onclick = () => { activeChatPartnerId = btn.dataset.id; navigate('chat'); };
    });
    area.querySelectorAll('.go-req-btn').forEach(btn => {
      btn.onclick = () => { requestsTab = 'incoming'; navigate('requests'); };
    });
  }

  function openStudentProfileModal(userId) {
    const me = getCurrentUser();
    const u = getUserById(userId);
    const match = window.calculateMatchScore(me, u);
    openModal(`${u.name} — Student Profile`, `
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px;">
        <div class="avatar avatar-lg" style="background:${u.avatarColor}">${getInitials(u.name)}</div>
        <div>
          <h3>${escapeHtml(u.name)}</h3>
          <div class="muted">${escapeHtml(u.department)} • ${escapeHtml(u.year)}</div>
          <span class="match-badge" style="display:inline-block;margin-top:6px;">${match.score}% Compatibility</span>
        </div>
      </div>
      <p style="margin-bottom:14px;">${escapeHtml(u.bio)}</p>
      <div style="margin-bottom:12px;">
        <strong>Courses</strong>
        <div class="tag-list">${u.courses.map(c => `<span class="tag tag-primary">${escapeHtml(c)}</span>`).join('')}</div>
      </div>
      <div style="margin-bottom:12px;">
        <strong>Subjects & Interests</strong>
        <div class="tag-list">${[...u.subjects, ...u.interests].map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>
      </div>
      <div style="margin-bottom:12px;">
        <strong>Study Preferences</strong>
        <p class="muted">${escapeHtml(u.studyStyle)} • 📍 ${escapeHtml(u.location)}</p>
      </div>
      <div>
        <strong>Weekly Availability (${u.availability.length} slots)</strong>
        <div class="tag-list">${u.availability.map(a => `<span class="tag ${match.sharedSlots.includes(a) ? 'tag-success' : ''}">${escapeHtml(a)}</span>`).join('')}</div>
      </div>
    `);
  }

  function openSendRequestModal(targetId) {
    const target = getUserById(targetId);
    openModal(`Send Study Request to ${target.name}`, `
      <form id="send-req-form">
        <div class="form-group">
          <label>Introductory Note</label>
          <textarea id="req-msg" rows="3" required>Hi ${escapeHtml(target.name.split(' ')[0])}! We share similar courses and study schedules—want to be study partners?</textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-full">Send Study Request</button>
      </form>
    `);
    document.getElementById('send-req-form').onsubmit = e => {
      e.preventDefault();
      state.requests.push({
        id: 'req_' + Date.now(),
        fromId: state.currentUserId,
        toId: targetId,
        message: document.getElementById('req-msg').value.trim(),
        status: 'pending',
        createdAt: new Date().toISOString().slice(0, 10)
      });
      saveState();
      closeModal();
      showToast(`Study request sent to ${target.name}!`);
      renderPage();
    };
  }

  // --- 3. STUDY REQUESTS & CONNECTED PARTNERS ---
  function renderRequests(area) {
    const me = getCurrentUser();
    const incoming = state.requests.filter(r => r.toId === me.id && r.status === 'pending');
    const outgoing = state.requests.filter(r => r.fromId === me.id && r.status === 'pending');
    const partners = getConnectedPartnerIds(me.id).map(getUserById).filter(Boolean);

    area.innerHTML = `
      <div class="pill-tabs">
        <button class="pill-tab ${requestsTab === 'incoming' ? 'active' : ''}" data-rtab="incoming">Incoming (${incoming.length})</button>
        <button class="pill-tab ${requestsTab === 'outgoing' ? 'active' : ''}" data-rtab="outgoing">Sent (${outgoing.length})</button>
        <button class="pill-tab ${requestsTab === 'partners' ? 'active' : ''}" data-rtab="partners">My Study Partners (${partners.length})</button>
      </div>
      <div id="req-tab-body"></div>
    `;

    area.querySelectorAll('.pill-tab').forEach(tab => {
      tab.onclick = () => { requestsTab = tab.dataset.rtab; renderRequests(area); };
    });

    const body = document.getElementById('req-tab-body');

    if (requestsTab === 'incoming') {
      if (incoming.length === 0) {
        body.innerHTML = `<div class="card"><p class="muted">No pending incoming study requests.</p></div>`;
        return;
      }
      body.innerHTML = `<div style="display:grid;gap:14px;">${incoming.map(r => {
        const sender = getUserById(r.fromId);
        const match = window.calculateMatchScore(me, sender);
        return `
          <div class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;">
            <div style="display:flex;gap:12px;align-items:flex-start;max-width:650px;">
              <div class="avatar" style="background:${sender.avatarColor}">${getInitials(sender.name)}</div>
              <div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong>${escapeHtml(sender.name)}</strong>
                  <span class="muted">${escapeHtml(sender.department)} • ${escapeHtml(sender.year)}</span>
                  <span class="match-badge">${match.score}% Match</span>
                </div>
                <p style="margin-top:6px;font-size:0.92rem;">"${escapeHtml(r.message)}"</p>
              </div>
            </div>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-success btn-sm accept-req-btn" data-id="${r.id}">✓ Accept</button>
              <button class="btn btn-danger btn-sm reject-req-btn" data-id="${r.id}">✕ Reject</button>
            </div>
          </div>
        `;
      }).join('')}</div>`;

      body.querySelectorAll('.accept-req-btn').forEach(btn => {
        btn.onclick = () => {
          const req = state.requests.find(x => x.id === btn.dataset.id);
          req.status = 'accepted';
          state.partnerships.push({
            id: 'p_' + Date.now(),
            users: [req.fromId, req.toId],
            status: 'accepted',
            createdAt: new Date().toISOString().slice(0, 10)
          });
          saveState();
          showToast('Request accepted! You can now chat together.');
          renderRequests(area);
          updateSidebarUser();
        };
      });

      body.querySelectorAll('.reject-req-btn').forEach(btn => {
        btn.onclick = () => {
          const req = state.requests.find(x => x.id === btn.dataset.id);
          req.status = 'rejected';
          saveState();
          showToast('Request declined.');
          renderRequests(area);
          updateSidebarUser();
        };
      });
    } else if (requestsTab === 'outgoing') {
      if (outgoing.length === 0) {
        body.innerHTML = `<div class="card"><p class="muted">No pending sent requests. Visit Find Partners to connect!</p></div>`;
        return;
      }
      body.innerHTML = `<div style="display:grid;gap:14px;">${outgoing.map(r => {
        const rec = getUserById(r.toId);
        return `
          <div class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;">
            <div style="display:flex;gap:12px;align-items:center;">
              <div class="avatar" style="background:${rec.avatarColor}">${getInitials(rec.name)}</div>
              <div>
                <strong>${escapeHtml(rec.name)}</strong>
                <div class="muted" style="font-size:0.85rem;">${escapeHtml(rec.department)} • Sent ${escapeHtml(r.createdAt)}</div>
              </div>
            </div>
            <button class="btn btn-secondary btn-sm cancel-req-btn" data-id="${r.id}">Cancel Request</button>
          </div>
        `;
      }).join('')}</div>`;
      body.querySelectorAll('.cancel-req-btn').forEach(btn => {
        btn.onclick = () => {
          state.requests = state.requests.filter(x => x.id !== btn.dataset.id);
          saveState();
          showToast('Request cancelled.');
          renderRequests(area);
        };
      });
    } else {
      if (partners.length === 0) {
        body.innerHTML = `<div class="card"><p class="muted">You haven't connected with any study partners yet.</p></div>`;
        return;
      }
      body.innerHTML = `<div class="grid-2">${partners.map(p => `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div style="display:flex;gap:12px;align-items:center;">
            <div class="avatar" style="background:${p.avatarColor}">${getInitials(p.name)}</div>
            <div>
              <strong>${escapeHtml(p.name)}</strong>
              <div class="muted" style="font-size:0.83rem;">${escapeHtml(p.department)} • ${escapeHtml(p.studyStyle)}</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-primary btn-sm chat-p-btn" data-id="${p.id}">💬 Chat</button>
            <button class="btn btn-secondary btn-sm sched-p-btn" data-name="${escapeHtml(p.name)}">📅 Schedule</button>
          </div>
        </div>
      `).join('')}</div>`;
      body.querySelectorAll('.chat-p-btn').forEach(b => {
        b.onclick = () => { activeChatPartnerId = b.dataset.id; navigate('chat'); };
      });
      body.querySelectorAll('.sched-p-btn').forEach(b => {
        b.onclick = () => openSessionModal(b.dataset.name);
      });
    }
  }

  // --- 4. STUDENT-TO-STUDENT CHAT ---
  function renderChat(area) {
    const me = getCurrentUser();
    const partners = getConnectedPartnerIds(me.id).map(getUserById).filter(Boolean);

    if (partners.length === 0) {
      area.innerHTML = `
        <div class="card" style="text-align:center;padding:42px;">
          <h3>No active conversations yet</h3>
          <p class="muted" style="margin:8px 0 16px;">Accept a study request or connect with a partner in Find Partners to start chatting.</p>
          <button class="btn btn-primary" id="chat-go-discover">Find Study Partners</button>
        </div>
      `;
      document.getElementById('chat-go-discover').onclick = () => navigate('discover');
      return;
    }

    if (!activeChatPartnerId || !partners.some(p => p.id === activeChatPartnerId)) {
      activeChatPartnerId = partners[0].id;
    }
    const activePartner = getUserById(activeChatPartnerId);
    const thread = state.messages.filter(
      m => (m.fromId === me.id && m.toId === activePartner.id) || (m.fromId === activePartner.id && m.toId === me.id)
    );

    area.innerHTML = `
      <div class="chat-layout">
        <div class="chat-list">
          ${partners.map(p => `
            <div class="chat-thread-item ${p.id === activePartner.id ? 'active' : ''}" data-id="${p.id}">
              <div class="avatar avatar-sm" style="background:${p.avatarColor}">${getInitials(p.name)}</div>
              <div>
                <div style="font-weight:600;font-size:0.9rem;">${escapeHtml(p.name)}</div>
                <div class="muted" style="font-size:0.78rem;">${escapeHtml(p.department)}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="chat-window">
          <div class="chat-header">
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="avatar avatar-sm" style="background:${activePartner.avatarColor}">${getInitials(activePartner.name)}</div>
              <div>
                <strong>${escapeHtml(activePartner.name)}</strong>
                <div class="muted" style="font-size:0.78rem;">${escapeHtml(activePartner.studyStyle)} • ${escapeHtml(activePartner.location)}</div>
              </div>
            </div>
            <button class="btn btn-secondary btn-sm" id="chat-invite-session">📅 Invite to Study Session</button>
          </div>

          <div class="chat-messages" id="chat-messages-box">
            ${thread.length === 0 ? `<p class="muted" style="text-align:center;margin-top:24px;">Say hello to ${escapeHtml(activePartner.name)} and plan your first study session!</p>` :
              thread.map(m => `
                <div class="msg-bubble ${m.fromId === me.id ? 'msg-me' : 'msg-them'}">
                  <div>${escapeHtml(m.text)}</div>
                  <span class="msg-time">${escapeHtml(m.timestamp)}</span>
                </div>
              `).join('')}
          </div>

          <form class="chat-input-bar" id="chat-send-form">
            <input type="text" id="chat-input" placeholder="Message ${escapeHtml(activePartner.name)}..." required autocomplete="off" />
            <button type="submit" class="btn btn-primary">Send</button>
          </form>
        </div>
      </div>
    `;

    const msgBox = document.getElementById('chat-messages-box');
    msgBox.scrollTop = msgBox.scrollHeight;

    area.querySelectorAll('.chat-thread-item').forEach(el => {
      el.onclick = () => { activeChatPartnerId = el.dataset.id; renderChat(area); };
    });

    document.getElementById('chat-invite-session').onclick = () => openSessionModal(activePartner.name);

    document.getElementById('chat-send-form').onsubmit = e => {
      e.preventDefault();
      const input = document.getElementById('chat-input');
      const text = input.value.trim();
      if (!text) return;

      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      state.messages.push({
        id: 'm_' + Date.now(),
        fromId: me.id,
        toId: activePartner.id,
        text,
        timestamp: now
      });
      saveState();
      renderChat(area);

      // Simulated helpful reply for interactive prototype testing
      const partnerSnap = activePartner;
      setTimeout(() => {
        if (currentPage !== 'chat') return;
        const replies = [
          `Sounds great! Want to lock in a ${partnerSnap.studyStyle} block at ${partnerSnap.location}?`,
          `I'm reviewing our shared notes right now—let's sync up soon!`,
          `Works for me! Feel free to send a study session invite using the button above.`
        ];
        state.messages.push({
          id: 'm_' + (Date.now() + 1),
          fromId: partnerSnap.id,
          toId: me.id,
          text: replies[Math.floor(Math.random() * replies.length)],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        saveState();
        renderChat(document.getElementById('content-area'));
      }, 900);
    };
  }

  // --- 5. STUDY GROUPS ---
  function renderGroups(area) {
    const me = getCurrentUser();
    area.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;flex-wrap:wrap;gap:12px;">
        <p class="muted">Join course-based study groups or create your own.</p>
        <button class="btn btn-primary" id="create-group-btn">+ Create Study Group</button>
      </div>

      <div class="grid-3">
        ${state.groups.map(g => {
          const isMember = g.members.includes(me.id);
          const isFull = g.members.length >= g.maxMembers;
          return `
            <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <h3 style="font-size:1.05rem;">${escapeHtml(g.name)}</h3>
                  <span class="tag">${g.members.length}/${g.maxMembers}</span>
                </div>
                <div class="tag-list" style="margin-top:6px;">
                  <span class="tag tag-primary">${escapeHtml(g.course.split(' - ')[0])}</span>
                  ${g.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
                </div>
                <p style="margin-top:10px;font-size:0.88rem;">${escapeHtml(g.description)}</p>
                <div class="muted" style="font-size:0.8rem;margin-top:10px;">🗓️ ${escapeHtml(g.cadence)}</div>
              </div>
              <div style="display:flex;gap:8px;border-top:1px solid var(--border);padding-top:12px;">
                <button class="btn btn-secondary btn-sm open-group-btn" data-id="${g.id}" style="flex:1;">💬 Group Chat</button>
                ${isMember
                  ? `<button class="btn btn-ghost btn-sm leave-group-btn" data-id="${g.id}">Leave</button>`
                  : `<button class="btn btn-primary btn-sm join-group-btn" data-id="${g.id}" ${isFull ? 'disabled' : ''}>${isFull ? 'Full' : 'Join'}</button>`
                }
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    document.getElementById('create-group-btn').onclick = openCreateGroupModal;
    area.querySelectorAll('.join-group-btn').forEach(b => {
      b.onclick = () => {
        const g = state.groups.find(x => x.id === b.dataset.id);
        if (!g.members.includes(me.id)) g.members.push(me.id);
        saveState();
        showToast(`Joined ${g.name}!`);
        renderGroups(area);
      };
    });
    area.querySelectorAll('.leave-group-btn').forEach(b => {
      b.onclick = () => {
        const g = state.groups.find(x => x.id === b.dataset.id);
        g.members = g.members.filter(id => id !== me.id);
        saveState();
        showToast(`Left ${g.name}.`);
        renderGroups(area);
      };
    });
    area.querySelectorAll('.open-group-btn').forEach(b => {
      b.onclick = () => openGroupModal(b.dataset.id);
    });
  }

  function openCreateGroupModal() {
    const allCourses = Object.values(window.STUDY_CATALOG.coursesByDept).flat();
    openModal('Create a Study Group', `
      <form id="create-group-form">
        <div class="form-group">
          <label>Group Name</label>
          <input type="text" id="cg-name" placeholder="e.g., Operating Systems Lab Squad" required />
        </div>
        <div class="form-group">
          <label>Course</label>
          <select id="cg-course">${allCourses.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}</select>
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea id="cg-desc" rows="2" placeholder="What will your group focus on?" required></textarea>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Meeting Cadence</label>
            <input type="text" id="cg-cadence" placeholder="Thursdays 6 PM • Library" required />
          </div>
          <div class="form-group">
            <label>Max Members</label>
            <input type="number" id="cg-max" value="6" min="2" max="20" required />
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-full">Create Group</button>
      </form>
    `);

    document.getElementById('create-group-form').onsubmit = e => {
      e.preventDefault();
      const newGroup = {
        id: 'g_' + Date.now(),
        name: document.getElementById('cg-name').value.trim(),
        course: document.getElementById('cg-course').value,
        description: document.getElementById('cg-desc').value.trim(),
        cadence: document.getElementById('cg-cadence').value.trim(),
        maxMembers: Number(document.getElementById('cg-max').value),
        members: [state.currentUserId],
        tags: ['Study Group'],
        ownerId: state.currentUserId
      };
      state.groups.unshift(newGroup);
      state.groupMessages[newGroup.id] = [];
      saveState();
      closeModal();
      showToast(`Created "${newGroup.name}"!`);
      renderGroups(document.getElementById('content-area'));
    };
  }

  function openGroupModal(groupId) {
    const g = state.groups.find(x => x.id === groupId);
    const msgs = state.groupMessages[groupId] || [];
    const memberNames = g.members.map(id => getUserById(id)?.name || 'Student');

    openModal(g.name, `
      <div style="margin-bottom:12px;">
        <div class="muted" style="font-size:0.85rem;">${escapeHtml(g.course)} • ${escapeHtml(g.cadence)}</div>
        <div class="tag-list" style="margin-top:8px;">
          ${memberNames.map(n => `<span class="tag tag-primary">👤 ${escapeHtml(n)}</span>`).join('')}
        </div>
      </div>
      <div style="border:1px solid var(--border);border-radius:10px;padding:12px;max-height:240px;overflow-y:auto;display:grid;gap:8px;margin-bottom:12px;background:var(--surface-alt);">
        ${msgs.length === 0 ? `<p class="muted">No messages yet. Start the group discussion!</p>` :
          msgs.map(m => `
            <div style="background:var(--surface);padding:8px 10px;border-radius:8px;border:1px solid var(--border);">
              <div style="display:flex;justify-content:space-between;font-size:0.78rem;">
                <strong>${escapeHtml(getUserById(m.senderId)?.name || 'Student')}</strong>
                <span class="muted">${escapeHtml(m.timestamp)}</span>
              </div>
              <div style="font-size:0.9rem;margin-top:2px;">${escapeHtml(m.text)}</div>
            </div>
          `).join('')}
      </div>
      <form id="group-msg-form" style="display:flex;gap:8px;">
        <input type="text" id="group-msg-input" placeholder="Post to ${escapeHtml(g.name)}..." required style="flex:1;padding:9px 12px;border-radius:8px;border:1px solid var(--border);background:var(--surface);color:var(--text);" />
        <button type="submit" class="btn btn-primary btn-sm">Send</button>
      </form>
    `);

    document.getElementById('group-msg-form').onsubmit = e => {
      e.preventDefault();
      const text = document.getElementById('group-msg-input').value.trim();
      if (!text) return;
      if (!state.groupMessages[groupId]) state.groupMessages[groupId] = [];
      state.groupMessages[groupId].push({
        id: 'gm_' + Date.now(),
        senderId: state.currentUserId,
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      saveState();
      openGroupModal(groupId);
    };
  }

  // --- 6. STUDY SESSION SCHEDULER ---
  function renderSchedule(area) {
    const upcoming = state.sessions.filter(s => !s.completed);
    const completed = state.sessions.filter(s => s.completed);

    area.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;flex-wrap:wrap;gap:12px;">
        <p class="muted">Plan 1-on-1 or group study sessions. Completing a session automatically logs your study hours!</p>
        <button class="btn btn-primary" id="new-session-btn">+ Schedule Study Session</button>
      </div>

      <h3 style="margin-bottom:12px;">Upcoming Sessions (${upcoming.length})</h3>
      ${upcoming.length === 0 ? `<div class="card" style="margin-bottom:20px;"><p class="muted">No upcoming sessions. Schedule one to stay on track!</p></div>` : `
        <div class="grid-2" style="margin-bottom:24px;">
          ${upcoming.map(s => `
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                <div>
                  <h3>${escapeHtml(s.title)}</h3>
                  <div class="muted" style="font-size:0.84rem;">${escapeHtml(s.course)}</div>
                </div>
                <span class="tag tag-primary">${escapeHtml(s.date)} • ${escapeHtml(s.time)}</span>
              </div>
              <div style="margin:10px 0;font-size:0.88rem;">
                <div>🤝 With: <strong>${escapeHtml(s.withLabel)}</strong></div>
                <div>⏱️ Duration: ${s.durationHours}h • 📍 ${escapeHtml(s.location)}</div>
                ${s.notes ? `<div class="muted" style="margin-top:4px;">📝 ${escapeHtml(s.notes)}</div>` : ''}
              </div>
              <div style="display:flex;gap:8px;border-top:1px solid var(--border);padding-top:12px;">
                <button class="btn btn-success btn-sm complete-sess-btn" data-id="${s.id}">✓ Mark Completed (+${s.durationHours}h)</button>
                <button class="btn btn-ghost btn-sm delete-sess-btn" data-id="${s.id}">Delete</button>
              </div>
            </div>
          `).join('')}
        </div>
      `}

      <h3 style="margin-bottom:12px;">Completed Sessions (${completed.length})</h3>
      ${completed.length === 0 ? `<div class="card"><p class="muted">Completed sessions will appear here.</p></div>` : `
        <div class="grid-2">
          ${completed.map(s => `
            <div class="card" style="opacity:0.85;">
              <div style="display:flex;justify-content:space-between;">
                <strong>${escapeHtml(s.title)}</strong>
                <span class="tag tag-success">✓ Completed (${s.durationHours}h)</span>
              </div>
              <div class="muted" style="font-size:0.83rem;margin-top:4px;">${escapeHtml(s.date)} • With ${escapeHtml(s.withLabel)}</div>
            </div>
          `).join('')}
        </div>
      `}
    `;

    document.getElementById('new-session-btn').onclick = () => openSessionModal();
    area.querySelectorAll('.complete-sess-btn').forEach(b => {
      b.onclick = () => {
        const s = state.sessions.find(x => x.id === b.dataset.id);
        s.completed = true;
        state.progressLogs.unshift({
          id: 'l_' + Date.now(),
          userId: state.currentUserId,
          course: s.course,
          hours: Number(s.durationHours),
          note: `Session: ${s.title}`,
          date: s.date
        });
        saveState();
        showToast(`Session completed! +${s.durationHours}h logged to Study Progress.`);
        renderSchedule(area);
        updateSidebarUser();
      };
    });
    area.querySelectorAll('.delete-sess-btn').forEach(b => {
      b.onclick = () => {
        state.sessions = state.sessions.filter(x => x.id !== b.dataset.id);
        saveState();
        showToast('Session removed.');
        renderSchedule(area);
      };
    });
  }

  function openSessionModal(prefillWith = '') {
    const me = getCurrentUser();
    const allCourses = [...new Set([...me.courses, ...Object.values(window.STUDY_CATALOG.coursesByDept).flat()])];
    openModal('Schedule Study Session', `
      <form id="sched-form">
        <div class="form-group">
          <label>Session Title</label>
          <input type="text" id="sc-title" placeholder="e.g., Midterm Practice Exam" required />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Partner or Study Group</label>
            <input type="text" id="sc-with" value="${escapeHtml(prefillWith)}" placeholder="e.g., Maya Patel or Solo" required />
          </div>
          <div class="form-group">
            <label>Course</label>
            <select id="sc-course">${allCourses.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}</select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Date</label>
            <input type="date" id="sc-date" value="2026-12-12" required />
          </div>
          <div class="form-group">
            <label>Start Time</label>
            <input type="time" id="sc-time" value="18:00" required />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Duration (hours)</label>
            <input type="number" id="sc-dur" value="1.5" step="0.5" min="0.5" max="8" required />
          </div>
          <div class="form-group">
            <label>Location / Link</label>
            <input type="text" id="sc-loc" value="${escapeHtml(me.location)}" required />
          </div>
        </div>
        <div class="form-group">
          <label>Agenda / Notes</label>
          <textarea id="sc-notes" rows="2" placeholder="Topics to cover..."></textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-full">Schedule Session</button>
      </form>
    `);

    document.getElementById('sched-form').onsubmit = e => {
      e.preventDefault();
      state.sessions.unshift({
        id: 's_' + Date.now(),
        title: document.getElementById('sc-title').value.trim(),
        withLabel: document.getElementById('sc-with').value.trim(),
        course: document.getElementById('sc-course').value,
        date: document.getElementById('sc-date').value,
        time: document.getElementById('sc-time').value,
        durationHours: Number(document.getElementById('sc-dur').value),
        location: document.getElementById('sc-loc').value.trim(),
        notes: document.getElementById('sc-notes').value.trim(),
        completed: false,
        ownerId: state.currentUserId
      });
      saveState();
      closeModal();
      showToast('Study session scheduled!');
      if (currentPage === 'schedule' || currentPage === 'dashboard') renderPage();
    };
  }

  // --- 7. STUDY PROGRESS TRACKING & POMODORO ---
  function renderProgress(area) {
    const me = getCurrentUser();
    const myLogs = state.progressLogs.filter(l => l.userId === me.id);
    const totalHours = myLogs.reduce((sum, l) => sum + Number(l.hours || 0), 0);
    const goal = me.goalHoursPerWeek || 15;
    const goalPct = Math.min(100, Math.round((totalHours / goal) * 100));

    // Group hours by course
    const byCourse = {};
    (me.courses || []).forEach(c => (byCourse[c] = 0));
    myLogs.forEach(l => {
      byCourse[l.course] = (byCourse[l.course] || 0) + Number(l.hours || 0);
    });

    const partnerCount = getConnectedPartnerIds(me.id).length;
    const badges = [
      { icon: '🤝', title: 'First Study Partner', earned: partnerCount >= 1 },
      { icon: '🔥', title: '5-Day Study Streak', earned: myLogs.length >= 3 },
      { icon: '⏱️', title: '10+ Hours Focused', earned: totalHours >= 10 },
      { icon: '👥', title: 'Group Collaborator', earned: state.groups.some(g => g.members.includes(me.id)) }
    ];

    const mm = String(Math.floor(pomo.secondsLeft / 60)).padStart(2, '0');
    const ss = String(pomo.secondsLeft % 60).padStart(2, '0');

    area.innerHTML = `
      <div class="grid-2" style="margin-bottom:20px;">
        <!-- POMODORO TIMER -->
        <div class="card" style="text-align:center;">
          <h3>🍅 Pomodoro Focus Timer</h3>
          <p class="muted" style="font-size:0.84rem;">Stay focused and auto-log your study blocks</p>
          <div style="display:flex;justify-content:center;gap:8px;margin-top:12px;">
            <button class="pill-tab ${pomo.mode === 'focus' ? 'active' : ''}" id="pomo-mode-focus">25m Focus</button>
            <button class="pill-tab ${pomo.mode === 'break' ? 'active' : ''}" id="pomo-mode-break">5m Break</button>
          </div>
          <div class="pomo-display" id="pomo-timer-text">${mm}:${ss}</div>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
            <button class="btn btn-primary" id="pomo-toggle-btn">${pomo.running ? '⏸ Pause' : '▶ Start'}</button>
            <button class="btn btn-secondary" id="pomo-reset-btn">↺ Reset</button>
            <button class="btn btn-success" id="pomo-log-btn">✓ Complete & Log (+0.5h)</button>
          </div>
        </div>

        <!-- WEEKLY GOAL & LOG FORM -->
        <div class="card">
          <h3>🎯 Weekly Study Goal</h3>
          <div style="display:flex;justify-content:space-between;margin:10px 0 6px;font-size:0.9rem;">
            <span><strong>${totalHours.toFixed(1)}h</strong> completed</span>
            <span class="muted">${goalPct}% of ${goal}h goal</span>
          </div>
          <div class="progress-track" style="margin-bottom:18px;">
            <div class="progress-fill" style="width:${goalPct}%"></div>
          </div>

          <h4 style="margin-bottom:10px;">Log Study Hours Manually</h4>
          <form id="log-hours-form">
            <div class="form-row">
              <div class="form-group">
                <label>Course</label>
                <select id="log-course">
                  ${Object.keys(byCourse).map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c.split(' - ')[0])}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label>Hours</label>
                <input type="number" id="log-hours" value="1" step="0.5" min="0.5" max="12" required />
              </div>
            </div>
            <div class="form-group">
              <label>Topic Studied</label>
              <input type="text" id="log-note" placeholder="e.g., Practice problems Ch. 4" required />
            </div>
            <button type="submit" class="btn btn-primary btn-full">Log Study Session</button>
          </form>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3 style="margin-bottom:14px;">📚 Course Breakdown</h3>
          <div style="display:grid;gap:12px;">
            ${Object.entries(byCourse).map(([course, hrs]) => {
              const pct = Math.min(100, Math.round((hrs / 6) * 100));
              return `
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:0.86rem;margin-bottom:4px;">
                    <strong>${escapeHtml(course)}</strong>
                    <span>${hrs.toFixed(1)}h</span>
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <h3 style="margin-bottom:14px;">🏆 Study Badges & Recent Logs</h3>
          <div class="grid-2" style="gap:10px;margin-bottom:16px;">
            ${badges.map(b => `
              <div style="padding:10px;border-radius:8px;border:1px solid var(--border);opacity:${b.earned ? 1 : 0.45};background:${b.earned ? 'var(--success-soft)' : 'var(--surface-alt)'};">
                <span style="font-size:1.2rem;">${b.icon}</span>
                <div style="font-size:0.82rem;font-weight:600;margin-top:2px;">${b.title}</div>
              </div>
            `).join('')}
          </div>
          <div style="display:grid;gap:8px;max-height:160px;overflow-y:auto;">
            ${myLogs.slice(0, 5).map(l => `
              <div style="display:flex;justify-content:space-between;font-size:0.84rem;padding:6px 0;border-bottom:1px solid var(--border);">
                <span><strong>${escapeHtml(l.course.split(' - ')[0])}</strong> — ${escapeHtml(l.note)}</span>
                <span class="tag tag-primary">+${l.hours}h</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('pomo-mode-focus').onclick = () => {
      if (pomo.intervalId) clearInterval(pomo.intervalId);
      pomo = { mode: 'focus', secondsLeft: 25 * 60, running: false, intervalId: null };
      renderProgress(area);
    };
    document.getElementById('pomo-mode-break').onclick = () => {
      if (pomo.intervalId) clearInterval(pomo.intervalId);
      pomo = { mode: 'break', secondsLeft: 5 * 60, running: false, intervalId: null };
      renderProgress(area);
    };
    document.getElementById('pomo-reset-btn').onclick = () => {
      if (pomo.intervalId) clearInterval(pomo.intervalId);
      pomo.running = false;
      pomo.secondsLeft = pomo.mode === 'focus' ? 25 * 60 : 5 * 60;
      renderProgress(area);
    };
    document.getElementById('pomo-toggle-btn').onclick = () => {
      if (pomo.running) {
        clearInterval(pomo.intervalId);
        pomo.running = false;
        renderProgress(area);
      } else {
        pomo.running = true;
        pomo.intervalId = setInterval(() => {
          pomo.secondsLeft = Math.max(0, pomo.secondsLeft - 1);
          const el = document.getElementById('pomo-timer-text');
          if (el) {
            el.textContent = `${String(Math.floor(pomo.secondsLeft / 60)).padStart(2, '0')}:${String(pomo.secondsLeft % 60).padStart(2, '0')}`;
          }
          if (pomo.secondsLeft === 0) {
            clearInterval(pomo.intervalId);
            pomo.running = false;
            showToast('Pomodoro timer finished!');
          }
        }, 1000);
        renderProgress(area);
      }
    };
    document.getElementById('pomo-log-btn').onclick = () => {
      const firstCourse = me.courses[0] || 'General Study';
      state.progressLogs.unshift({
        id: 'l_' + Date.now(),
        userId: me.id,
        course: firstCourse,
        hours: 0.5,
        note: 'Completed Pomodoro Focus Block',
        date: new Date().toISOString().slice(0, 10)
      });
      saveState();
      showToast('+0.5h logged from Pomodoro!');
      renderProgress(area);
      updateSidebarUser();
    };

    document.getElementById('log-hours-form').onsubmit = e => {
      e.preventDefault();
      state.progressLogs.unshift({
        id: 'l_' + Date.now(),
        userId: me.id,
        course: document.getElementById('log-course').value,
        hours: Number(document.getElementById('log-hours').value),
        note: document.getElementById('log-note').value.trim(),
        date: new Date().toISOString().slice(0, 10)
      });
      saveState();
      showToast('Study hours logged!');
      renderProgress(area);
      updateSidebarUser();
    };
  }

  // --- 8. STUDENT PROFILE EDITOR ---
  function renderProfile(area) {
    const me = getCurrentUser();
    const allCourses = [...new Set([...me.courses, ...Object.values(window.STUDY_CATALOG.coursesByDept).flat()])];

    area.innerHTML = `
      <form id="profile-form" class="card" style="max-width:860px;">
        <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px;">
          <div class="avatar avatar-lg" style="background:${me.avatarColor}">${getInitials(me.name)}</div>
          <div>
            <h3>${escapeHtml(me.name)}</h3>
            <p class="muted">${escapeHtml(me.email)}</p>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Full Name</label>
            <input type="text" id="prof-name" value="${escapeHtml(me.name)}" required />
          </div>
          <div class="form-group">
            <label>Academic Year</label>
            <select id="prof-year">
              ${['Freshman', 'Sophomore', 'Junior', 'Senior', 'Graduate'].map(y => `<option value="${y}" ${me.year === y ? 'selected' : ''}>${y}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Department</label>
            <select id="prof-dept">
              ${window.STUDY_CATALOG.departments.map(d => `<option value="${escapeHtml(d)}" ${me.department === d ? 'selected' : ''}>${escapeHtml(d)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Weekly Study Goal (hours)</label>
            <input type="number" id="prof-goal" value="${me.goalHoursPerWeek || 15}" min="1" max="60" />
          </div>
        </div>

        <div class="form-group">
          <label>Bio & Study Goals</label>
          <textarea id="prof-bio" rows="2">${escapeHtml(me.bio)}</textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Study Style</label>
            <select id="prof-style">
              ${window.STUDY_CATALOG.studyStyles.map(s => `<option value="${escapeHtml(s)}" ${me.studyStyle === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Preferred Study Location</label>
            <select id="prof-loc">
              ${window.STUDY_CATALOG.locations.map(l => `<option value="${escapeHtml(l)}" ${me.location === l ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>Courses Enrolled (check all that apply)</label>
          <div style="max-height:150px;overflow-y:auto;border:1px solid var(--border);padding:10px;border-radius:8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:6px;">
            ${allCourses.map(c => `
              <label style="display:flex;align-items:center;gap:8px;font-weight:400;margin:0;cursor:pointer;">
                <input type="checkbox" name="prof-course" value="${escapeHtml(c)}" ${me.courses.includes(c) ? 'checked' : ''} style="width:auto;" />
                <span>${escapeHtml(c)}</span>
              </label>
            `).join('')}
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Subjects (comma-separated)</label>
            <input type="text" id="prof-subjects" value="${escapeHtml(me.subjects.join(', '))}" />
          </div>
          <div class="form-group">
            <label>Interests (comma-separated)</label>
            <input type="text" id="prof-interests" value="${escapeHtml(me.interests.join(', '))}" />
          </div>
        </div>

        <div class="form-group">
          <label>Weekly Study Availability (click slots to toggle)</label>
          <div class="schedule-grid" id="prof-sched-grid">
            <div></div>
            ${window.STUDY_CATALOG.days.map(d => `<div class="sched-header">${d}</div>`).join('')}
            ${window.STUDY_CATALOG.slots.map(slot => `
              <div style="font-weight:600;display:flex;align-items:center;">${slot}</div>
              ${window.STUDY_CATALOG.days.map(day => {
                const key = `${day}-${slot}`;
                const active = (me.availability || []).includes(key);
                return `<div class="sched-cell ${active ? 'selected' : ''}" data-slot="${key}">${active ? '✓' : '·'}</div>`;
              }).join('')}
            `).join('')}
          </div>
        </div>

        <button type="submit" class="btn btn-primary">Save Profile Changes</button>
      </form>
    `;

    area.querySelectorAll('.sched-cell').forEach(cell => {
      cell.onclick = () => {
        cell.classList.toggle('selected');
        cell.textContent = cell.classList.contains('selected') ? '✓' : '·';
      };
    });

    document.getElementById('profile-form').onsubmit = e => {
      e.preventDefault();
      me.name = document.getElementById('prof-name').value.trim();
      me.year = document.getElementById('prof-year').value;
      me.department = document.getElementById('prof-dept').value;
      me.goalHoursPerWeek = Number(document.getElementById('prof-goal').value);
      me.bio = document.getElementById('prof-bio').value.trim();
      me.studyStyle = document.getElementById('prof-style').value;
      me.location = document.getElementById('prof-loc').value;
      me.courses = [...document.querySelectorAll('input[name="prof-course"]:checked')].map(el => el.value);
      me.subjects = document.getElementById('prof-subjects').value.split(',').map(s => s.trim()).filter(Boolean);
      me.interests = document.getElementById('prof-interests').value.split(',').map(s => s.trim()).filter(Boolean);
      me.availability = [...area.querySelectorAll('.sched-cell.selected')].map(el => el.dataset.slot);
      saveState();
      updateSidebarUser();
      showToast('Student profile updated!');
    };
  }

  // --- 9. USER SETTINGS & LOGOUT ---
  function renderSettings(area) {
    const me = getCurrentUser();
    area.innerHTML = `
      <div class="card" style="max-width:640px;">
        <h3 style="margin-bottom:16px;">Account & Preferences</h3>
        <form id="settings-form">
          <div class="form-group">
            <label>College Email</label>
            <input type="email" id="set-email" value="${escapeHtml(me.email)}" required />
          </div>
          <div class="form-group">
            <label>New Password (leave blank to keep current)</label>
            <input type="password" id="set-pw" placeholder="••••••••" minlength="6" />
          </div>

          <div style="display:grid;gap:12px;margin:18px 0;">
            <label style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
              <span>Email Notifications for Study Requests</span>
              <input type="checkbox" id="set-notifs" ${me.settings?.emailNotifs ? 'checked' : ''} style="width:auto;" />
            </label>
            <label style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
              <span>Show My Profile in Partner Search</span>
              <input type="checkbox" id="set-visible" ${me.settings?.profileVisible !== false ? 'checked' : ''} style="width:auto;" />
            </label>
            <label style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
              <span>Dark Mode Theme</span>
              <input type="checkbox" id="set-dark" ${me.settings?.darkMode ? 'checked' : ''} style="width:auto;" />
            </label>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="submit" class="btn btn-primary">Save Settings</button>
            <button type="button" class="btn btn-secondary" id="reset-demo-btn">Reset Demo Data</button>
            <button type="button" class="btn btn-danger" id="settings-logout-btn">🚪 Log Out</button>
          </div>
        </form>
      </div>
    `;

    document.getElementById('settings-form').onsubmit = e => {
      e.preventDefault();
      me.email = document.getElementById('set-email').value.trim();
      const newPw = document.getElementById('set-pw').value;
      if (newPw) me.password = newPw;
      me.settings = {
        emailNotifs: document.getElementById('set-notifs').checked,
        profileVisible: document.getElementById('set-visible').checked,
        darkMode: document.getElementById('set-dark').checked
      };
      document.body.classList.toggle('dark', me.settings.darkMode);
      saveState();
      showToast('Settings saved!');
    };

    document.getElementById('reset-demo-btn').onclick = () => {
      localStorage.removeItem(STORAGE_KEY);
      state = loadState();
      loginUser(window.SEED_DATA.demoUserId);
      showToast('Demo data restored.');
    };

    document.getElementById('settings-logout-btn').onclick = logoutUser;
  }

  // --- GLOBAL INIT ---
  function init() {
    initAuth();

    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.page));
    });

    document.getElementById('logout-btn').addEventListener('click', logoutUser);
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', e => {
      if (e.target.id === 'modal-backdrop') closeModal();
    });

    document.getElementById('theme-toggle-btn').addEventListener('click', () => {
      const me = getCurrentUser();
      const isDark = !document.body.classList.contains('dark');
      document.body.classList.toggle('dark', isDark);
      if (me) {
        me.settings = { ...(me.settings || {}), darkMode: isDark };
        saveState();
      }
    });

    document.getElementById('open-sidebar-btn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.add('open');
    });
    document.getElementById('close-sidebar-btn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.remove('open');
    });

    if (state.currentUserId && getCurrentUser()) {
      loginUser(state.currentUserId);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
