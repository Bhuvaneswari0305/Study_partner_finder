export const CATALOG = {
  departments: [
    'Computer Science',
    'Mathematics',
    'Biology',
    'Economics',
    'Psychology',
    'Mechanical Engineering',
  ],
  coursesByDept: {
    'Computer Science': [
      'CS 201 - Data Structures & Algorithms',
      'CS 310 - Operating Systems',
      'CS 340 - Machine Learning',
      'CS 360 - Database Systems',
    ],
    Mathematics: [
      'MATH 151 - Calculus II',
      'MATH 240 - Linear Algebra',
      'MATH 310 - Probability & Statistics',
    ],
    Biology: ['BIO 115 - Cell Biology', 'BIO 220 - Genetics'],
    Economics: ['ECON 102 - Macroeconomics', 'ECON 240 - Econometrics'],
    Psychology: ['PSYC 101 - General Psychology', 'PSYC 230 - Cognitive Neuroscience'],
    'Mechanical Engineering': ['ME 250 - Thermodynamics', 'ME 310 - Fluid Dynamics'],
  },
  styles: [
    'Pomodoro (25/5)',
    'Deep Focus',
    'Visual & Diagrams',
    'Discussion & Quiz',
    'Flashcards',
  ],
  locations: [
    'Main Library',
    'Campus Cafe',
    'Online (Zoom/Discord)',
    'Science Hall Lounge',
    'Flexible',
  ],
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  slots: ['Morning', 'Afternoon', 'Evening', 'Night'],
};

export const ALL_COURSES = Object.values(CATALOG.coursesByDept).flat();

