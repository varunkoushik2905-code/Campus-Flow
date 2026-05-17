// =====================================================
// SCRIPT.JS — CampusFlow Main Application Logic
// =====================================================
// This file handles: Navigation, Dashboard, Timetable,
// Assignments rendering. Other modules in modules.js
// =====================================================

// --- MODULE 1: DATA PERSISTENCE & API ---
// localStorage is used for auth token and shared fallback data
function getData(key, fallback) {
  const d = localStorage.getItem('cf_' + key);
  return d ? JSON.parse(d) : fallback;
}
function saveData(key, val) {
  localStorage.setItem('cf_' + key, JSON.stringify(val));
}

// API Helper
async function apiCall(endpoint, method = 'GET', body = null) {
  const token = localStorage.getItem('cf_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`http://localhost:3000${endpoint}`, options);
  if (res.status === 401 || res.status === 403) {
    logout();
    throw new Error('Unauthorized');
  }
  return res.json();
}

function logout() {
  localStorage.removeItem('cf_token');
  localStorage.removeItem('cf_user');
  window.location.href = 'login.html';
}

// Data state
let timetable = getData('timetable', DEFAULT_TIMETABLE);
let assignments = []; // Fetched from API
let events = JSON.parse(JSON.stringify(DEFAULT_EVENTS)); // Deep copy to modify
let clubs = JSON.parse(JSON.stringify(DEFAULT_CLUBS)); // Deep copy to modify
let announcements = getData('announcements', DEFAULT_ANNOUNCEMENTS);
let exams = getData('exams', DEFAULT_EXAMS);

// --- MODULE 2: NAVIGATION (SPA page switching) ---
let currentPage = 'dashboard';

function navigateTo(page) {
  currentPage = page;
  // Hide all pages, show selected one
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  // Update nav active states (sidebar + mobile)
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.toggle('active', n.dataset.page === page);
  });
  // Render the page content
  renderPage(page);
}

// Attach click events to all nav buttons
document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => navigateTo(btn.dataset.page));
});

function renderPage(page) {
  const renderers = {
    dashboard: renderDashboard,
    timetable: () => renderTimetable('Mon'),
    assignments: () => renderAssignments('all'),
    events: renderEvents,
    clubs: renderClubs,
    exams: renderExams,
    campus: renderCampus
  };
  if (renderers[page]) renderers[page]();
}

// --- MODULE 3: MODAL HELPERS ---
function openModal(id) {
  const m = document.getElementById(id);
  m.classList.remove('hidden');
  m.classList.add('flex');
}
function closeModal(id) {
  const m = document.getElementById(id);
  m.classList.add('hidden');
  m.classList.remove('flex');
}

// --- MODULE 4: DASHBOARD ---
function renderDashboard() {
  const pending = assignments.filter(a => a.status === 'pending').length;
  const overdue = assignments.filter(a => a.status === 'overdue').length;
  const nextExam = exams.sort((a,b) => new Date(a.date) - new Date(b.date))[0];
  const daysToExam = nextExam ? Math.ceil((new Date(nextExam.date) - new Date()) / 86400000) : '—';
  const attendance = 85;

  document.getElementById('dashboardStats').innerHTML = [
    { label:'Attendance', value:attendance+'%', icon:'📊', color:'from-emerald-500 to-teal-500' },
    { label:'Pending Tasks', value:pending, icon:'📝', color:'from-amber-500 to-orange-500' },
    { label:'Overdue', value:overdue, icon:'🔴', color:'from-red-500 to-pink-500' },
    { label:'Days to Exam', value:daysToExam, icon:'📚', color:'from-indigo-500 to-purple-500' },
  ].map(s => `
    <div class="glass rounded-2xl p-5 card-hover">
      <div class="flex items-center justify-between mb-3">
        <span class="text-2xl">${s.icon}</span>
        <span class="px-2 py-1 rounded-lg text-xs bg-gradient-to-r ${s.color} text-white">${s.label}</span>
      </div>
      <div class="text-3xl font-black text-white">${s.value}</div>
      <p class="text-xs text-brand-300/50 mt-1">${s.label}</p>
    </div>
  `).join('');

  // Today's schedule
  const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const today = days[new Date().getDay()];
  const todayClasses = timetable.filter(c => c.day === today);
  document.getElementById('todaySchedule').innerHTML = todayClasses.length
    ? todayClasses.map(c => `
      <div class="flex items-center gap-4 p-3 rounded-xl glass-light">
        <div class="w-16 text-center">
          <span class="text-xs font-bold text-brand-300">${c.start}</span>
        </div>
        <div class="w-1 h-10 rounded bg-gradient-to-b ${c.color}"></div>
        <div class="flex-1">
          <p class="font-semibold text-brand-100 text-sm">${c.subject}</p>
          <p class="text-xs text-brand-300/60">${c.room} • ${c.faculty}</p>
        </div>
        <span class="text-xs text-brand-400">${c.end}</span>
      </div>
    `).join('')
    : '<p class="text-brand-400 text-sm">No classes today! 🎉</p>';

  // Notifications
  document.getElementById('notificationsList').innerHTML = NOTIFICATIONS.map(n => `
    <div class="p-2 rounded-lg glass-light text-xs text-brand-200">
      ${n.text} <span class="text-brand-400 block mt-0.5">${n.time}</span>
    </div>
  `).join('');
}

