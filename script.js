console.log("JS LOADED");

// ==========================================
// Custom UI Components (Toasts & Modals)
// ==========================================

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => toast.remove());
  }, 3000);
}

function showConfirm(title, message, primaryBtnText, onConfirm) {
  const modal = document.getElementById('customConfirmModal');
  if (!modal) return;
  
  document.getElementById('customConfirmTitle').innerText = title;
  document.getElementById('customConfirmMessage').innerText = message;
  const primaryBtn = document.getElementById('customConfirmPrimaryBtn');
  primaryBtn.innerText = primaryBtnText;
  
  modal.style.display = 'flex';
  
  const handleConfirm = () => {
    modal.style.display = 'none';
    cleanup();
    onConfirm();
  };
  
  const handleCancel = () => {
    modal.style.display = 'none';
    cleanup();
  };
  
  primaryBtn.addEventListener('click', handleConfirm);
  document.getElementById('customConfirmSecondaryBtn').addEventListener('click', handleCancel);
  
  function cleanup() {
    primaryBtn.removeEventListener('click', handleConfirm);
    document.getElementById('customConfirmSecondaryBtn').removeEventListener('click', handleCancel);
  }
}


let appContainer;
let navbar;
let navLinks;
let loginBtn;
let authModal;
let closeAuth;
let authForm;
let modalTitle;
let switchAuth;
let welcomeUser;
let dashboardIntro;
let eventsGrid;
let myaccountContent;
let profileHeader;
let statsSection;
let participationSection;
let streakSection;
let skillsCard;
let projectsList;
let eventDetailsModal;
let closeEventDetailsBtn;
let eventDetailsTitle;
let eventDetailsDate;
let eventDetailsTime;
let eventDetailsVenue;
let eventDetailsEligibility;
let eventDetailsDesc;
let backToEventsBtn;
let aboutSection;
let featuresGrid;
let upcomingGrid;
let quickActions;
let roleSelectionView;
let authView;
let roleGrid;
let selectedRoleBanner;
let continueRoleBtn;
let authRolePill;
let changeRoleBtn;
let loginFields;
let signupFields;
let submitBtn;
let usernameInput;
let passwordInput;
let fullNameInput;
let rollNumberInput;
let departmentSelect;
let yearSelect;
let emailInput;
let usernameSignupInput;
let passwordSignupInput;
let confirmPasswordInput;
let clubSummaryCards;
let clubEventsGrid;
let createEventForm;
let facultyApprovedGrid;
let pendingApprovalsGrid;

let currentUser = null;
let isLoginMode = true;
let liveEventsInterval = null;
window.safe = (arr) => Array.isArray(arr) ? arr : [];

const STORAGE_KEYS = {
  selectedRole: 'selectedRole',
  currentUser: 'currentUser'
};

const ROLE_LABELS = {
  student: 'Student',
  club: 'Club',
  faculty: 'Faculty'
};

const statsData = [
  { label: 'Events Attended', value: 23 },
  { label: 'Hackathons', value: 8 },
  { label: 'Wins', value: 2 }
];

const streakDays = ['active', 'active', 'active', 'inactive', 'active', 'active', 'inactive'];

document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

function initApp() {
  cacheDom();
  checkAuthStatus();
  setupEventListeners();
  renderInitialPage();
}

function getSelectedRole() {
  return localStorage.getItem(STORAGE_KEYS.selectedRole) || null;
}

function setSelectedRole(role) {
  localStorage.setItem(STORAGE_KEYS.selectedRole, role);
}

function cacheDom() {
  appContainer = document.getElementById('appContainer');
  navbar = document.getElementById('navbar');
  navLinks = document.getElementById('navLinks');
  loginBtn = document.getElementById('loginBtn');
  authModal = document.getElementById('authModal');
  closeAuth = document.getElementById('closeAuth');
  authForm = document.getElementById('authForm');
  modalTitle = document.getElementById('modalTitle');
  switchAuth = document.getElementById('switchAuth');
  welcomeUser = document.getElementById('welcomeUser');
  dashboardIntro = document.getElementById('dashboardIntro');
  eventsGrid = document.getElementById('eventsGrid');
  myaccountContent = document.getElementById('myaccountContent');
  profileHeader = document.getElementById('profileHeader');
  statsSection = document.getElementById('statsSection');
  participationSection = document.getElementById('participationSection');
  streakSection = document.getElementById('streakSection');
  skillsCard = document.getElementById('skillsCard');
  projectsList = document.getElementById('projectsList');
  eventDetailsModal = document.getElementById('eventDetailsModal');
  closeEventDetailsBtn = document.getElementById('closeEventDetails');
  eventDetailsTitle = document.getElementById('eventDetailsTitle');
  eventDetailsDate = document.getElementById('eventDetailsDate');
  eventDetailsTime = document.getElementById('eventDetailsTime');
  eventDetailsVenue = document.getElementById('eventDetailsVenue');
  eventDetailsEligibility = document.getElementById('eventDetailsEligibility');
  eventDetailsDesc = document.getElementById('eventDetailsDesc');
  backToEventsBtn = document.getElementById('backToEvents');
  aboutSection = document.getElementById('aboutSection');
  featuresGrid = document.getElementById('featuresGrid');
  upcomingGrid = document.getElementById('upcomingGrid');
  quickActions = document.getElementById('quickActions');
  roleSelectionView = document.getElementById('roleSelectionView');
  authView = document.getElementById('authView');
  roleGrid = document.getElementById('roleGrid');
  selectedRoleBanner = document.getElementById('selectedRoleBanner');
  continueRoleBtn = document.getElementById('continueRoleBtn');
  authRolePill = document.getElementById('authRolePill');
  changeRoleBtn = document.getElementById('changeRoleBtn');
  loginFields = document.getElementById('loginFields');
  signupFields = document.getElementById('signupFields');
  submitBtn = document.getElementById('submitBtn');
  usernameInput = document.getElementById('username');
  passwordInput = document.getElementById('password');
  fullNameInput = document.getElementById('fullName');
  rollNumberInput = document.getElementById('rollNumber');
  departmentSelect = document.getElementById('department');
  yearSelect = document.getElementById('year');
  emailInput = document.getElementById('email');
  usernameSignupInput = document.getElementById('usernameSignup');
  passwordSignupInput = document.getElementById('passwordSignup');
  confirmPasswordInput = document.getElementById('confirmPassword');
  clubSummaryCards = document.getElementById('clubSummaryCards');
  clubEventsGrid = document.getElementById('clubEventsGrid');
  createEventForm = document.getElementById('createEventForm');
  facultyApprovedGrid = document.getElementById('facultyApprovedGrid');
  pendingApprovalsGrid = document.getElementById('pendingApprovalsGrid');
}

function setupEventListeners() {
  if (loginBtn) loginBtn.addEventListener('click', () => openAuthModal());
  if (closeAuth) closeAuth.addEventListener('click', closeAuthModal);
  if (authModal) authModal.addEventListener('click', event => { if (event.target === authModal) closeAuthModal(); });
  if (roleGrid) roleGrid.addEventListener('click', event => { const button = event.target.closest('.role-card'); if (button) selectRole(button.dataset.role); });
  if (continueRoleBtn) continueRoleBtn.addEventListener('click', proceedToAuth);
  if (changeRoleBtn) changeRoleBtn.addEventListener('click', showRoleSelectionView);
  if (authForm) authForm.addEventListener('submit', event => { event.preventDefault(); if (isLoginMode) { handleLogin(); } else { handleSignup(); } });
  if (switchAuth) switchAuth.addEventListener('click', event => { if (event.target.tagName !== 'SPAN') return; if (isLoginMode) { switchToSignup(); } else { switchToLogin(); } });
  if (createEventForm) createEventForm.addEventListener('submit', handleCreateEvent);
  
  const isTeamEventToggle = document.getElementById('isTeamEvent');
  if (isTeamEventToggle) {
    isTeamEventToggle.addEventListener('change', (e) => {
      document.getElementById('eventTeamSize').disabled = !e.target.checked;
    });
  }
  
  if (closeEventDetailsBtn) closeEventDetailsBtn.addEventListener('click', closeEventDetails);
  if (backToEventsBtn) backToEventsBtn.addEventListener('click', closeEventDetails);
  if (eventDetailsModal) eventDetailsModal.addEventListener('click', event => { if (event.target === eventDetailsModal) closeEventDetails(); });

  const closeRegModalBtn = document.getElementById('closeRegistrationsModal');
  const regModal = document.getElementById('eventRegistrationsModal');
  if (closeRegModalBtn) closeRegModalBtn.addEventListener('click', () => { if (regModal) regModal.style.display = 'none'; });
  if (regModal) regModal.addEventListener('click', event => { if (event.target === regModal) regModal.style.display = 'none'; });

  document.addEventListener('click', event => {
    const navLink = event.target.closest('.nav-link');
    if (navLink?.dataset.page) {
      event.preventDefault();
      renderPage(navLink.dataset.page);
    }
    if (event.target.classList.contains('password-toggle')) {
      togglePassword(event.target.getAttribute('data-target'));
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeAuthModal();
      closeEventDetails();
    }
  });
}