export const SEED = {
  demoId: 'u_alex',
  users: [
    {
      id: 'u_alex',
      name: 'Alex Chen',
      email: 'alex.chen@university.edu',
      password: 'password123',
      year: 'Junior',
      department: 'Computer Science',
      color: '#4f46e5',
      bio: 'CS junior preparing for internships and finals. Love structured Pomodoro sessions and whiteboarding algorithms.',
      courses: [
        'CS 201 - Data Structures & Algorithms',
        'CS 340 - Machine Learning',
        'MATH 240 - Linear Algebra',
      ],
      subjects: ['Algorithms', 'AI & ML', 'Linear Algebra'],
      interests: ['Hackathons', 'Coffee', 'Chess'],
      studyStyle: 'Pomodoro (25/5)',
      location: 'Main Library',
      goalHours: 18,
      availability: [
        'Mon-Evening',
        'Tue-Afternoon',
        'Wed-Evening',
        'Thu-Afternoon',
        'Sat-Morning',
      ],
      visible: true,
      notifs: true,
    },
    {
      id: 'u_maya',
      name: 'Maya Patel',
      email: 'maya.p@university.edu',
      password: 'password123',
      year: 'Junior',
      department: 'Computer Science',
      color: '#0ea5e9',
      bio: 'Double-checking proofs and grinding LeetCode! Looking for consistent evening study partners.',
      courses: [
        'CS 201 - Data Structures & Algorithms',
        'CS 360 - Database Systems',
        'MATH 240 - Linear Algebra',
      ],
      subjects: ['Algorithms', 'Linear Algebra'],
      interests: ['Hackathons', 'Coffee', 'Badminton'],
      studyStyle: 'Pomodoro (25/5)',
      location: 'Main Library',
      goalHours: 16,
      availability: ['Mon-Evening', 'Wed-Evening', 'Thu-Afternoon', 'Sat-Morning'],
      visible: true,
      notifs: true,
    },
    {
      id: 'u_liam',
      name: "Liam O'Connor",
      email: 'liam.oc@university.edu',
      password: 'password123',
      year: 'Sophomore',
      department: 'Mathematics',
      color: '#10b981',
      bio: 'Math major who enjoys explaining concepts on a whiteboard. Happy to trade Linear Algebra help for Python tips.',
      courses: [
        'MATH 240 - Linear Algebra',
        'MATH 310 - Probability & Statistics',
        'CS 201 - Data Structures & Algorithms',
      ],
      subjects: ['Linear Algebra', 'Algorithms', 'Statistics'],
      interests: ['Chess', 'Running'],
      studyStyle: 'Visual & Diagrams',
      location: 'Science Hall Lounge',
      goalHours: 15,
      availability: ['Tue-Afternoon', 'Wed-Evening', 'Thu-Evening', 'Sun-Afternoon'],
      visible: true,
      notifs: true,
    },
    {
      id: 'u_sofia',
      name: 'Sofia Rodriguez',
      email: 'sofia.r@university.edu',
      password: 'password123',
      year: 'Senior',
      department: 'Computer Science',
      color: '#ec4899',
      bio: 'Senior working on ML capstone. Prefer quiet deep-focus sessions online or at the campus cafe.',
      courses: [
        'CS 340 - Machine Learning',
        'CS 310 - Operating Systems',
        'MATH 310 - Probability & Statistics',
      ],
      subjects: ['AI & ML', 'Statistics'],
      interests: ['Photography', 'Coffee'],
      studyStyle: 'Deep Focus',
      location: 'Online (Zoom/Discord)',
      goalHours: 20,
      availability: ['Mon-Evening', 'Tue-Evening', 'Sat-Afternoon'],
      visible: true,
      notifs: true,
    },
    {
      id: 'u_ethan',
      name: 'Ethan Brooks',
      email: 'ethan.b@university.edu',
      password: 'password123',
      year: 'Sophomore',
      department: 'Biology',
      color: '#f59e0b',
      bio: 'Pre-med Biology student. Flashcard enthusiast for Cell Bio & Genetics—let us quiz each other!',
      courses: [
        'BIO 115 - Cell Biology',
        'BIO 220 - Genetics',
        'PSYC 101 - General Psychology',
      ],
      subjects: ['Genetics', 'Exam Prep'],
      interests: ['Volunteering', 'Soccer'],
      studyStyle: 'Flashcards',
      location: 'Main Library',
      goalHours: 22,
      availability: ['Mon-Afternoon', 'Tue-Evening', 'Sat-Morning'],
      visible: true,
      notifs: true,
    },
  ],
  partnerships: [{ id: 'p1', users: ['u_alex', 'u_maya'] }],
  requests: [
    {
      id: 'r1',
      fromId: 'u_liam',
      toId: 'u_alex',
      message:
        "Hey Alex! Saw we both have CS 201 & Linear Algebra. Want to team up for this week's problem set?",
      status: 'pending',
      date: '2026-12-09',
    },
    {
      id: 'r2',
      fromId: 'u_alex',
      toId: 'u_sofia',
      message: 'Hi Sofia! Would love to compare notes on CS 340 Machine Learning.',
      status: 'pending',
      date: '2026-12-08',
    },
  ],
  messages: [
    {
      id: 'm1',
      fromId: 'u_maya',
      toId: 'u_alex',
      text: 'Hey Alex! Are we still on for reviewing Graph Algorithms tonight?',
      time: 'Yesterday, 6:15 PM',
    },
    {
      id: 'm2',
      fromId: 'u_alex',
      toId: 'u_maya',
      text: 'Yes! 7 PM on the 3rd floor of Main Library works great.',
      time: 'Yesterday, 6:22 PM',
    },
  ],
  groups: [
    {
      id: 'g1',
      name: 'CS 201 Algorithm Ninjas',
      course: 'CS 201 - Data Structures & Algorithms',
      desc: 'Weekly problem-solving & mock coding interviews.',
      max: 8,
      members: ['u_alex', 'u_maya', 'u_liam'],
      cadence: 'Wed 7 PM • Library Rm 304',
    },
    {
      id: 'g2',
      name: 'Linear Algebra & ML Foundations',
      course: 'MATH 240 - Linear Algebra',
      desc: 'Connecting eigenvalues & SVD to Machine Learning.',
      max: 6,
      members: ['u_liam', 'u_sofia'],
      cadence: 'Sun 2 PM • Zoom',
    },
    {
      id: 'g3',
      name: 'Pre-Med Bio & Genetics Crew',
      course: 'BIO 220 - Genetics',
      desc: 'Active recall flashcard drills before midterms.',
      max: 10,
      members: ['u_ethan'],
      cadence: 'Tue 6 PM • Science Hall',
    },
  ],
  groupMessages: {
    g1: [
      {
        senderId: 'u_maya',
        text: "Let's tackle Dijkstra & Topological Sort this Wednesday!",
        time: 'Yesterday, 4:10 PM',
      },
    ],
    g2: [
      {
        senderId: 'u_liam',
        text: 'Uploaded my SVD summary sheet for Sunday!',
        time: '2 days ago',
      },
    ],
    g3: [],
  },
  sessions: [
    {
      id: 's1',
      title: 'CS 201 Graph Traversal Review',
      withLabel: 'Maya Patel',
      course: 'CS 201 - Data Structures & Algorithms',
      date: '2026-12-11',
      time: '19:00',
      hours: 2,
      location: 'Main Library (3rd Fl)',
      notes: 'BFS, DFS, Dijkstra',
      completed: false,
    },
    {
      id: 's2',
      title: 'Algorithm Ninjas Weekly Sync',
      withLabel: 'CS 201 Algorithm Ninjas',
      course: 'CS 201 - Data Structures & Algorithms',
      date: '2026-12-13',
      time: '10:30',
      hours: 1.5,
      location: 'Library Rm 304',
      notes: 'DP workshop',
      completed: false,
    },
  ],
  logs: [
    {
      id: 'l1',
      userId: 'u_alex',
      course: 'CS 201 - Data Structures & Algorithms',
      hours: 3.5,
      note: 'Trees & Heaps',
      date: '2026-12-07',
    },
    {
      id: 'l2',
      userId: 'u_alex',
      course: 'CS 340 - Machine Learning',
      hours: 2.5,
      note: 'Backpropagation',
      date: '2026-12-08',
    },
    {
      id: 'l3',
      userId: 'u_alex',
      course: 'MATH 240 - Linear Algebra',
      hours: 2.0,
      note: 'Eigenvalues',
      date: '2026-12-09',
    },
  ],
};

