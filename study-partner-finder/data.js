// StudySync Dataset, Constants & Smart Matching Engine

window.STUDY_CATALOG = {
  departments: [
    'Computer Science',
    'Mathematics',
    'Biology',
    'Economics',
    'Psychology',
    'Mechanical Engineering',
    'Physics',
    'English Literature'
  ],
  coursesByDept: {
    'Computer Science': [
      'CS 101 - Intro to Programming',
      'CS 201 - Data Structures & Algorithms',
      'CS 310 - Operating Systems',
      'CS 340 - Machine Learning',
      'CS 360 - Database Systems'
    ],
    'Mathematics': [
      'MATH 151 - Calculus II',
      'MATH 240 - Linear Algebra',
      'MATH 310 - Probability & Statistics',
      'MATH 350 - Discrete Mathematics'
    ],
    'Biology': [
      'BIO 115 - Cell Biology',
      'BIO 220 - Genetics',
      'BIO 305 - Biochemistry'
    ],
    'Economics': [
      'ECON 101 - Microeconomics',
      'ECON 102 - Macroeconomics',
      'ECON 240 - Econometrics'
    ],
    'Psychology': [
      'PSYC 101 - General Psychology',
      'PSYC 230 - Cognitive Neuroscience',
      'PSYC 280 - Research Methods'
    ],
    'Mechanical Engineering': [
      'ME 201 - Statics & Mechanics',
      'ME 250 - Thermodynamics',
      'ME 310 - Fluid Dynamics'
    ],
    'Physics': [
      'PHYS 180 - Electromagnetism',
      'PHYS 260 - Quantum Mechanics'
    ],
    'English Literature': [
      'ENG 205 - Modernist Fiction',
      'ENG 310 - Academic Writing & Rhetoric'
    ]
  },
  subjects: [
    'Algorithms', 'Web Development', 'AI & ML', 'Linear Algebra', 'Calculus',
    'Statistics', 'Genetics', 'Organic Chemistry', 'Macroeconomics', 'Neuroscience',
    'Thermodynamics', 'Quantum Physics', 'Essay Writing', 'Exam Prep', 'Coding Interviews'
  ],
  studyStyles: ['Pomodoro (25/5)', 'Deep Focus', 'Visual & Diagrams', 'Discussion & Quiz', 'Flashcards'],
  locations: ['Main Library', 'Campus Cafe', 'Online (Zoom/Discord)', 'Science Hall Lounge', 'Flexible'],
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  slots: ['Morning', 'Afternoon', 'Evening', 'Night']
};