function checkAuthStatus() {
  const userData = localStorage.getItem(STORAGE_KEYS.currentUser);
  if (!userData) return;
  try {
    const parsedUser = JSON.parse(userData);
    currentUser = ensureUserShape(parsedUser);
  } catch (error) {
    console.error('Invalid current user data:', error);
    localStorage.removeItem(STORAGE_KEYS.currentUser);
  }
}

function renderInitialPage() {
  if (currentUser) {
    showUserUI();
    renderPage(getDefaultPageForRole(currentUser.role));
  } else {
    showLandingUI();
    renderPage('landing');
  }
}

function openAuthModal() {
  clearAllErrors();
  authModal.style.display = 'flex';
  if (getSelectedRole()) {
    updateRoleSelectionUI();
    showAuthView();
    switchToLogin();
  } else {
    showRoleSelectionView();
  }
}

function closeAuthModal() {
  authModal.style.display = 'none';
  clearAllErrors();
}

function showRoleSelectionView() {
  roleSelectionView.style.display = 'block';
  authView.style.display = 'none';
  updateRoleSelectionUI();
}

function showAuthView() {
  roleSelectionView.style.display = 'none';
  authView.style.display = 'block';
  updateAuthRolePill();
}

function selectRole(role) {
  localStorage.setItem(STORAGE_KEYS.selectedRole, role);
  updateRoleSelectionUI();
}

function proceedToAuth() {
  const selectedRole = getSelectedRole();
  if (!selectedRole) {
    selectedRoleBanner.textContent = 'Select a role to continue.';
    return;
  }
  showAuthView();
  switchToLogin();
}

function updateRoleSelectionUI() {
  const selectedRole = getSelectedRole();
  document.querySelectorAll('.role-card').forEach(card => {
    card.classList.toggle('selected', card.dataset.role === selectedRole);
  });
  selectedRoleBanner.textContent = selectedRole
    ? `Selected role: ${ROLE_LABELS[selectedRole]}`
    : 'No role selected yet.';
}

function updateAuthRolePill() {
  const selectedRole = getSelectedRole();
  authRolePill.textContent = selectedRole
    ? `${ROLE_LABELS[selectedRole]} Access`
    : 'Choose a role';
}

function switchToSignup() {
  isLoginMode = false;
  modalTitle.textContent = 'Create Account';
  loginFields.style.display = 'none';
  signupFields.style.display = 'block';
  submitBtn.textContent = 'Sign Up';
  switchAuth.innerHTML = 'Already have an account? <span>Login</span>';
  clearAuthFields();
}

function switchToLogin() {
  isLoginMode = true;
  modalTitle.textContent = 'Login';
  loginFields.style.display = 'block';
  signupFields.style.display = 'none';
  submitBtn.textContent = 'Login';
  switchAuth.innerHTML = "Don't have an account? <span>Sign Up</span>";
  clearAuthFields();
}

function clearAuthFields() {
  [usernameInput, passwordInput, fullNameInput, rollNumberInput, departmentSelect, yearSelect, emailInput, usernameSignupInput, passwordSignupInput, confirmPasswordInput].forEach(input => {
    if (!input) return;
    if (input.tagName === 'SELECT') { input.selectedIndex = 0; } else { input.value = ''; }
  });
}

function clearAllErrors() {
  document.querySelectorAll('.error-message').forEach(element => { element.classList.remove('show'); element.textContent = ''; });
  document.querySelectorAll('.input-wrapper input, .input-wrapper select').forEach(element => { element.classList.remove('error'); });
}

function showError(field, message) {
  if (!field) { showToast(message, "error"); return; }
  const wrapper = field.closest('.input-wrapper');
  const errorElement = wrapper?.querySelector('.error-message');
  if (errorElement) { errorElement.textContent = message; errorElement.classList.add('show'); }
  field.classList.add('error');
}

function handleSignup() {
  clearAllErrors();
  const selectedRole = getSelectedRole();
  if (!selectedRole) { showRoleSelectionView(); return; }

  const name = fullNameInput.value.trim();
  const rollNo = rollNumberInput.value.trim();
  const department = departmentSelect.value;
  const year = yearSelect.value;
  const email = emailInput.value.trim();
  const username = usernameSignupInput.value.trim();
  const password = passwordSignupInput.value;
  const confirmPassword = confirmPasswordInput.value;

  if (!name) return showError(fullNameInput, 'Full name is required');
  if (!rollNo) return showError(rollNumberInput, 'Roll number or ID is required');
  if (!department) return showError(departmentSelect, 'Please select a department');
  if (!year) return showError(yearSelect, 'Please select a year');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showError(emailInput, 'Valid email is required');
  if (!username) return showError(usernameSignupInput, 'Username is required');
  if (username.length < 3) return showError(usernameSignupInput, 'Username must be at least 3 characters');
  if (password.length < 6) return showError(passwordSignupInput, 'Password must be at least 6 characters');
  if (password !== confirmPassword) return showError(confirmPasswordInput, 'Password confirmation must match');

  setSubmitLoading('Creating Account...');

  const checkedSkills = Array.from(document.querySelectorAll('input[name="skills"]:checked')).map(cb => cb.value);
  const bio = document.getElementById('bioSignup') ? document.getElementById('bioSignup').value.trim() : "";

  fetch("http://127.0.0.1:8000/api/signup/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password, role: selectedRole, name, department, year, rollNo, email, skills: checkedSkills, bio })
  })
  .then(res => res.json())
  .then(data => {
    resetSubmitButton();
    if (data.status === "success") {
      currentUser = ensureUserShape(data.user);
      localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser));
      closeAuthModal();
      showUserUI();
      renderPage(getDefaultPageForRole(currentUser.role));
    } else {
      showError(usernameSignupInput, data.message || "Signup failed");
    }
  })
  .catch(err => {
    console.error("Signup error:", err);
    resetSubmitButton();
    showToast("Backend error (check console)", "error");
  });
}

function handleLogin() {
  clearAllErrors();
  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  const role = getSelectedRole();

  setSubmitLoading('Logging In...');

  fetch("http://127.0.0.1:8000/api/login/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password, role })
  })
  .then(async res => {
    const data = await res.json();
    resetSubmitButton();
    if (data.status === "success") {
      currentUser = ensureUserShape(data.user);
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
      closeAuthModal();
      showUserUI();
      renderPage(getDefaultPageForRole(currentUser.role));
    } else {
      showToast("Invalid login", "error");
    }
  })
  .catch(err => {
    console.error("Login error:", err);
    resetSubmitButton();
    showToast("Backend error (check console)", "error");
  });
}

function showUserUI() {
  const role = currentUser?.role;
  const studentLinks = `
    <a href="#" data-page="dashboard" class="nav-link">Dashboard</a>
    <a href="#" data-page="events" class="nav-link">Events</a>
    <a href="#" data-page="portfolio" class="nav-link">Portfolio</a>
    <a href="#" data-page="myaccount" class="nav-link">My Account</a>
  `;
  const clubLinks = `
    <a href="#" data-page="clubDashboard" class="nav-link">Dashboard</a>
    <a href="#" data-page="createEvent" class="nav-link">Create Event</a>
    <a href="#" data-page="myaccount" class="nav-link">My Account</a>
  `;
  const facultyLinks = `
    <a href="#" data-page="facultyDashboard" class="nav-link">Dashboard</a>
    <a href="#" data-page="approvals" class="nav-link">Approvals</a>
    <a href="#" data-page="myaccount" class="nav-link">My Account</a>
  `;

  let links = studentLinks;
  if (role === 'club') links = clubLinks;
  else if (role === 'faculty') links = facultyLinks;

  navLinks.innerHTML = `${links}<button onclick="logout()" class="btn btn-danger btn-small">Logout</button>`;
}

function showLandingUI() {
  navLinks.innerHTML = '';
}

async function renderPage(pageName) {
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
    page.classList.add('hidden');
  });

  const targetPage = document.getElementById(pageName);
  if (!targetPage) return;

  targetPage.classList.remove('hidden');
  targetPage.classList.add('active');
  highlightNav(pageName);

  switch (pageName) {
    case 'dashboard': await renderDashboard(); break;
    case 'events': await renderEvents(); break;
    case 'portfolio': await renderPortfolio(); break;
    case 'myaccount': await renderMyAccount(); break;
    case 'clubDashboard': await renderClubDashboard(); break;
    case 'createEvent': renderCreateEventPage(); break;
    case 'facultyDashboard': await renderFacultyDashboard(); break;
    case 'eventDetailsPage': break; // handled directly inside showEventDetails
    case 'approvals': await renderApprovalsPage(); break;
  }
}