export const PAGE_TITLES = {
  dashboard: 'Personal Dashboard',
  discover: 'Find Study Partners',
  requests: 'Study Requests & Partners',
  chat: 'Student Messages',
  groups: 'Study Groups',
  schedule: 'Study Session Scheduler',
  progress: 'Study Progress & Pomodoro',
  profile: 'My Student Profile',
  settings: 'Account Settings',
};

export function initials(name) {
  return (name || '?')
    .split(' ')
    .map((x) => x[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/**
 * Equal-weight (25% each) Smart Matching:
 * Courses, Schedule, Interests, Study Style & Location.
 */
export function calcMatch(u1, u2) {
  let score = 0;
  const reasons = [];

  const c1 = new Set(u1.courses || []);
  const sharedC = (u2.courses || []).filter((c) => c1.has(c));
  if (sharedC.length) {
    score += Math.min(25, sharedC.length * 12.5);
    reasons.push(`${sharedC.length} shared course${sharedC.length > 1 ? 's' : ''}`);
  } else if (u1.department === u2.department) {
    score += 8;
    reasons.push('Same dept');
  }

  const a1 = new Set(u1.availability || []);
  const sharedA = (u2.availability || []).filter((a) => a1.has(a));
  if (sharedA.length) {
    score += Math.min(25, sharedA.length * 6.25);
    reasons.push(`${sharedA.length} overlapping slot${sharedA.length > 1 ? 's' : ''}`);
  }

  const i1 = new Set([...(u1.interests || []), ...(u1.subjects || [])]);
  const sharedI = [...(u2.interests || []), ...(u2.subjects || [])].filter((i) =>
    i1.has(i)
  );
  if (sharedI.length) {
    score += Math.min(25, sharedI.length * 6.25);
    reasons.push(`${sharedI.length} shared interest${sharedI.length > 1 ? 's' : ''}`);
  }

  let st = 0;
  if (u1.studyStyle === u2.studyStyle) {
    st += 18;
    reasons.push(`Both ${u1.studyStyle}`);
  }
  if (u1.location === u2.location || u2.location === 'Flexible') {
    st += 7;
  }
  score += st;

  return {
    score: Math.min(99, Math.max(12, Math.round(score))),
    sharedC,
    sharedA,
    reasons: reasons.slice(0, 3),
  };
}

export function partnersOf(partnerships, uid) {
  return partnerships
    .filter((p) => p.users.includes(uid))
    .map((p) => (p.users[0] === uid ? p.users[1] : p.users[0]));
}

export function relStatus(state, uid, otherId) {
  if (partnersOf(state.partnerships, uid).includes(otherId)) return 'connected';
  if (
    state.requests.some(
      (r) => r.fromId === uid && r.toId === otherId && r.status === 'pending'
    )
  ) {
    return 'sent';
  }
  if (
    state.requests.some(
      (r) => r.fromId === otherId && r.toId === uid && r.status === 'pending'
    )
  ) {
    return 'received';
  }
  return 'none';
}