// --- MODULE 5: TIMETABLE ---
let activeDay = 'Mon';

document.getElementById('dayTabs').addEventListener('click', e => {
  const btn = e.target.closest('[data-day]');
  if (!btn) return;
  activeDay = btn.dataset.day;
  document.querySelectorAll('#dayTabs .day-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderTimetable(activeDay);
});

function renderTimetable(day) {
  activeDay = day;
  const classes = timetable.filter(c => c.day === day).sort((a,b) => a.start.localeCompare(b.start));
  document.getElementById('timetableGrid').innerHTML = classes.length
    ? classes.map(c => `
      <div class="glass rounded-2xl p-5 card-hover flex items-center gap-5">
        <div class="w-20 text-center flex-shrink-0">
          <div class="text-sm font-bold text-brand-200">${c.start}</div>
          <div class="text-xs text-brand-400">to ${c.end}</div>
        </div>
        <div class="w-1.5 h-14 rounded-full bg-gradient-to-b ${c.color} flex-shrink-0"></div>
        <div class="flex-1">
          <h4 class="font-bold text-white text-base">${c.subject}</h4>
          <p class="text-sm text-brand-300/60 mt-1">🚪 ${c.room} &nbsp;•&nbsp; 👨‍🏫 ${c.faculty}</p>
        </div>
        <button onclick="deleteTimetableEntry(${c.id})" class="text-red-400/60 hover:text-red-400 text-lg" title="Delete">🗑️</button>
      </div>
    `).join('')
    : '<div class="glass rounded-2xl p-8 text-center text-brand-400">No classes on ' + day + ' 🎉</div>';
}

function addTimetableEntry() {
  const entry = {
    id: Date.now(),
    day: document.getElementById('classDay').value,
    subject: document.getElementById('classSubject').value,
    start: document.getElementById('classStart').value,
    end: document.getElementById('classEnd').value,
    room: document.getElementById('classRoom').value,
    faculty: document.getElementById('classFaculty').value,
    color: 'from-brand-500 to-purple-500'
  };
  if (!entry.subject || !entry.start) return alert('Please fill subject and start time');
  timetable.push(entry);
  saveData('timetable', timetable);
  closeModal('timetableModal');
  renderTimetable(entry.day);
  // Switch to that day's tab
  activeDay = entry.day;
  document.querySelectorAll('#dayTabs .day-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.day === entry.day);
  });
}

function deleteTimetableEntry(id) {
  timetable = timetable.filter(c => c.id !== id);
  saveData('timetable', timetable);
  renderTimetable(activeDay);
}

// --- MODULE 6: ASSIGNMENTS ---
let activeFilter = 'all';

