# StudySync — College Study Partner Finder (UI Prototype)

A standalone HTML/CSS/JavaScript UI prototype for **StudySync**, designed to help college students find compatible study partners, form study groups, schedule sessions, and track study progress.

## How to Run
Open `index.html` directly in any modern web browser (no build tools or server required).

- **Instant Demo Login**: Click **"Instant Demo Login (Alex Chen — CS Junior)"** on the login screen to explore all features with pre-populated students, study requests, chat messages, groups, and sessions.
- **New Student Registration**: Switch to the **Register** tab to create a new student account, followed by the guided course & study preference setup modal.

## Implemented Features
1. **Student Registration & Login**: Quick signup (name, college email, password, department, academic year) + guided onboarding modal, login, and instant demo mode.
2. **Student Profile Creation & Editing**: Bio, academic year, department, enrolled courses, subjects, interests, study style, preferred location, weekly goal, and interactive 7×4 availability grid.
3. **Course, Department & Subject Selection**: Multi-course enrollment across 8 college departments plus custom subject/interest tags.
4. **Search & Filter Study Partners**: Live search by name, course code, subject, or bio, with filters for Department, Study Style, Location, and Minimum Match %.
5. **Smart Study Partner Matching**: Equal-weight (25% each) compatibility algorithm across **Courses**, **Schedule Overlap**, **Interests/Subjects**, and **Study Style/Location**, displaying percentage scores and match reasons.
6. **Send, Accept & Reject Study Requests**: Custom intro notes when sending requests; Incoming, Sent, and Connected Partners tabs with live notification badges.
7. **Student-to-Student Chat**: 1-on-1 messaging with connected partners, simulated replies for testing, and a quick **"Invite to Study Session"** button.
8. **Create & Join Study Groups**: Browse course-based groups, join/leave, create new groups, and participate in **Group Chat** with member lists.
9. **Study Session Scheduling**: Schedule 1-on-1 or group sessions with date, time, duration, location, and agenda; marking a session completed automatically logs hours to Study Progress.
10. **Personal Dashboard**: Weekly stats, top smart matches, upcoming sessions, and quick actions.
11. **Study Progress Tracking & Pomodoro Timer**: Built-in 25m/5m Pomodoro timer with one-click hour logging, manual study logger, weekly goal progress bar, course breakdown, and achievement badges.
12. **User Settings & Logout**: Email/password updates, notification & profile visibility toggles, Dark/Light mode, Reset Demo Data, and Logout.

## Mapping to Full Stack (React + Node.js + SQLite)
- `data.js` (`STUDY_CATALOG` & `SEED_DATA`) maps directly to SQLite tables: `users`, `user_courses`, `user_availability`, `study_requests`, `partnerships`, `messages`, `study_groups`, `group_members`, `group_messages`, `study_sessions`, and `progress_logs`.
- `calculateMatchScore()` in `data.js` can be moved to a Node.js/Express `/api/matches` endpoint or shared utility.
