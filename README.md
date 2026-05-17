# 🎓 CampusFlow – Smart College Life Dashboard

> A unified platform for managing college life — Timetable, Assignments, Events, Clubs, Exams & Campus Coordination in one place.

**"Notion + Google Classroom + College Portal" in one dashboard.**

---

## 🚀 Features

| # | Module | What It Does |
|---|--------|-------------|
| 1 | **Dashboard** | Overview stats (attendance, pending tasks, exam countdown), today's schedule, notifications |
| 2 | **Timetable** | Weekly Mon-Sat schedule, color-coded subjects, add/delete classes |
| 3 | **Assignments** | Add assignments with due dates, mark submitted, filter (pending/submitted/overdue) |
| 4 | **Events** | College events by category (tech/cultural/sports/academic), register/unregister |
| 5 | **Clubs** | Browse clubs, join/leave, club announcements with urgent tags |
| 6 | **Exams** | Countdown timers, full exam timetable, practical vs theory tagging |
| 7 | **Campus Coord** | Faculty directory, room finder, emergency contacts, campus notices, search |

---

## 🛠️ Technologies Used

| Technology | Purpose | Full-Stack Equivalent |
|-----------|---------|----------------------|
| **HTML5** | Page structure & semantic elements | React JSX Components |
| **Tailwind CSS v3** (CDN) | Utility-first styling, responsive design | Same (Tailwind works with React) |
| **Vanilla JavaScript** | DOM manipulation, event handling, logic | React State + Hooks |
| **localStorage** | Client-side data persistence | MongoDB (via Mongoose) |
| **SPA Navigation** | Page switching without reload | React Router |
| **JSON Data Objects** | Structured data (data.js) | MongoDB Collections |
| **CRUD Functions** | Create, Read, Update, Delete operations | Express REST API Endpoints |

---

## 📂 Project Structure

```
CampusFlow/
├── index.html      ← Main HTML (all 7 page sections + modals + nav)
├── data.js         ← Sample data (simulates MongoDB collections)
├── script.js       ← Application logic (10 modules, heavily commented)
└── README.md       ← This file
```

---

## ▶️ How to Run

1. Open the `CampusFlow/` folder in terminal
2. Install dependencies: `npm install`
3. Start the backend server: `node server.js`
4. Open `login.html` (or `index.html`) in your browser
5. Register a new student account to test!

---

## 🧠 Code Architecture (How to Explain to Teacher)

### Backend (server.js & SQLite)
- **Node.js + Express** server handling REST API requests (`/api/register`, `/api/login`, `/api/assignments`, etc.)
- **SQLite Database** (`campus.db`) stores user accounts, assignments, and registrations. It auto-creates on first run!
- **Authentication**: Uses JWT (JSON Web Tokens) for secure API access.

### data.js — The Shared Data Layer
- Contains **sample data arrays** (timetable, events list, clubs list, exams, faculty, rooms)
- These are shared across all users to keep the demo simple.

### script.js — The Application Layer (10 Modules)

| Module | Function | REST API |
|--------|----------|-------------------|
| **Auth** | `login()`, `register()`, `logout()` | `POST /api/login`, `POST /api/register` |
| **Module 2** | `navigateTo()` — SPA page switching | React Router `<Route>` |
| **Module 3** | `openModal()` / `closeModal()` — modal dialogs | React Modal component |
| **Module 4** | `renderDashboard()` — stats + today's schedule | Client-side aggregation |
| **Module 5** | `renderTimetable()` / `addTimetableEntry()` | LocalStorage (Shared) |
| **Module 6** | `renderAssignments()` / `addAssignment()` | `GET/POST /api/assignments` |
| **Module 7** | `renderEvents()` / `toggleEventReg()` | `GET/POST /api/events/toggle` |
| **Module 8** | `renderClubs()` / `toggleClub()` | `GET/POST /api/clubs/toggle` |
| **Module 9** | `renderExams()` — countdown + table | LocalStorage (Shared) |
| **Module 10** | `renderCampus()` — faculty, rooms, contacts | LocalStorage (Shared) |

### index.html — The View Layer
- **Sidebar navigation** — desktop sidebar + mobile bottom nav
- **7 page sections** — only one visible at a time (SPA pattern)
- **2 modals** — for adding timetable entries and assignments
- **Tailwind CSS** — all styling via utility classes

---

## 🎨 Design Concepts Used

- **Dark Mode** with indigo/violet gradient accents
- **Glassmorphism** — frosted glass cards with `backdrop-filter: blur()`
- **Responsive Design** — works on mobile, tablet, desktop
- **Micro-animations** — hover effects, fade-in transitions
- **Google Fonts** — Inter for modern typography
- **Color-coded UI** — status badges, category tags, gradient accents

---

## 🔗 How This Maps to Full-Stack (React + Node + MongoDB)

```
Frontend (This Project)     →    Full-Stack Version
─────────────────────────────────────────────────────
index.html sections         →    React Components (.jsx)
Tailwind classes            →    Same Tailwind classes
script.js functions         →    React Hooks (useState, useEffect)
localStorage                →    MongoDB + Mongoose
navigateTo()                →    React Router
data.js arrays              →    MongoDB Collections
addAssignment()             →    POST /api/assignments (Express route)
renderAssignments()         →    GET /api/assignments + React render
```

---

## 📝 Key Concepts for Explanation

1. **SPA (Single Page Application)** — All pages in one HTML file, JavaScript switches between them
2. **CRUD Operations** — Create (add), Read (render), Update (mark submitted), Delete (remove)
3. **localStorage API** — Browser's built-in key-value storage (simulates database)
4. **DOM Manipulation** — JavaScript dynamically creates HTML elements
5. **Event Delegation** — Click handlers on parent elements for efficiency
6. **Template Literals** — ES6 backtick strings for dynamic HTML generation
7. **Array Methods** — `.map()`, `.filter()`, `.sort()`, `.find()` for data processing
8. **Responsive Design** — Tailwind breakpoints (md:, lg:) for different screen sizes
9. **CSS Glassmorphism** — backdrop-filter + semi-transparent backgrounds
10. **Data Persistence** — Data survives page refresh via localStorage

---

## © License

CampusFlow © 2026 | Built for academic demonstration purposes.