document.getElementById('assignmentFilters').addEventListener('click', e => {
  const btn = e.target.closest('[data-filter]');
  if (!btn) return;
  activeFilter = btn.dataset.filter;
  document.querySelectorAll('#assignmentFilters .day-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderAssignments(activeFilter);
});

function renderAssignments(filter) {
  // Auto-detect overdue assignments
  assignments.forEach(a => {
    if (a.status === 'pending' && new Date(a.due) < new Date()) a.status = 'overdue';
  });
  let list = filter === 'all' ? assignments : assignments.filter(a => a.status === filter);
  document.getElementById('assignmentsList').innerHTML = list.length
    ? list.map(a => `
      <div class="glass rounded-2xl p-5 card-hover">
        <div class="flex items-start justify-between mb-3">
          <span class="status-${a.status} px-3 py-1 rounded-full text-xs font-semibold">${a.status.toUpperCase()}</span>
          <button onclick="deleteAssignment(${a.id})" class="text-red-400/60 hover:text-red-400">🗑️</button>
        </div>
        <h4 class="font-bold text-white text-base mb-1">${a.title}</h4>
        <p class="text-xs text-brand-300/60 mb-3">${a.desc}</p>
        <div class="flex items-center justify-between text-xs">
          <span class="text-brand-300">📘 ${a.subject}</span>
          <span class="text-brand-400">📅 ${formatDate(a.due)}</span>
        </div>
        ${a.status !== 'submitted' ? `<button onclick="markSubmitted(${a.id})" class="mt-3 w-full py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-lg transition">✅ Mark Submitted</button>` : ''}
      </div>
    `).join('')
    : '<div class="col-span-full glass rounded-2xl p-8 text-center text-brand-400">No assignments in this category</div>';
}

async function addAssignment() {
  const a = {
    title: document.getElementById('assignTitle').value,
    subject: document.getElementById('assignSubject').value,
    due_date: document.getElementById('assignDue').value,
    description: document.getElementById('assignDesc').value,
  };
  if (!a.title || !a.due_date) return alert('Please fill title and due date');
  
  try {
    const newA = await apiCall('/api/assignments', 'POST', a);
    assignments.push({...newA, due: newA.due_date, desc: newA.description}); // Map to old format
    closeModal('assignmentModal');
    renderAssignments(activeFilter);
    renderDashboard(); // Update stats
  } catch(e) { console.error(e); }
}

async function markSubmitted(id) {
  try {
    await apiCall(`/api/assignments/${id}`, 'PUT', { status: 'submitted' });
    const a = assignments.find(x => x.id === id);
    if (a) a.status = 'submitted';
    renderAssignments(activeFilter);
    renderDashboard(); // Update stats
  } catch(e) { console.error(e); }
}

async function deleteAssignment(id) {
  try {
    await apiCall(`/api/assignments/${id}`, 'DELETE');
    assignments = assignments.filter(x => x.id !== id);
    renderAssignments(activeFilter);
    renderDashboard(); // Update stats
  } catch(e) { console.error(e); }
}

// --- MODULE 7: EVENTS ---
function renderEvents() {
  const cats = { tech:'🖥️ Tech', cultural:'🎭 Cultural', academic:'📖 Academic', sports:'⚽ Sports' };
  const catColors = { tech:'from-blue-500 to-cyan-500', cultural:'from-pink-500 to-rose-500', academic:'from-emerald-500 to-teal-500', sports:'from-orange-500 to-amber-500' };
  document.getElementById('eventsList').innerHTML = events.map(e => `
    <div class="glass rounded-2xl p-5 card-hover">
      <div class="flex items-center justify-between mb-3">
        <span class="px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${catColors[e.category]} text-white">${cats[e.category]}</span>
        <span class="text-xs text-brand-400">${formatDate(e.date)}</span>
      </div>
      <h4 class="font-bold text-white text-lg mb-2">${e.title}</h4>
      <p class="text-xs text-brand-300/60 mb-3">${e.desc}</p>
      <div class="flex items-center gap-3 text-xs text-brand-300 mb-4">
        <span>🕐 ${e.time}</span><span>📍 ${e.venue}</span>
      </div>
      <button onclick="toggleEventReg(${e.id})" class="w-full py-2 rounded-xl text-xs font-semibold transition ${e.registered ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' : 'bg-gradient-to-r from-brand-500 to-purple-500 text-white hover:shadow-lg'}">
        ${e.registered ? '✕ Unregister' : '✅ Register'}
      </button>
    </div>
  `).join('');
}

async function toggleEventReg(id) {
  try {
    const res = await apiCall('/api/events/toggle', 'POST', { event_id: id });
    const e = events.find(x => x.id === id);
    if (e) e.registered = res.registered;
    renderEvents();
  } catch (e) { console.error(e); }
}

// --- MODULE 8: CLUBS & ANNOUNCEMENTS ---
function renderClubs() {
  document.getElementById('clubsList').innerHTML = clubs.map(c => `
    <div class="glass rounded-xl p-4 card-hover">
      <div class="flex items-center gap-3 mb-2">
        <span class="text-2xl">${c.emoji}</span>
        <div class="flex-1">
          <h4 class="font-bold text-white text-sm">${c.name}</h4>
          <p class="text-xs text-brand-400">${c.members} members</p>
        </div>
      </div>
      <p class="text-xs text-brand-300/60 mb-3">${c.desc}</p>
      <button onclick="toggleClub(${c.id})" class="w-full py-1.5 rounded-lg text-xs font-semibold transition ${c.joined ? 'bg-red-500/20 text-red-400' : 'bg-gradient-to-r from-brand-500 to-purple-500 text-white'}">
        ${c.joined ? 'Leave Club' : 'Join Club'}
      </button>
    </div>
  `).join('');

  document.getElementById('announcementsList').innerHTML = announcements.map(a => `
    <div class="glass rounded-xl p-4 card-hover ${a.urgent ? 'border-l-4 border-amber-500' : ''}">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-bold text-brand-300">${a.club}</span>
        ${a.urgent ? '<span class="px-2 py-0.5 rounded text-xs bg-amber-500/20 text-amber-400">URGENT</span>' : ''}
        <span class="text-xs text-brand-400">${a.date}</span>
      </div>
      <h4 class="font-semibold text-white text-sm mb-1">${a.title}</h4>
      <p class="text-xs text-brand-300/60">${a.content}</p>
    </div>
  `).join('');
}

async function toggleClub(id) {
  try {
    const res = await apiCall('/api/clubs/toggle', 'POST', { club_id: id });
    const c = clubs.find(x => x.id === id);
    if (c) { 
      c.joined = res.joined; 
      c.members += res.joined ? 1 : -1; 
    }
    renderClubs();
  } catch (e) { console.error(e); }
}

// --- MODULE 9: EXAMS ---
function renderExams() {
  // Countdown cards for next 3 exams
  const upcoming = [...exams].sort((a,b) => new Date(a.date) - new Date(b.date)).filter(e => new Date(e.date) > new Date()).slice(0,3);
  document.getElementById('examCountdowns').innerHTML = upcoming.map(e => {
    const days = Math.ceil((new Date(e.date) - new Date()) / 86400000);
    const urgency = days <= 7 ? 'from-red-500 to-pink-500' : days <= 14 ? 'from-amber-500 to-orange-500' : 'from-emerald-500 to-teal-500';
    return `
      <div class="glass rounded-2xl p-6 card-hover glow text-center">
        <div class="text-5xl font-black bg-gradient-to-r ${urgency} bg-clip-text text-transparent">${days}</div>
        <p class="text-sm text-brand-300 mt-1">days remaining</p>
        <h4 class="font-bold text-white mt-3 text-base">${e.subject}</h4>
        <p class="text-xs text-brand-400 mt-1">📅 ${formatDate(e.date)} • 🕐 ${e.time}</p>
      </div>`;
  }).join('') || '<p class="text-brand-400 col-span-full text-center">No upcoming exams!</p>';

  // Full table
  document.getElementById('examTableBody').innerHTML = exams.map(e => `
    <tr class="border-b border-brand-500/10 hover:bg-brand-500/5">
      <td class="py-3 px-4 font-medium text-brand-100">${e.subject}</td>
      <td class="py-3 px-4 text-brand-300">${formatDate(e.date)}</td>
      <td class="py-3 px-4 text-brand-300">${e.time}</td>
      <td class="py-3 px-4 text-brand-300">${e.room}</td>
      <td class="py-3 px-4"><span class="px-2 py-1 rounded text-xs ${e.type === 'Practical' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}">${e.type}</span></td>
    </tr>
  `).join('');
}

// --- MODULE 10: CAMPUS COORDINATION ---
function renderCampus() {
  document.getElementById('facultyList').innerHTML = FACULTY_DATA.map(f => `
    <div class="glass-light rounded-xl p-3 card-hover">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">${f.name.charAt(0)}</div>
        <div class="flex-1 min-w-0">
          <h4 class="font-semibold text-white text-sm truncate">${f.name}</h4>
          <p class="text-xs text-brand-400">${f.dept} • ${f.subject}</p>
        </div>
      </div>
      <div class="mt-2 grid grid-cols-2 gap-1 text-xs text-brand-300/60">
        <span>📧 ${f.email.split('@')[0]}@...</span>
        <span>📞 ${f.phone}</span>
        <span class="col-span-2">📍 ${f.cabin}</span>
      </div>
    </div>
  `).join('');

  document.getElementById('roomList').innerHTML = ROOMS_DATA.map(r => `
    <div class="flex items-center justify-between glass-light rounded-xl p-3 card-hover">
      <div>
        <h4 class="font-semibold text-white text-sm">${r.name}</h4>
        <p class="text-xs text-brand-400">${r.block} • ${r.floor} Floor</p>
      </div>
      <div class="text-right">
        <span class="text-xs px-2 py-1 rounded bg-brand-500/20 text-brand-300">${r.type}</span>
        <p class="text-xs text-brand-400 mt-1">👥 ${r.capacity}</p>
      </div>
    </div>
  `).join('');

  document.getElementById('emergencyContacts').innerHTML = EMERGENCY_CONTACTS.map(c => `
    <div class="flex items-center gap-3 glass-light rounded-xl p-3 card-hover">
      <span class="text-xl">${c.icon}</span>
      <div class="flex-1"><h4 class="font-semibold text-white text-sm">${c.name}</h4></div>
      <a href="tel:${c.phone}" class="text-sm font-mono text-brand-300 hover:text-brand-100">${c.phone}</a>
    </div>
  `).join('');

  document.getElementById('campusNotices').innerHTML = CAMPUS_NOTICES.map(n => `
    <div class="glass-light rounded-xl p-3 card-hover ${n.priority === 'high' ? 'border-l-4 border-red-500' : ''}">
      <div class="flex justify-between mb-1">
        <h4 class="font-semibold text-white text-sm">${n.title}</h4>
        <span class="text-xs text-brand-400">${n.date}</span>
      </div>
      <p class="text-xs text-brand-300/60">${n.content}</p>
    </div>
  `).join('');

  // Search filter
  document.getElementById('campusSearch').oninput = function() {
    const q = this.value.toLowerCase();
    document.querySelectorAll('#page-campus .card-hover').forEach(card => {
      card.style.display = card.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  };
}

// --- UTILITY FUNCTIONS ---
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });
}