window.SEED_DATA = {
  demoUserId: 'u_alex',
  users: [
    {
      id: 'u_alex',
      name: 'Alex Chen',
      email: 'alex.chen@university.edu',
      password: 'password123',
      year: 'Junior',
      department: 'Computer Science',
      avatarColor: '#4f46e5',
      bio: 'CS junior preparing for internships and finals. Love structured Pomodoro sessions and whiteboarding algorithms.',
      courses: ['CS 201 - Data Structures & Algorithms', 'CS 340 - Machine Learning', 'MATH 240 - Linear Algebra'],
      subjects: ['Algorithms', 'AI & ML', 'Linear Algebra', 'Coding Interviews'],
      interests: ['Hackathons', 'Coffee', 'Chess', 'Open Source'],
      studyStyle: 'Pomodoro (25/5)',
      location: 'Main Library',
      goalHoursPerWeek: 18,
      availability: ['Mon-Evening', 'Tue-Afternoon', 'Wed-Evening', 'Thu-Afternoon', 'Sat-Morning', 'Sun-Afternoon'],
      settings: { emailNotifs: true, profileVisible: true, darkMode: false }
    },
    {
      id: 'u_maya',
      name: 'Maya Patel',
      email: 'maya.p@university.edu',
      password: 'password123',
      year: 'Junior',
      department: 'Computer Science',
      avatarColor: '#0ea5e9',
      bio: 'Double-checking proofs and grinding LeetCode! Looking for consistent evening study partners for CS 201 & Linear Algebra.',
      courses: ['CS 201 - Data Structures & Algorithms', 'CS 360 - Database Systems', 'MATH 240 - Linear Algebra'],
      subjects: ['Algorithms', 'Linear Algebra', 'Coding Interviews', 'Statistics'],
      interests: ['Hackathons', 'Badminton', 'Coffee'],
      studyStyle: 'Pomodoro (25/5)',
      location: 'Main Library',
      goalHoursPerWeek: 16,
      availability: ['Mon-Evening', 'Wed-Evening', 'Thu-Afternoon', 'Fri-Afternoon', 'Sat-Morning'],
      settings: { emailNotifs: true, profileVisible: true, darkMode: false }
    },
    {
      id: 'u_liam',
      name: 'Liam O\'Connor',
      email: 'liam.oc@university.edu',
      password: 'password123',
      year: 'Sophomore',
      department: 'Mathematics',
      avatarColor: '#10b981',
      bio: 'Math major who enjoys explaining concepts on a whiteboard. Happy to trade Linear Algebra help for Python tips.',
      courses: ['MATH 240 - Linear Algebra', 'MATH 310 - Probability & Statistics', 'CS 201 - Data Structures & Algorithms'],
      subjects: ['Linear Algebra', 'Calculus', 'Statistics', 'Algorithms'],
      interests: ['Chess', 'Running', 'Board Games'],
      studyStyle: 'Visual & Diagrams',
      location: 'Science Hall Lounge',
      goalHoursPerWeek: 15,
      availability: ['Tue-Afternoon', 'Wed-Evening', 'Thu-Evening', 'Sun-Afternoon'],
      settings: { emailNotifs: true, profileVisible: true, darkMode: false }
    },
    {
      id: 'u_sofia',
      name: 'Sofia Rodriguez',
      email: 'sofia.r@university.edu',
      password: 'password123',
      year: 'Senior',
      department: 'Computer Science',
      avatarColor: '#ec4899',
      bio: 'Senior working on ML capstone. Prefer quiet deep-focus sessions online or at the campus cafe.',
      courses: ['CS 340 - Machine Learning', 'CS 310 - Operating Systems', 'MATH 310 - Probability & Statistics'],
      subjects: ['AI & ML', 'Statistics', 'Web Development'],
      interests: ['Photography', 'Coffee', 'Open Source'],
      studyStyle: 'Deep Focus',
      location: 'Online (Zoom/Discord)',
      goalHoursPerWeek: 20,
      availability: ['Mon-Evening', 'Tue-Evening', 'Thu-Morning', 'Sat-Afternoon'],
      settings: { emailNotifs: true, profileVisible: true, darkMode: false }
    },
    {
      id: 'u_ethan',
      name: 'Ethan Brooks',
      email: 'ethan.b@university.edu',
      password: 'password123',
      year: 'Sophomore',
      department: 'Biology',
      avatarColor: '#f59e0b',
      bio: 'Pre-med Biology student. Flashcard enthusiast for Cell Bio & Genetics—let\'s quiz each other before midterms!',
      courses: ['BIO 115 - Cell Biology', 'BIO 220 - Genetics', 'PSYC 101 - General Psychology'],
      subjects: ['Genetics', 'Organic Chemistry', 'Exam Prep'],
      interests: ['Volunteering', 'Soccer', 'Podcasts'],
      studyStyle: 'Flashcards',
      location: 'Main Library',
      goalHoursPerWeek: 22,
      availability: ['Mon-Afternoon', 'Tue-Evening', 'Wed-Afternoon', 'Sat-Morning', 'Sun-Evening'],
      settings: { emailNotifs: true, profileVisible: true, darkMode: false }
    },
    {
      id: 'u_chloe',
      name: 'Chloe Kim',
      email: 'chloe.k@university.edu',
      password: 'password123',
      year: 'Junior',
      department: 'Economics',
      avatarColor: '#8b5cf6',
      bio: 'Econ & Data minor. Always down for Econometrics problem sets and coffee-fueled exam prep.',
      courses: ['ECON 240 - Econometrics', 'ECON 102 - Macroeconomics', 'MATH 310 - Probability & Statistics'],
      subjects: ['Macroeconomics', 'Statistics', 'Exam Prep'],
      interests: ['Coffee', 'Debate', 'Reading'],
      studyStyle: 'Discussion & Quiz',
      location: 'Campus Cafe',
      goalHoursPerWeek: 14,
      availability: ['Tue-Afternoon', 'Thu-Afternoon', 'Fri-Morning', 'Sun-Afternoon'],
      settings: { emailNotifs: true, profileVisible: true, darkMode: false }
    },
    {
      id: 'u_noah',
      name: 'Noah Vance',
      email: 'noah.v@university.edu',
      password: 'password123',
      year: 'Graduate',
      department: 'Mechanical Engineering',
      avatarColor: '#14b8a6',
      bio: 'Grad TA in Mechanical Engineering. Studying Thermodynamics & Fluid Dynamics, open to cross-disciplinary focus blocks.',
      courses: ['ME 250 - Thermodynamics', 'ME 310 - Fluid Dynamics', 'MATH 240 - Linear Algebra'],
      subjects: ['Thermodynamics', 'Calculus', 'Linear Algebra'],
      interests: ['Robotics', 'Cycling', '3D Printing'],
      studyStyle: 'Deep Focus',
      location: 'Science Hall Lounge',
      goalHoursPerWeek: 24,
      availability: ['Mon-Morning', 'Wed-Morning', 'Fri-Afternoon', 'Sat-Afternoon'],
      settings: { emailNotifs: true, profileVisible: true, darkMode: false }
    }
  ],
  partnerships: [
    // Accepted partners for Alex
    { id: 'p_1', users: ['u_alex', 'u_maya'], status: 'accepted', createdAt: '2026-12-01' }
  ],
  requests: [
    // Pending incoming request to Alex from Liam
    {
      id: 'req_1',
      fromId: 'u_liam',
      toId: 'u_alex',
      message: 'Hey Alex! Saw we both have CS 201 and Linear Algebra. Want to team up for this week\'s problem set?',
      status: 'pending',
      createdAt: '2026-12-09'
    },
    // Pending outgoing request from Alex to Sofia
    {
      id: 'req_2',
      fromId: 'u_alex',
      toId: 'u_sofia',
      message: 'Hi Sofia! Would love to compare notes on CS 340 Machine Learning.',
      status: 'pending',
      createdAt: '2026-12-08'
    }
  ],
  messages: [
    {
      id: 'm_1',
      fromId: 'u_maya',
      toId: 'u_alex',
      text: 'Hey Alex! Are we still on for reviewing Graph Algorithms tonight?',
      timestamp: 'Yesterday, 6:15 PM'
    },
    {
      id: 'm_2',
      fromId: 'u_alex',
      toId: 'u_maya',
      text: 'Yes! 7 PM on the 3rd floor of Main Library works great for me.',
      timestamp: 'Yesterday, 6:22 PM'
    },
    {
      id: 'm_3',
      fromId: 'u_maya',
      toId: 'u_alex',
      text: 'Awesome, I\'ll bring the practice midterm problems too.',
      timestamp: 'Yesterday, 6:24 PM'
    }
  ],
  groups: [
    {
      id: 'g_1',
      name: 'CS 201 Algorithm Ninjas',
      course: 'CS 201 - Data Structures & Algorithms',
      description: 'Weekly problem-solving, mock coding interviews, and tree/graph algorithm walkthroughs.',
      maxMembers: 8,
      members: ['u_alex', 'u_maya', 'u_liam'],
      cadence: 'Wednesdays 7:00 PM • Main Library Room 304',
      tags: ['Algorithms', 'Coding Interviews', 'Exam Prep'],
      ownerId: 'u_maya'
    },
    {
      id: 'g_2',
      name: 'Linear Algebra & ML Foundations',
      course: 'MATH 240 - Linear Algebra',
      description: 'Connecting eigenvalues, SVD, and matrix calculus directly to Machine Learning concepts.',
      maxMembers: 6,
      members: ['u_liam', 'u_sofia'],
      cadence: 'Sundays 2:00 PM • Online (Zoom)',
      tags: ['Linear Algebra', 'AI & ML'],
      ownerId: 'u_liam'
    },
    {
      id: 'g_3',
      name: 'Pre-Med Bio & Genetics Crew',
      course: 'BIO 220 - Genetics',
      description: 'Active recall flashcard drills and diagramming metabolic pathways together.',
      maxMembers: 10,
      members: ['u_ethan'],
      cadence: 'Tuesdays 6:00 PM • Science Hall Lounge',
      tags: ['Genetics', 'Flashcards', 'Exam Prep'],
      ownerId: 'u_ethan'
    }
  ],
  sessions: [
    {
      id: 's_1',
      title: 'CS 201 Graph Traversal Review',
      withLabel: 'Maya Patel',
      course: 'CS 201 - Data Structures & Algorithms',
      date: '2026-12-11',
      time: '19:00',
      durationHours: 2,
      location: 'Main Library (3rd Floor)',
      notes: 'Cover BFS, DFS, Dijkstra, and 3 practice problems.',
      completed: false,
      ownerId: 'u_alex'
    },
    {
      id: 's_2',
      title: 'Algorithm Ninjas Weekly Sync',
      withLabel: 'CS 201 Algorithm Ninjas (Group)',
      course: 'CS 201 - Data Structures & Algorithms',
      date: '2026-12-13',
      time: '10:30',
      durationHours: 1.5,
      location: 'Main Library Room 304',
      notes: 'Dynamic programming memoization workshop.',
      completed: false,
      ownerId: 'u_alex'
    }
  ],
  groupMessages: {
    g_1: [
      { id: 'gm_1', senderId: 'u_maya', text: 'Welcome everyone! Let\'s tackle Dijkstra & Topological Sort this Wednesday.', timestamp: 'Yesterday, 4:10 PM' },
      { id: 'gm_2', senderId: 'u_liam', text: 'Sounds good! I can walk through the proof of correctness on the whiteboard.', timestamp: 'Yesterday, 4:35 PM' }
    ],
    g_2: [
      { id: 'gm_3', senderId: 'u_liam', text: 'Uploaded my SVD summary sheet for Sunday\'s session!', timestamp: '2 days ago' }
    ],
    g_3: [
      { id: 'gm_4', senderId: 'u_ethan', text: 'Who wants to run mitosis/meiosis flashcards before the quiz?', timestamp: 'Yesterday, 11:20 AM' }
    ]
  },
  progressLogs: [
    { id: 'l_1', userId: 'u_alex', course: 'CS 201 - Data Structures & Algorithms', hours: 3.5, note: 'Trees & Heaps practice', date: '2026-12-07' },
    { id: 'l_2', userId: 'u_alex', course: 'CS 340 - Machine Learning', hours: 2.5, note: 'Gradient Descent & Backprop', date: '2026-12-08' },
    { id: 'l_3', userId: 'u_alex', course: 'MATH 240 - Linear Algebra', hours: 2.0, note: 'Eigenvalues problem set', date: '2026-12-09' }
  ]
};