function highlightNav(pageName) {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.page === pageName);
  });
}

async function checkNotifications() {
  if (!currentUser || currentUser.role !== 'student') return;
  try {
    const res = await fetch(`http://127.0.0.1:8000/api/notifications/${currentUser.username}/`);
    const data = await res.json();
    if (data.status === "success" && data.notifications.length > 0) {
      (data.notifications || []).forEach(msg => showToast(msg, "error"));
    }
  } catch (err) { console.error(err); }
}

async function renderDashboard() {
  if (!currentUser || currentUser.role !== 'student') {
    renderPage(getDefaultPageForRole(currentUser?.role || 'student'));
    return;
  }
  checkNotifications();
  const approvedEvents = await getApprovedEvents();
  welcomeUser.textContent = currentUser.name || currentUser.username;
  dashboardIntro.textContent = 'Explore approved events, manage your registrations, and build your student portfolio.';

  aboutSection.innerHTML = `
    <div class="about-card">
      <h2>Welcome back, ${currentUser.name || currentUser.username}!</h2>
      <p>${currentUser.department} | ${currentUser.year} | ${(currentUser.registeredEvents || []).length} events registered</p>
    </div>
  `;

  featuresGrid.innerHTML = `
    <div class="feature-card"><div class="feature-icon">🔍</div><h3>Discover Events</h3><p>See only faculty-approved events ready for student participation.</p></div>
    <div class="feature-card"><div class="feature-icon">📊</div><h3>Track Registrations</h3><p>Keep your existing event registration flow and monitor your commitments.</p></div>
    <div class="feature-card"><div class="feature-icon">👤</div><h3>Build Portfolio</h3><p>Showcase event participation, skills, and project highlights.</p></div>
  `;

  upcomingGrid.innerHTML = approvedEvents.slice(0, 3).map(event => `
    <div class="event-card preview-card">
      <span class="status-badge status-approved">Approved</span>
      <h3>${event.name}</h3>
      <div class="event-date">${formatDisplayDate(event.date)}</div>
      <p>${event.venue}</p>
      <div class="card-actions">
        <button onclick="renderPage('events')" class="btn btn-primary btn-small">View All</button>
      </div>
    </div>
  `).join('') || getEmptyState('No approved events yet. Faculty approvals will appear here.');

  quickActions.innerHTML = `
    <button onclick="renderPage('events')" class="btn btn-primary btn-large">Find Events</button>
    <button onclick="renderPage('myaccount')" class="btn btn-secondary btn-large">My Registrations</button>
  `;
}

async function renderEvents() {
  if (!currentUser || currentUser.role !== 'student') {
    renderPage(getDefaultPageForRole(currentUser?.role || 'student'));
    return;
  }
  const approvedEvents = await getApprovedEvents();
  eventsGrid.innerHTML = approvedEvents.map(event => {
    const isRegistered = isUserRegistered(event.id);
    return `
      <div class="event-card">
        <span class="status-badge status-approved">Approved</span>
        <h3>${event.name}</h3>
        <div class="event-date">📅 ${formatDisplayDate(event.date)}</div>
        <p><strong>Venue:</strong> ${event.venue}</p>
        <p>${event.description}</p>
        <div class="card-actions">
          <button onclick="showEventDetails(${event.id})" class="btn btn-secondary btn-small">Details</button>
          <button onclick="toggleRegistration(${event.id})" class="btn ${isRegistered ? 'btn-unenroll' : 'btn-success'} btn-small">
            ${isRegistered ? 'Cancel Registration' : 'Register'}
          </button>
        </div>
      </div>
    `;
  }).join('') || getEmptyState('No approved events available yet.');
}

async function renderClubDashboard() {
  if (!currentUser || currentUser.role !== 'club') {
    renderPage(getDefaultPageForRole(currentUser?.role || 'student'));
    return;
  }
  const events = await getEvents();
  const clubEvents = events.filter(event => event.createdBy === currentUser.username);
  const counts = {
    total: clubEvents.length,
    pending: clubEvents.filter(e => e.status === 'pending').length,
    approved: clubEvents.filter(e => e.status === 'approved').length,
    rejected: clubEvents.filter(e => e.status === 'rejected').length
  };

  clubSummaryCards.innerHTML = `
    <div class="summary-card"><h3>${counts.total}</h3><p>Total Requests</p></div>
    <div class="summary-card"><h3>${counts.pending}</h3><p>Pending</p></div>
    <div class="summary-card"><h3>${counts.approved}</h3><p>Approved</p></div>
    <div class="summary-card"><h3>${counts.rejected}</h3><p>Rejected</p></div>
  `;

  clubEventsGrid.innerHTML = clubEvents.map(event => `
    <div class="event-card">
      <span class="status-badge status-${event.status}">${capitalize(event.status)}</span>
      <h3>${event.name}</h3>
      <div class="event-date">📅 ${formatDisplayDate(event.date)}</div>
      <p><strong>Venue:</strong> ${event.venue}</p>
      <p>${event.description}</p>
      <p class="meta-row">Requested by @${event.createdBy}</p>
      ${event.status === 'rejected' && event.facultyComment ? `<div class="faculty-comment"><strong>Faculty Comment:</strong> ${event.facultyComment}</div>` : ''}
    </div>
  `).join('') || getEmptyState('No event requests yet. Create an event to start the approval flow.');

  const organizerEventsSection = document.getElementById('organizerEventsSection');
  const organizerApprovedGrid = document.getElementById('organizerApprovedGrid');

  if (organizerEventsSection && organizerApprovedGrid) {
    const approvedEvents = clubEvents.filter(e => e.status === 'approved');
    if (approvedEvents.length > 0) {
      organizerApprovedGrid.innerHTML = approvedEvents.map(event => `
        <div class="event-card" style="cursor: pointer; border: 1px solid var(--primary-color);" onclick="viewRegistrations(${event.id}, '${event.name.replace(/'/g, "\\'")}')">
          <span class="status-badge status-approved">Approved</span>
          <h3>${event.name}</h3>
          <div class="event-date">📅 ${formatDisplayDate(event.date)}</div>
          <p style="color: var(--primary-color); margin-top: 1rem; font-weight: 500;">👁 View Registrations</p>
        </div>
      `).join('');
    } else {
      organizerApprovedGrid.innerHTML = getEmptyState('No approved events yet.');
    }
  }

  if (liveEventsInterval) { clearInterval(liveEventsInterval); }
  fetchLiveEvents();
  liveEventsInterval = setInterval(fetchLiveEvents, 10000);
}

function fetchLiveEvents() {
  fetch("http://127.0.0.1:8000/api/live-events/")
    .then(res => res.json())
    .then(data => {
      const liveEventsGrid = document.getElementById("liveEventsGrid");
      if(liveEventsGrid) {
        if(data.events && data.events.length > 0) {
          liveEventsGrid.innerHTML = data.events.map(event => `
            <div class="event-card" style="border: 2px solid #28a745; cursor: pointer;">
              <span class="status-badge status-approved" style="background:#28a745;">LIVE NOW</span>
              <h3>${event.name}</h3>
              <p><strong>Venue:</strong> ${event.venue}</p>
              <button class="btn btn-primary full-width" style="margin-top:1rem;" onclick="openQRScanner(${event.id})">Scan QR</button>
              <button class="btn btn-secondary full-width" style="margin-top:0.5rem;" onclick="viewAttendance(${event.id}, '${event.name.replace(/'/g, "\\'")}')">View Entries / Attendance</button>
            </div>
          `).join('');
        } else {
          liveEventsGrid.innerHTML = getEmptyState("No live events right now.");
        }
      }
    }).catch(err => console.error("Failed to load live events", err));
}

function renderCreateEventPage() {
  if (!currentUser || currentUser.role !== 'club') {
    renderPage(getDefaultPageForRole(currentUser?.role || 'student'));
    return;
  }
  createEventForm.reset();
}

async function renderFacultyDashboard() {
  if (!currentUser || currentUser.role !== 'faculty') {
    renderPage(getDefaultPageForRole(currentUser?.role || 'student'));
    return;
  }
  const approvedEvents = await getApprovedEvents();
  facultyApprovedGrid.innerHTML = approvedEvents.map(event => `
    <div class="event-card">
      <span class="status-badge status-approved">Approved</span>
      <h3>${event.name}</h3>
      <div class="event-date">📅 ${formatDisplayDate(event.date)}</div>
      <p><strong>Venue:</strong> ${event.venue}</p>
      <p>${event.description}</p>
      <p class="meta-row">Created by @${event.createdBy}</p>
    </div>
  `).join('') || getEmptyState('No approved events yet.');
}

