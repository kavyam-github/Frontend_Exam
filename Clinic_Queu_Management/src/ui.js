/* ─────────────────────────────────────────────────────
   UI Component Library – reusable interactive elements
   ───────────────────────────────────────────────────── */
import { getUser, clearSession } from './auth.js';
import { navigate } from './router.js';

export function renderSidebar(activeHash) {
  const user = getUser();
  if (!user) return '';

  const role = user.role.toLowerCase();
  
  const navItems = {
    admin: [
      { hash: '#admin/dashboard', icon: 'dashboard', label: 'Dashboard' },
      { hash: '#admin/users', icon: 'people', label: 'Manage Users' },
      { hash: '#admin/clinic', icon: 'local_hospital', label: 'Clinic Info' },
    ],
    patient: [
      { hash: '#patient/dashboard', icon: 'dashboard', label: 'Dashboard' },
      { hash: '#patient/book', icon: 'event', label: 'Book Appointment' },
      { hash: '#patient/prescriptions', icon: 'description', label: 'Prescriptions' },
      { hash: '#patient/reports', icon: 'assignment', label: 'Reports' },
    ],
    receptionist: [
      { hash: '#receptionist/queue', icon: 'queue', label: 'Daily Queue' },
    ],
    doctor: [
      { hash: '#doctor/queue', icon: 'pending_actions', label: "Today's Queue" },
    ]
  };

  const items = navItems[role] || [];

  return `
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-icon">
          <span class="material-icons-round">medical_services</span>
        </div>
        <div class="brand-text">
          <h2>ClinicFlow</h2>
          <span>${user.clinicCode || 'CMS'}</span>
        </div>
      </div>
      
      <nav class="sidebar-nav">
        <div class="nav-section">
          <p class="nav-section-title">Menu</p>
          ${items.map(item => `
            <div class="nav-item ${activeHash.startsWith(item.hash) ? 'active' : ''}" onclick="window.location.hash='${item.hash}'">
              <span class="material-icons-round">${item.icon}</span>
              <span>${item.label}</span>
            </div>
          `).join('')}
        </div>
      </nav>

      <div class="sidebar-footer">
        <div class="sidebar-user">
          <div class="user-avatar">${user.name.charAt(0).toUpperCase()}</div>
          <div class="user-info">
            <p class="name">${user.name}</p>
            <p class="role-badge">${user.role}</p>
          </div>
        </div>
      </div>
    </aside>
  `;
}

export function renderTopbar(title) {
  const user = getUser();
  return `
    <header class="topbar">
      <div class="topbar-left">
        <button class="sidebar-toggle" id="sidebar-toggle">
          <span class="material-icons-round">menu</span>
        </button>
        <h1>${title}</h1>
      </div>
      <div class="topbar-right">
        <div class="clinic-badge">
          <span class="material-icons-round">store</span>
          ${user?.clinicName || 'Clinic'}
        </div>
        <button class="btn-logout" id="logout-btn">
          <span class="material-icons-round">logout</span>
          Logout
        </button>
      </div>
    </header>
  `;
}

export function renderLayout(content, title, activeHash) {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="dashboard">
      ${renderSidebar(activeHash)}
      <main class="main-content">
        ${renderTopbar(title)}
        <div class="page-content" id="page-content">
          ${content}
        </div>
      </main>
      <div class="sidebar-overlay" id="sidebar-overlay"></div>
    </div>
  `;

  // Attach event listeners
  document.getElementById('logout-btn')?.addEventListener('click', () => {
    clearSession();
    navigate('#login');
  });

  const toggle = document.getElementById('sidebar-toggle');
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.getElementById('sidebar-overlay');

  toggle?.addEventListener('click', () => {
    sidebar?.classList.toggle('open');
    overlay?.classList.toggle('active');
  });

  overlay?.addEventListener('click', () => {
    sidebar?.classList.remove('open');
    overlay?.classList.remove('active');
  });
}

export function renderLoader() {
  return `
    <div class="page-loader">
      <div class="loader-dots">
        <span></span><span></span><span></span>
      </div>
    </div>
  `;
}

export function renderEmptyState(icon, title, text) {
  return `
    <div class="empty-state">
      <span class="material-icons-round">${icon}</span>
      <h3>${title}</h3>
      <p>${text}</p>
    </div>
  `;
}

export function showModal(title, content, footer = '') {
  const modalHtml = `
    <div class="modal-overlay" id="modal-container">
      <div class="modal">
        <div class="modal-header">
          <h2>${title}</h2>
          <button class="modal-close" id="modal-close">
            <span class="material-icons-round">close</span>
          </button>
        </div>
        <div class="modal-body">
          ${content}
        </div>
        ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', modalHtml);
  
  const closeModal = () => {
    const el = document.getElementById('modal-container');
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 200);
  };

  document.getElementById('modal-close').onclick = closeModal;
  document.getElementById('modal-container').onclick = (e) => {
    if (e.target.id === 'modal-container') closeModal();
  };

  return closeModal;
}