// --- INITIALIZE APP ---
async function initApp() {
  // Set user profile
  const userStr = localStorage.getItem('cf_user');
  if (userStr) {
    const user = JSON.parse(userStr);
    document.getElementById('userName').textContent = user.name;
    document.getElementById('userDetails').textContent = `${user.department || 'B.Tech'} • Sem ${user.semester || 1}`;
    document.getElementById('userInitial').textContent = user.name.charAt(0).toUpperCase();
    
    // Update greeting with first name
    const firstName = user.name.split(' ')[0];
    const greetingEl = document.getElementById('greetingName');
    if (greetingEl) greetingEl.textContent = firstName;
  }

  try {
    // Fetch user-specific data from API
    const [assignData, regEvents, joinedClubs] = await Promise.all([
      apiCall('/api/assignments'),
      apiCall('/api/events/registered'),
      apiCall('/api/clubs/joined')
    ]);

    // Map DB fields back to UI fields
    assignments = assignData.map(a => ({
      ...a, due: a.due_date, desc: a.description
    }));

    // Update events and clubs based on DB
    events.forEach(e => e.registered = regEvents.includes(e.id));
    clubs.forEach(c => c.joined = joinedClubs.includes(c.id));

  } catch (error) {
    console.error("Failed to fetch initial data:", error);
  }

  renderDashboard();
}

document.addEventListener('DOMContentLoaded', initApp);