async function renderApprovalsPage() {
  if (!currentUser || currentUser.role !== 'faculty') {
    renderPage(getDefaultPageForRole(currentUser?.role || 'student'));
    return;
  }
  const events = await getEvents();
  const pendingEvents = events.filter(event => event.status === 'pending');
  pendingApprovalsGrid.innerHTML = pendingEvents.map(event => `
    <div class="event-card">
      <span class="status-badge status-pending">Pending Approval</span>
      <h3>${event.name}</h3>
      <div class="event-date">📅 ${formatDisplayDate(event.date)}</div>
      <p><strong>Venue:</strong> ${event.venue}</p>
      <p>${event.description}</p>
      <p class="meta-row">Requested by @${event.createdBy}</p>
      <div class="card-actions">
        <button onclick="approveEvent(${event.id})" class="btn btn-success btn-small">Approve</button>
        <button onclick="toggleRejectBox(${event.id})" class="btn btn-danger btn-small">Reject</button>
      </div>
      <div id="rejectBox-${event.id}" class="rejection-box">
        <textarea id="rejectReason-${event.id}" placeholder="Add rejection reason"></textarea>
        <button onclick="rejectEvent(${event.id})" class="btn btn-warning btn-small">Submit Reason</button>
      </div>
    </div>
  `).join('') || getEmptyState('No pending approval requests right now.');
}

async function renderPortfolio() {
  if (!currentUser || currentUser.role !== 'student') {
    renderPage(getDefaultPageForRole(currentUser?.role || 'student'));
    return;
  }
  const displayName = currentUser.name || currentUser.username;
  const skills = currentUser.skills?.length ? currentUser.skills : ['Teamwork', 'Event Participation'];
  const projects = currentUser.projects?.length ? currentUser.projects : [{ name: 'Student Portfolio', description: 'Add your projects here as you participate in campus events.' }];
  profileHeader.innerHTML = `
    <div class="profile-avatar">${displayName.charAt(0).toUpperCase()}</div>
    <div class="profile-info"><h1>${displayName}</h1><p class="profile-meta">${currentUser.department} | ${currentUser.year}</p><button class="btn btn-secondary btn-small" type="button">Share Profile</button></div>
  `;
  statsSection.innerHTML = `
    <div class="stats-grid">
      ${statsData.map(stat => `<div class="stat-card"><div class="stat-value">${stat.value}</div><div class="stat-label">${stat.label}</div></div>`).join('')}
      <div class="stat-card"><div class="stat-value">${(currentUser.registeredEvents || []).length}</div><div class="stat-label">Registered Events</div></div>
    </div>
  `;
  participationSection.innerHTML = `
    <div class="section-header"><h2>Registered Events (${(currentUser.registeredEvents || []).length})</h2></div>
    <div class="participation-list">
      ${(currentUser.registeredEvents || []).map(event => `
        <div class="participation-item"><div><h4>${event.name}</h4><p class="participation-meta">${event.date} • ${event.role} • ${event.status}</p></div>
        <div class="participation-badges"><span class="role-badge">Participant</span><span class="achievement-badge">Registered</span>
        ${event.qr_token ? `<button class="btn btn-secondary btn-small" style="margin-left:10px;" onclick="showQR('${event.id}', '${event.qr_token}', '${event.name.replace(/'/g, "\\'")}')">View QR</button>` : ''}
        </div></div>`).join('') || '<div class="empty-state">No registered events yet.</div>'}
    </div>
  `;
  streakSection.innerHTML = `
    <div class="streak-header"><h3>Event Streak</h3><p class="streak-stats">Stay active across upcoming campus activities.</p></div>
    <div class="streak-grid">${streakDays.map(day => `<div class="streak-day ${day}"></div>`).join('')}</div>
  `;
  skillsCard.innerHTML = `<h3>Skills</h3><div class="skills-tags">${skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}</div>`;
  projectsList.innerHTML = projects.map(project => `<div class="project-item"><h4>${project.name}</h4><p>${project.description}</p></div>`).join('');
}

async function renderMyAccount() {
  const events = await getEvents();
  const roleSummary = {
    student: `${(currentUser.registeredEvents || []).length} registered events`,
    club: `${events.filter(event => event.createdBy === currentUser.username).length} submitted events`,
    faculty: `${events.filter(event => event.status === 'approved').length} approved events`
  };
  myaccountContent.innerHTML = `
    <div class="myaccount-simple">
      <div class="page-header"><h1>My Account</h1><p>Review your profile details and current access level.</p></div>
      <div class="myaccount-grid">
        <div class="account-card">
          <h2>Profile Information</h2>
          <div class="account-row"><span>Name</span><strong>${currentUser.name || currentUser.username}</strong></div>
          <div class="account-row"><span>Username</span><strong>@${currentUser.username}</strong></div>
          <div class="account-row"><span>Role</span><strong>${ROLE_LABELS[currentUser.role]}</strong></div>
          <div class="account-row"><span>Department</span><strong>${currentUser.department || 'N/A'}</strong></div>
          <div class="account-row"><span>Year / Level</span><strong>${currentUser.year || 'N/A'}</strong></div>
        </div>
        <div class="account-card">
          <h2>Access Summary</h2>
          <div class="account-row"><span>Email</span><strong>${currentUser.email || 'Not added'}</strong></div>
          <div class="account-row"><span>ID</span><strong>${currentUser.rollNo || 'Not added'}</strong></div>
          <div class="account-row"><span>Current Activity</span><strong>${roleSummary[currentUser.role]}</strong></div>
          <div class="account-row"><span>Selected Role</span><strong>${ROLE_LABELS[getSelectedRole() || currentUser.role]}</strong></div>
        </div>
      </div>
    </div>
  `;
}

function handleCreateEvent(event) {
  event.preventDefault();
  if (!currentUser || currentUser.role !== 'club') return;

  const title = document.getElementById('eventName').value.trim();
  const date = document.getElementById('eventDate').value;
  const venue = document.getElementById('eventVenue').value.trim();
  const startTime = document.getElementById('eventStartTime').value;
  const endTime = document.getElementById('eventEndTime').value;
  const maxParticipants = document.getElementById('eventMaxParticipants').value;
  const description = document.getElementById('eventDescription').value.trim();

  const isTeamEvent = document.getElementById('isTeamEvent') ? document.getElementById('isTeamEvent').checked : false;
  const teamSize = document.getElementById('eventTeamSize') ? document.getElementById('eventTeamSize').value : "";

  if (!title || !date || !venue || !description) {
    showToast('Please complete all required event fields.', "error");
    return;
  }

  fetch("http://127.0.0.1:8000/api/create-event/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, description, date, venue, startTime, endTime, maxParticipants, isTeamEvent, teamSize, created_by: currentUser.username })
  })
  .then(res => res.json())
  .then(() => {
    showToast("Event Created ✅", "success");
    createEventForm.reset();
    renderPage("clubDashboard");
    fetchLiveEvents();
  })
  .catch(err => console.error("Error formatting request:", err));
}