/**
 * Smart Study Partner Matching Algorithm (Equal Weights: 25% each)
 * - Courses (25 pts)
 * - Schedule Overlap (25 pts)
 * - Interests (25 pts)
 * - Study Style & Location (25 pts)
 */
window.calculateMatchScore = function (me, candidate) {
  let score = 0;
  const reasons = [];

  // 1. Courses (25 pts)
  const myCourses = new Set(me.courses || []);
  const sharedCourses = (candidate.courses || []).filter(c => myCourses.has(c));
  if (sharedCourses.length > 0) {
    score += Math.min(25, sharedCourses.length * 12.5);
    reasons.push(`${sharedCourses.length} shared course${sharedCourses.length > 1 ? 's' : ''}`);
  } else if (me.department === candidate.department) {
    score += 8;
    reasons.push(`Same dept (${candidate.department})`);
  }

  // 2. Schedule Overlap (25 pts)
  const myAvail = new Set(me.availability || []);
  const sharedSlots = (candidate.availability || []).filter(a => myAvail.has(a));
  if (sharedSlots.length > 0) {
    score += Math.min(25, sharedSlots.length * 6.25);
    reasons.push(`${sharedSlots.length} overlapping slot${sharedSlots.length > 1 ? 's' : ''}`);
  }

  // 3. Interests & Subjects (25 pts)
  const myInterests = new Set([...(me.interests || []), ...(me.subjects || [])]);
  const candInterests = [...(candidate.interests || []), ...(candidate.subjects || [])];
  const sharedInterests = candInterests.filter(i => myInterests.has(i));
  if (sharedInterests.length > 0) {
    score += Math.min(25, sharedInterests.length * 6.25);
    reasons.push(`${sharedInterests.length} shared interest${sharedInterests.length > 1 ? 's' : ''}`);
  }

  // 4. Study Style & Location (25 pts)
  let styleScore = 0;
  if (me.studyStyle && me.studyStyle === candidate.studyStyle) {
    styleScore += 18;
    reasons.push(`Both prefer ${me.studyStyle}`);
  }
  if (me.location && (me.location === candidate.location || candidate.location === 'Flexible' || me.location === 'Flexible')) {
    styleScore += 7;
  }
  score += styleScore;

  const mySubjects = new Set(me.subjects || []);
  const sharedSubjects = (candidate.subjects || []).filter(s => mySubjects.has(s));

  return {
    score: Math.min(99, Math.max(10, Math.round(score))),
    sharedCourses,
    sharedSubjects,
    sharedSlots,
    reasons: reasons.slice(0, 3)
  };
};