async function showEventDetails(eventId) {
  if (currentUser && currentUser.role === 'student' && currentUser.username) {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/user-registrations/${currentUser.username}/`);
      const data = await res.json();
      if (data.status === "success" && data.registeredEvents) {
        currentUser.registeredEvents = data.registeredEvents;
        localStorage.setItem("currentUser", JSON.stringify(currentUser));
      }
    } catch (e) {
      console.error("Failed to fetch fresh user registrations:", e);
    }
  }

  const events = await getEvents();
  const event = events.find(entry => entry.id === eventId && entry.status === 'approved');
  if (!event) return;

  renderPage('eventDetailsPage');
  
  // Back button functionality
  const backBtn = document.getElementById('backToEvents');
  const actionContainer = document.getElementById('eventDetailsActionContainer');
  if (backBtn) {
    backBtn.onclick = () => {
      // Go back to the dashboard or events page depending on previous logic. 'events' is a safe default.
      renderPage('events');
      if (window.pollingInterval) clearInterval(window.pollingInterval);
    };
  }
  
  // Registration Action Logic
  actionContainer.innerHTML = '';
  if (currentUser && currentUser.role === 'student' && !currentUser.registeredEvents?.find(e => e.id === eventId)) {
    const actionBtn = document.createElement('button');
    actionBtn.className = 'btn btn-primary btn-small';
    actionBtn.textContent = 'Register';
    actionBtn.onclick = () => toggleRegistration(eventId);
    actionContainer.appendChild(actionBtn);
  } else if (currentUser && currentUser.role === 'student') {
    const statusLabel = document.createElement('span');
    statusLabel.className = 'status-badge status-approved';
    statusLabel.textContent = 'Registered';
    actionContainer.appendChild(statusLabel);
  }

  eventDetailsTitle.textContent = event.name;
  eventDetailsDate.textContent = formatDisplayDate(event.date);
  eventDetailsTime.textContent = event.time || 'To be announced';
  eventDetailsVenue.textContent = event.venue;
  eventDetailsEligibility.textContent = 'All eligible students';
  eventDetailsDesc.textContent = event.description;
  
  const qrContainer = document.getElementById('eventDetailsQRContainer');
  const qrCodeDiv = document.getElementById('eventDetailsQRCode');
  const odContainer = document.getElementById('odContainer');
  const downloadOdBtn = document.getElementById('downloadOdBtn');
  const statusText = document.getElementById('eventDetailsStatusText');

  if(qrContainer && qrCodeDiv) {
      qrContainer.style.display = 'none';
      qrCodeDiv.innerHTML = '';
      if(odContainer) odContainer.style.display = 'none';
      
      if(currentUser && currentUser.role === 'student' && currentUser.registeredEvents) {
          const reg = currentUser.registeredEvents.find(e => e.id === eventId);
          if (reg) {
              qrContainer.style.display = 'block';
              if (reg.status === 'confirmed' || reg.status === 'Confirmed') {
                  statusText.textContent = "✅ You are confirmed";
                  statusText.style.color = "#4caf50";
                  if (reg.qr_token) {
                      new QRCode(qrCodeDiv, { text: `${eventId}|${reg.qr_token}`, width: 150, height: 150 });
                  }
                  if (reg.entry_scanned && reg.attendance_scanned && odContainer) {
                      odContainer.style.display = 'block';
                      downloadOdBtn.href = `http://127.0.0.1:8000/api/download-od/${reg.reg_id}/`;
                  }
              } else {
                  statusText.textContent = "⏳ You are in waiting list";
                  statusText.style.color = "#ff9800";
              }
          }
      }
  }
  
  // Initialize Tabs
  initEventTabs(eventId, event);
}

// Global Poll tracking
window.pollingInterval = null;

function initEventTabs(eventId, event) {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  
  // Switch Tabs
  tabBtns.forEach(btn => {
    // Clone and replace to prevent duplicate listeners
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    
    newBtn.addEventListener('click', (e) => {
      tabBtns.forEach(b => { if(document.body.contains(b)) b.classList.remove('active') });
      tabContents.forEach(c => c.classList.remove('active'));
      
      const targetId = e.target.dataset.target;
      document.querySelectorAll('.tab-btn').forEach(b => {
         if(b.dataset.target === targetId) b.classList.add('active');
      });
      const targetDiv = document.getElementById(targetId);
      if (targetDiv) {
          targetDiv.classList.add('active');
          targetDiv.style.display = 'block';
      }
      
      // Hide others safely
      tabContents.forEach(c => {
        if(c.id !== targetId) c.style.display = 'none';
      });

      // Clear polling if leaving chat
      if (targetId !== 'tabChat' && window.pollingInterval) clearInterval(window.pollingInterval);

      // Trigger loads based on tab
      if (targetId === 'tabTeams' || targetId === 'tabTeammates') {
         loadEventTeams(eventId, event);
      } else if (targetId === 'tabChat') {
         loadChatInterface(eventId);
      }
    });
  });
  
  // Default to overview
  document.querySelector('[data-target="tabOverview"]')?.click();
}

function closeEventDetails() {
  eventDetailsModal.style.display = 'none';
}

function isUserRegistered(eventId) {
  return Boolean(currentUser?.registeredEvents?.some(event => event.id === eventId));
}

function performBaseRegistration(event) {
  const doRegister = () => {
    fetch("http://127.0.0.1:8000/api/register-event/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId: event.id, username: currentUser.username })
    }).then(res => res.json()).then(data => {
      if (data.status === "success") {
        currentUser.registeredEvents.push({ id: event.id, name: event.name, date: formatDisplayDate(event.date), role: 'Participant', status: data.registration_status, qr_token: data.qr_token, reg_id: data.reg_id });
        localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser));
        if (data.registration_status === 'confirmed' || data.registration_status === 'Confirmed') {
          showQR(event.id, data.qr_token, event.name);
        } else {
          showToast("You have joined the waiting list.", "success");
        }
        renderEvents();
      }
    });
  };

  if (event.maxParticipants && event.confirmedCount >= event.maxParticipants) {
    showConfirm('Waiting List', 'This event has reached maximum capacity. Join Waiting List?', 'Join', doRegister);
  } else {
    doRegister();
  }
}

function continueWithSoloRegistration(event) {
  document.getElementById('teamRegChoiceModal').style.display = 'none';
  performBaseRegistration(event);
}

function openTeamSelectionFlow(event) {
  document.getElementById('teamRegChoiceModal').style.display = 'flex';
  
  document.getElementById('btnCreateTeamChoice').onclick = () => {
    document.getElementById('teamRegChoiceModal').style.display = 'none';
    document.getElementById('createTeamModal').style.display = 'flex';
    document.getElementById('submitCreateTeamBtn').onclick = () => {
       const tName = document.getElementById('newTeamName').value.trim();
       if(!tName) return showToast('Enter team name', "error");
       fetch("http://127.0.0.1:8000/api/create-team/", {
         method: "POST", headers:{"Content-Type":"application/json"},
         body: JSON.stringify({username: currentUser.username, event_id: event.id, team_name: tName})
       }).then(res=>res.json()).then(data=>{
         if(data.status==="success") {
           document.getElementById('createTeamModal').style.display = 'none';
           performBaseRegistration(event);
         } else { showToast(data.message || 'Error', "error"); }
       });
    };
  };

  document.getElementById('btnJoinTeamChoice').onclick = () => {
    document.getElementById('teamRegChoiceModal').style.display = 'none';
    openJoinTeamDiscovery(event.id);
  };

  document.getElementById('btnSoloChoice').onclick = () => {
    continueWithSoloRegistration(event);
  };
}

async function registerEvent(eventId) {
  if (!currentUser || currentUser.role !== 'student') { showToast('Please login as a student first.', "error"); return; }
  const events = await getEvents();
  const event = events.find(entry => entry.id === eventId && entry.status === 'approved');
  if (!event) { showToast('This event is not available for registration.', "error"); return; }
  if (isUserRegistered(eventId)) { showToast('Already registered!', "error"); return; }

  if (event.isTeamEvent) {
    openTeamSelectionFlow(event);
  } else {
    performBaseRegistration(event);
  }
}

async function unregisterEvent(eventId) {
  if (!currentUser || currentUser.role !== 'student') return;
  const eventName = currentUser.registeredEvents.find(event => event.id === eventId)?.name || 'Event';
  
  fetch("http://127.0.0.1:8000/api/unregister-event/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eventId: eventId, username: currentUser.username })
  }).then(res => res.json()).then(data => {
    if (data.status === "success") {
      currentUser.registeredEvents = currentUser.registeredEvents.filter(event => event.id !== eventId);
      localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser));
      showToast(`Cancelled registration for "${eventName}"`, "success");
      renderEvents();
    }
  });
}

function toggleRegistration(eventId) {
  if (isUserRegistered(eventId)) { unregisterEvent(eventId); } else { registerEvent(eventId); }
}

function approveEvent(eventId) {
  fetch("http://127.0.0.1:8000/api/approve-event/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: eventId })
  }).then(() => { renderApprovalsPage(); renderFacultyDashboard(); });
}

function toggleRejectBox(eventId) {
  const rejectBox = document.getElementById(`rejectBox-${eventId}`);
  rejectBox?.classList.toggle('active');
}

function rejectEvent(eventId) {
  const textarea = document.getElementById(`rejectReason-${eventId}`);
  const reason = textarea?.value.trim();
  if (!reason) { showToast('Please add a rejection reason.', "error"); return; }
  fetch("http://127.0.0.1:8000/api/reject-event/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: eventId, reason: reason })
  }).then(() => { renderApprovalsPage(); renderFacultyDashboard(); });
}

function logout() {
  currentUser = null;
  localStorage.removeItem(STORAGE_KEYS.currentUser);
  localStorage.removeItem(STORAGE_KEYS.selectedRole);
  showLandingUI();
  renderPage('landing');
}

function ensureUserShape(user) {
  return {
    ...user,
    role: user.role || 'student',
    name: user.name || user.fullName || user.username,
    department: user.department || user.dept || 'General',
    year: user.year || 'N/A',
    rollNo: user.rollNo || '',
    email: user.email || '',
    registeredEvents: Array.isArray(user.registeredEvents) ? user.registeredEvents : [],
    skills: Array.isArray(user.skills) ? user.skills : [],
    projects: Array.isArray(user.projects) ? user.projects : []
  };
}

async function getEvents() {
  try {
    const res = await fetch("http://127.0.0.1:8000/api/events/");
    const data = await res.json();
    return data.events || [];
  } catch (err) {
    console.error("Error fetching events:", err);
    return [];
  }
}

async function getApprovedEvents() {
  const events = await getEvents();
  return events.filter(e => e.status === "approved");
}

function getDefaultPageForRole(role) {
  if (role === 'club') return 'clubDashboard';
  if (role === 'faculty') return 'facultyDashboard';
  return 'dashboard';
}

function setSubmitLoading(label) {
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<span class="loading-spinner"></span>${label}`;
}

function resetSubmitButton() {
  submitBtn.disabled = false;
  submitBtn.textContent = isLoginMode ? 'Login' : 'Sign Up';
}

function togglePassword(targetId) {
  const input = document.getElementById(targetId);
  if (!input) return;
  input.type = input.type === 'password' ? 'text' : 'password';
}

function formatDisplayDate(dateString) {
  if (!dateString) return 'TBA';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getEmptyState(message) {
  return `<div class="empty-state">${message}</div>`;
}

function viewRegistrations(eventId, eventName) {
  const registrationsModal = document.getElementById('eventRegistrationsModal');
  const registrationsTitle = document.getElementById('registrationsTitle');
  const tableBody = document.getElementById('registrationsTableBody');
  
  if (!registrationsModal || !tableBody) return;

  registrationsTitle.textContent = `Registrations List: ${eventName}`;
  registrationsModal.style.display = 'flex';
  tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 1rem;">Loading...</td></tr>`;

  fetch(`http://127.0.0.1:8000/api/registrations/${eventId}/`)
    .then(res => res.json())
    .then(data => {
      if (data.status === 'success' && data.registrations.length > 0) {
        tableBody.innerHTML = data.registrations.map((reg, index) => `
          <tr style="border-bottom: 1px solid var(--border-color); color: var(--text-color);">
            <td style="padding: 1rem;">${index + 1}</td>
            <td style="padding: 1rem;">${reg.participantName}</td>
            <td style="padding: 1rem;">${reg.contact}</td>
            <td style="padding: 1rem;">${reg.registerNumber}</td>
            <td style="padding: 1rem;">${reg.department}</td>
            <td style="padding: 1rem;">${reg.academicYear}</td>
          </tr>
        `).join('');
      } else {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 1rem;">No registrations yet.</td></tr>`;
      }
    })
    .catch(err => {
      console.error('Error fetching registrations:', err);
      tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: red; padding: 1rem;">Failed to load registrations.</td></tr>`;
    });
}

window.renderPage = renderPage;
window.logout = logout;
window.showEventDetails = showEventDetails;
window.toggleRegistration = toggleRegistration;
window.approveEvent = approveEvent;
window.rejectEvent = rejectEvent;
window.toggleRejectBox = toggleRejectBox;
window.handleCreateEvent = handleCreateEvent;
window.viewRegistrations = viewRegistrations;
window.showQR = showQR;
window.openQRScanner = openQRScanner;
window.closeQRScanner = closeQRScanner;
window.viewAttendance = viewAttendance;

function showQR(eventId, qrToken, eventName) {
  const qrData = `${eventId}|${qrToken}`;
  const qrContainer = document.createElement('div');
  qrContainer.innerHTML = `
    <div style="position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(0,0,0,0.8); z-index:9999; display:flex; flex-direction:column; align-items:center; justify-content:center; color:white;">
      <h2>Registration Confirmed!</h2>
      <p style="margin-bottom: 20px;">Save this QR code for entry: ${eventName}</p>
      <div id="qrCodeWrapper" style="background:white; padding:20px; border-radius:10px; margin:20px 0;"></div>
      <button onclick="this.parentElement.parentElement.remove()" class="btn btn-primary" style="margin-top:20px;">Close</button>
    </div>
  `;
  document.body.appendChild(qrContainer);
  
  new QRCode(document.getElementById("qrCodeWrapper"), {
    text: qrData,
    width: 200,
    height: 200
  });
}

let html5QrcodeScanner;

function openQRScanner(eventId) {
    const scannerModal = document.getElementById('qrScannerModal');
    if(!scannerModal) return;
    scannerModal.style.display = 'flex';
    document.getElementById('qr-result').style.display = 'none';
    
    html5QrcodeScanner = new Html5Qrcode("qr-reader");
    html5QrcodeScanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: 250 },
        (decodedText) => {
            html5QrcodeScanner.stop().then(() => {
                handleScanResult(decodedText, eventId);
            });
        },
        (error) => {}
    ).catch(err => {
        showToast("Camera error: " + err, "error");
    });
}

function closeQRScanner() {
    const scannerModal = document.getElementById('qrScannerModal');
    if(scannerModal) scannerModal.style.display = 'none';
    if(html5QrcodeScanner) {
        html5QrcodeScanner.stop().catch(e => console.error(e));
        html5QrcodeScanner = null;
    }
}

if(document.getElementById('closeScannerModal')) {
    document.getElementById('closeScannerModal').addEventListener('click', closeQRScanner);
}

function handleScanResult(scannedText, expectedEventId) {
    const parts = scannedText.split("|");
    if(parts.length !== 2) {
       showScanStatus("Invalid QR", false);
       return;
    }
    const [eventId, token] = parts;
    if(eventId != expectedEventId) {
       showScanStatus("Invalid QR", false);
       return;
    }

    fetch("http://127.0.0.1:8000/api/verify-qr/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qr_token: token, event_id: eventId })
    })
    .then(res => res.json())
    .then(data => {
        if(data.status === "success") {
            showScanStatus(`${data.message}`, true);
        } else {
            showScanStatus(`${data.message}`, false);
        }
    })
    .catch(err => {
        showScanStatus("Verification failed", false);
    });
}

function showScanStatus(message, isSuccess) {
    const resultDiv = document.getElementById('qr-result');
    resultDiv.style.display = 'block';
    resultDiv.style.backgroundColor = isSuccess ? '#d4edda' : '#f8d7da';
    resultDiv.style.color = isSuccess ? '#155724' : '#721c24';
    resultDiv.innerText = message;
}

function viewAttendance(eventId, eventName) {
    const modal = document.getElementById('attendanceModal');
    if(modal) {
        modal.style.display = 'flex';
        document.getElementById('attendanceModalTitle').innerText = `Entries & Attendance: ${eventName}`;
        const listContainer = document.getElementById('attendanceList');
        listContainer.innerHTML = 'Loading...';
        
        fetch(`http://127.0.0.1:8000/api/event-participants/${eventId}/`)
        .then(res => res.json())
        .then(data => {
            if(data.participants && data.participants.length > 0) {
                listContainer.innerHTML = (data.participants || []).map(p => {
                    let statusHtml = '';
                    if(!p.entry_scanned) {
                        statusHtml = '<span style="color: #f44336; font-weight: bold;">❌ Not Entered</span>';
                    } else if(p.entry_scanned && !p.attendance_scanned) {
                        statusHtml = '<span style="color: #ffeb3b; font-weight: bold;">🟡 Entered (Attendance Pending)</span>';
                    } else {
                        statusHtml = '<span style="color: #4caf50; font-weight: bold;">✅ Attendance Completed</span>';
                    }
                    return `<div style="background: var(--bg-surface); border: 1px solid var(--border-color); padding: 10px 15px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center;">
                        <strong style="color: var(--text-color);">👤 ${p.name}</strong>
                        <div>${statusHtml}</div>
                    </div>`;
                }).join('');
            } else {
                listContainer.innerHTML = getEmptyState('No registered participants yet.');
            }
        }).catch(err => {
            listContainer.innerHTML = '<span style="color: #f44336;">Error fetching participants.</span>';
        });
    }
}

if(document.getElementById('closeAttendanceModal')) {
    document.getElementById('closeAttendanceModal').addEventListener('click', () => {
        document.getElementById('attendanceModal').style.display = 'none';
    });
}

function openJoinTeamDiscovery(eventId) {
  const modal = document.getElementById('joinTeamModal');
  modal.style.display = 'flex';
  const teamsList = document.getElementById('availableTeamsList');
  const soloList = document.getElementById('availableSoloList');
  teamsList.innerHTML = 'Loading...';
  soloList.innerHTML = 'Loading...';

  fetch(`http://127.0.0.1:8000/api/event-teams/${eventId}/`)
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        if (data.teams.length === 0) {
          teamsList.innerHTML = '<p>No teams available.</p>';
        } else {
          teamsList.innerHTML = (data.teams || []).map(t => {
            const isFull = t.accepted_count >= t.max;
            return `
              <div style="border: 1px solid var(--border-color); padding: 10px; border-radius: 8px;">
                <h4 style="margin: 0; margin-bottom: 5px;">${t.name} (Lead by @${t.leader})</h4>
                <p style="margin: 0; font-size: 0.9em; color: var(--text-muted);">${t.accepted_count}/${t.max} Members</p>
                <button class="btn btn-secondary btn-small" style="margin-top: 10px;" 
                        onclick="requestJoinTeam(${t.id})" ${isFull ? 'disabled' : ''}>
                  ${isFull ? 'Team Full' : 'Request to Join'}
                </button>
              </div>
            `;
          }).join('');
        }

        if (data.available_participants.length === 0) {
          soloList.innerHTML = '<p>No available solo participants.</p>';
        } else {
          soloList.innerHTML = (data.available_participants || []).map(p => {
            return `
              <div style="border: 1px solid var(--border-color); padding: 10px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <h4 style="margin: 0; margin-bottom: 5px;">${p.name || p.username}</h4>
                  <p style="margin: 0; font-size: 0.85em; color: var(--text-muted); cursor: pointer;" onclick="showProfile('${p.username}')">👁 View Profile</p>
                </div>
                <button class="btn btn-primary btn-small" onclick="openChat('${p.username}')">Message</button>
              </div>
            `;
          }).join('');
        }
      }
    });
}

function requestJoinTeam(teamId) {
  fetch("http://127.0.0.1:8000/api/join-team-request/", {
    method: "POST", headers:{"Content-Type":"application/json"},
    body: JSON.stringify({username: currentUser.username, team_id: teamId})
  }).then(res=>res.json()).then(data=>{
    if(data.status==="success") {
      showToast("Join request sent to the team leader!", "success");
    } else {
      showToast(data.message || "Failed to send request.", "error");
    }
  });
}

function showProfile(username) {
  fetch(`http://127.0.0.1:8000/api/user-profile/${username}/`)
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        document.getElementById('profileViewName').textContent = data.name || data.username;
        document.getElementById('profileViewUsername').textContent = data.username;
        document.getElementById('profileViewBio').textContent = data.bio || 'No bio provided.';
        const skillsDiv = document.getElementById('profileViewSkills');
        if (data.skills && data.skills.length > 0) {
          skillsDiv.innerHTML = data.skills.map(s => `<span class="skill-tag">${s}</span>`).join('');
        } else {
          skillsDiv.innerHTML = '<span style="color:var(--text-muted); font-size:0.9em;">No skills listed.</span>';
        }
        document.getElementById('profileViewModal').style.display = 'flex';
      }
    });
}

let currentChatTarget = null;
let currentChatTeam = null;

function openChat(username, teamId = null) {
  currentChatTarget = username;
  currentChatTeam = teamId;
  document.getElementById('chatTitle').textContent = `Chat with @${username}`;
  document.getElementById('chatModal').style.display = 'flex';
  loadChatMessages();
}

function loadChatMessages() {
  if (!currentChatTarget) return;
  fetch(`http://127.0.0.1:8000/api/messages/${currentUser.username}/${currentChatTarget}/`)
    .then(res => res.json())
    .then(data => {
      const msgsDiv = document.getElementById('chatMessages');
      if (data.status === "success") {
        msgsDiv.innerHTML = (data.messages || []).map(m => {
          const isMe = m.sender === currentUser.username;
          const bubbleClass = isMe ? 'chat-bubble-sent' : 'chat-bubble-received';
          return `
            <div class="chat-bubble ${bubbleClass}">
              <div class="chat-bubble-meta"><span>@${m.sender}</span> <span>${m.timestamp}</span></div>
              <div>${m.content}</div>
            </div>
          `;
        }).join('');
        msgsDiv.scrollTop = msgsDiv.scrollHeight;
      }
    });
}

document.getElementById('sendChatBtn')?.addEventListener('click', () => {
  const input = document.getElementById('chatInputMessage');
  const content = input.value.trim();
  if(!content || (!currentChatTarget && !currentChatTeam)) return;
  
  fetch("http://127.0.0.1:8000/api/send-message/", {
    method: "POST", headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      sender: currentUser.username, 
      receiver: currentChatTarget, 
      team_id: currentChatTeam, 
      content: content
    })
  }).then(res=>res.json()).then(data=>{
    if(data.status==="success") {
      input.value = '';
      loadChatMessages();
    }
  });
});

// Setup Modal Close Handlers
document.addEventListener('click', event => {
  if (event.target.id === 'closeTeamChoice' || event.target.id === 'teamRegChoiceModal') document.getElementById('teamRegChoiceModal').style.display = 'none';
  if (event.target.id === 'closeCreateTeam' || event.target.id === 'createTeamModal') document.getElementById('createTeamModal').style.display = 'none';
  if (event.target.id === 'closeJoinTeam' || event.target.id === 'joinTeamModal') document.getElementById('joinTeamModal').style.display = 'none';
  if (event.target.id === 'closeProfileView' || event.target.id === 'profileViewModal') document.getElementById('profileViewModal').style.display = 'none';
  if (event.target.id === 'closeChat' || event.target.id === 'chatModal') document.getElementById('chatModal').style.display = 'none';
});

// =====================================
// NEW Full Page Event Details Logic
// =====================================
let currentEventTeamsData = null;
let chatSelection = { type: null, target: null, teamId: null, title: "" };

function loadEventTeams(eventId, event) {
  const teamsList = document.getElementById("eventTeamsLayout");
  const soloList = document.getElementById("eventTeammatesLayout");
  const inbox = document.getElementById("teamJoinRequestsList");
  const inboxContainer = document.getElementById("teamJoinRequestsSection");
  
  teamsList.innerHTML = "<p>Loading teams...</p>";
  soloList.innerHTML = "<p>Loading participants...</p>";
  
  fetch(`http://127.0.0.1:8000/api/event-teams/${eventId}/`)
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        currentEventTeamsData = data;
        
        // Extract all unique skills for select toggles
        const allSkills = new Set();
        (data.available_participants || []).forEach(p => { (p.skills || []).forEach(s => allSkills.add(s)); });
        const skillOpts = Array.from(allSkills).map(s => `<option value="${s.toLowerCase()}">${s}</option>`);
        document.getElementById("filterTeamsSkill").innerHTML = `<option value="">Filter by Skill ▼</option>` + skillOpts.join("");
        document.getElementById("filterTeammatesSkill").innerHTML = `<option value="">Filter by Skill ▼</option>` + skillOpts.join("");
        
        renderTeamsUI(data.teams);
        renderTeammatesUI(data.available_participants);
        
        // Display Organizer Inbox logic if currentUser is leader in any team
        const myTeam = data.teams.find(t => t.leader === currentUser.username);
        if (myTeam) {
           inboxContainer.style.display = "block";
           const pending = myTeam.members.filter(m => m.status === "pending" || m.status === "invited");
           if (pending.length === 0) {
              inbox.innerHTML = getEmptyState("No join requests or invites pending.");
           } else {
              inbox.innerHTML = pending.map(m => `
                <div style="background:var(--bg-surface); padding:10px; border-radius:8px; border:1px solid var(--border-color); display:flex; justify-content:space-between; align-items:center;">
                  <div><strong>@${m.username}</strong> <div style="font-size:0.8em; color:var(--text-muted);">${m.status.toUpperCase()}</div></div>
                  <div style="display:flex; gap:5px;">
                    ${m.status === "pending" ? `
                       <button class="btn btn-success btn-small" onclick="handleJoinReq(${m.request_id}, 'accept')">Accept</button>
                       <button class="btn btn-danger btn-small" onclick="handleJoinReq(${m.request_id}, 'reject')">Reject</button>
                    ` : `<button class="btn btn-secondary btn-small" disabled>Pending Reply...</button>`}
                  </div>
                </div>
              `).join("");
           }
        } else {
           inboxContainer.style.display = "none";
        }
      }
    });
}

function handleJoinReq(reqId, action) {
   fetch("http://127.0.0.1:8000/api/handle-join-request/", {
      method: "POST", headers: {"Content-Type":"application/json"},
      body: JSON.stringify({request_id: reqId, action})
   }).then(res=>res.json()).then(data=>{
      if(data.status==="success") {
         showToast("Action successful", "success");
         document.querySelector('[data-target="tabTeams"]')?.click();
      } else {
         showToast(data.message || "Failed.", "error");
      }
   });
}

function renderTeamsUI(teams) {
   const container = document.getElementById("eventTeamsLayout");
   if (!teams || teams.length === 0) {
     container.innerHTML = getEmptyState("No teams available currently.");
     return;
   }
   container.innerHTML = teams.map(t => {
      const isFull = t.accepted_count >= t.max;
      const isAcceptedMember = t.leader === currentUser.username || (t.members || []).some(m => m.username === currentUser.username && m.status === 'accepted');
      
      return `
         <div class="event-card preview-card" style="padding:15px;">
           <h3 style="margin-bottom:0.5rem; color:var(--brand-start);">${t.name}</h3>
           <p style="margin-bottom:0.5rem; color:var(--text-muted);">Lead: @${t.leader}</p>
           <p style="margin-bottom:1rem; font-weight:bold;">${t.accepted_count}/${t.max} Members</p>
           <div style="display:flex; gap:10px; border-top:1px solid var(--border-color); padding-top:10px;">
             <button class="btn btn-secondary btn-small" style="flex:1;" onclick="requestJoinTeam(${t.id})" ${isFull || isAcceptedMember ? 'disabled' : ''}>${isAcceptedMember ? 'Joined' : isFull ? 'Full' : 'Join Team'}</button>
             ${isAcceptedMember ? 
               `<button class="btn btn-primary btn-small" style="flex:1;" onclick="selectChat('team', ${t.id}, 'Team ${t.name}'); document.querySelector('[data-target=tabChat]').click();">Team Chat</button>`
               :
               `<button class="btn btn-primary btn-small" style="flex:1;" onclick="selectChat('user', '${t.leader}', '@${t.leader}'); document.querySelector('[data-target=tabChat]').click();">Chat Lead</button>`
             }
           </div>
         </div>
      `;
   }).join("");
}

function renderTeammatesUI(participants) {
   const container = document.getElementById("eventTeammatesLayout");
   if (!participants || participants.length === 0) {
     container.innerHTML = getEmptyState("No participants currently available.");
     return;
   }
   const myTeam = currentEventTeamsData?.teams?.find(t => t.leader === currentUser.username);
   
   container.innerHTML = participants.map(p => {
      return `
         <div class="event-card preview-card" style="padding:15px;">
           <div style="display:flex; justify-content:space-between;">
             <h3 style="color:var(--text-color); cursor:pointer;" onclick="showProfile('${p.username}')">👤 ${p.name || p.username}</h3>
           </div>
           <div class="skills-tags" style="margin-top:10px; margin-bottom:10px;">
             ${(p.skills||[]).map(s=>'<span class="skill-tag">'+s+'</span>').join('')}
           </div>
           <p style="margin-bottom:1rem; font-size:0.9em; color:var(--text-muted);">${p.bio || 'No bio available'}</p>
           <div style="display:flex; gap:10px; border-top:1px solid var(--border-color); padding-top:10px;">
             ${myTeam ? `<button class="btn btn-secondary btn-small" style="flex:1" onclick="inviteParticipant('${p.username}', ${myTeam.id})">Invite</button>` : ``}
             <button class="btn btn-primary btn-small" style="flex:1;" onclick="selectChat('user', '${p.username}', '@${p.username}'); document.querySelector('[data-target=tabChat]').click();">Chat</button>
           </div>
         </div>
      `;
   }).join("");
}

function inviteParticipant(username, teamId) {
   fetch("http://127.0.0.1:8000/api/join-team-request/", {
      method: "POST", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({username: username, team_id: teamId, type: "invite"})
   }).then(res=>res.json()).then(data=>{
      if(data.status==="success") showToast("Invite sent to "+username, "success");
      else showToast(data.message || "Invite failed", "error");
   });
}

function loadChatInterface(eventId) {
   const cvList = document.getElementById("chatConversationList");
   if (!currentEventTeamsData) {
       cvList.innerHTML = "<p>Data loading...</p>";
       return;
   }
   const teams = currentEventTeamsData.teams || [];
   const users = currentEventTeamsData.available_participants || [];
   const myAcceptedTeams = teams.filter(t => t.leader === currentUser.username || (t.members || []).some(m => m.username === currentUser.username && m.status === 'accepted'));
   
   let listHtml = '<div style="font-size:0.8em; color:var(--text-muted); margin-bottom:5px;">TEAMS</div>';
   if (myAcceptedTeams.length === 0) listHtml += '<div style="font-size:0.8em; color:var(--text-muted); font-style:italic;">No active teams</div>';
   myAcceptedTeams.forEach(t => {
       listHtml += `<div class="chat-conversation-item" onclick="selectChat('team', ${t.id}, 'Team ${t.name}')">💬 ${t.name}</div>`;
   });
   listHtml += '<div style="font-size:0.8em; color:var(--text-muted); margin-top:10px; margin-bottom:5px;">PARTICIPANTS / LEADS</div>';
   users.forEach(u => {
       listHtml += `<div class="chat-conversation-item" onclick="selectChat('user', '${u.username}', '@${u.username}')">👤 ${u.name||u.username}</div>`;
   });
   cvList.innerHTML = listHtml;
}

function selectChat(type, targetVar, title) {
   chatSelection.type = type;
   if(type === 'team') chatSelection.teamId = targetVar;
   else chatSelection.target = targetVar;
   chatSelection.title = title;
   
   document.getElementById("chatActiveTitle").textContent = title;
   document.getElementById("pageChatInput").disabled = false;
   document.getElementById("pageChatSendBtn").disabled = false;
   
   document.querySelectorAll(".chat-conversation-item").forEach(item => {
      item.classList.remove("active");
      if (item.textContent.includes(title) || item.textContent.includes(title.replace('Team ',''))) item.classList.add("active");
   });
   
   if (window.pollingInterval) clearInterval(window.pollingInterval);
   
   loadPageChatMessages();
   window.pollingInterval = setInterval(loadPageChatMessages, 3000);
}

function loadPageChatMessages() {
   if (!chatSelection.type) return;
   
   let url = "";
   if (chatSelection.type === 'team') url = `http://127.0.0.1:8000/api/team-messages/${chatSelection.teamId}/${currentUser.username}/`;
   else url = `http://127.0.0.1:8000/api/messages/${currentUser.username}/${chatSelection.target}/`;
   
   fetch(url).then(r=>r.json()).then(data=>{
      const msgsDiv = document.getElementById("pageChatMessages");
      if(data.status==="success") {
         const wasAtBottom = msgsDiv.scrollHeight - msgsDiv.clientHeight <= msgsDiv.scrollTop + 10;
         msgsDiv.innerHTML = (data.messages || []).map(m => {
            const isMe = m.sender === currentUser.username;
            const bCls = isMe ? "chat-bubble-sent" : "chat-bubble-received";
            return `
              <div class="chat-bubble ${bCls}">
                <div class="chat-bubble-meta"><span>@${m.sender}</span> <span>${m.timestamp}</span></div>
                <div>${m.content}</div>
              </div>
            `;
         }).join("");
         
         if(wasAtBottom || msgsDiv.scrollTop === 0) msgsDiv.scrollTop = msgsDiv.scrollHeight;
      }
   });
}

document.getElementById("pageChatSendBtn")?.addEventListener("click", () => {
    const input = document.getElementById("pageChatInput");
    const content = input.value.trim();
    if(!content || !chatSelection.type) return;
    input.value = "";
    
    fetch("http://127.0.0.1:8000/api/send-message/", {
        method: "POST", headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            sender: currentUser.username,
            receiver: chatSelection.type === "user" ? chatSelection.target : null,
            team_id: chatSelection.type === "team" ? chatSelection.teamId : null,
            content: content
        })
    }).then(r=>r.json()).then(data=>{
        if(data.status==="success") loadPageChatMessages();
    });
});

document.getElementById("searchTeams")?.addEventListener("input", (e) => {
    const q = e.target.value.toLowerCase();
    if(currentEventTeamsData) {
        renderTeamsUI(currentEventTeamsData.teams.filter(t => t.name.toLowerCase().includes(q)));
    }
});

document.getElementById("searchTeammates")?.addEventListener("input", (e) => {
    const q = e.target.value.toLowerCase();
    if(currentEventTeamsData) {
        renderTeammatesUI(currentEventTeamsData.available_participants.filter(p => (p.name||p.username).toLowerCase().includes(q)));
    }
});

document.getElementById("filterTeammatesSkill")?.addEventListener("change", (e) => {
    const q = e.target.value.toLowerCase();
    if(!q) { renderTeammatesUI(currentEventTeamsData.available_participants); return; }
    renderTeammatesUI(currentEventTeamsData.available_participants.filter(p => (p.skills||[]).some(s => s.toLowerCase() === q)));
});
