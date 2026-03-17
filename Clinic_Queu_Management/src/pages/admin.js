/* ─────────────────────────────────────────────────────
   Admin Dashboard – Clinic and User Management
   ───────────────────────────────────────────────────── */
import { getClinicInfo, getUsers, createUser } from '../api.js';
import { renderLayout, renderLoader, renderEmptyState, showModal } from '../ui.js';
import { showToast } from '../toast.js';

export async function renderAdminDashboard() {
  renderLayout(renderLoader(), 'Admin Control Panel', '#admin/dashboard');
  
  try {
    const clinic = await getClinicInfo();
    const users = await getUsers();
    
    const content = `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon stat-icon-primary"><span class="material-icons-round">people</span></div>
          <div class="stat-value">${users.length}</div>
          <div class="stat-label">Total Users</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon stat-icon-accent"><span class="material-icons-round">medical_services</span></div>
          <div class="stat-value">${users.filter(u => u.role.toLowerCase() === 'doctor').length}</div>
          <div class="stat-label">Doctors</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon stat-icon-success"><span class="material-icons-round">groups</span></div>
          <div class="stat-value">${users.filter(u => u.role.toLowerCase() === 'patient').length}</div>
          <div class="stat-label">Patients</div>
        </div>
      </div>

      <div class="card" style="margin-bottom: 32px;">
        <div class="card-header">
          <h2 class="card-title">Clinic Information</h2>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
          <div><p style="color:var(--neutral-500); font-size:12px;">Clinic Name</p><p style="font-size:18px; font-weight:700;">${clinic.name}</p></div>
          <div><p style="color:var(--neutral-500); font-size:12px;">Clinic Code</p><p style="font-size:18px; font-weight:700;">${clinic.code}</p></div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Recently Added Users</h2>
          <button class="btn btn-primary btn-sm" id="add-user-btn">
            <span class="material-icons-round">person_add</span>
            Add New User
          </button>
        </div>
        
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              ${users.slice(0, 10).map(u => `
                <tr>
                  <td>${u.id}</td>
                  <td style="font-weight:600; color:var(--neutral-100)">${u.name}</td>
                  <td>${u.email}</td>
                  <td><span class="badge badge-${u.role.toLowerCase()}">${u.role}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    
    document.getElementById('page-content').innerHTML = content;
    document.getElementById('add-user-btn').onclick = renderAddUserModal;

  } catch (err) {
    showToast(err.message, 'error');
  }
}

export async function renderAdminUsers() {
  renderLayout(renderLoader(), 'User Management', '#admin/users');
  try {
    const users = await getUsers();
    const content = `
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">All Clinic Users (${users.length})</h2>
          <button class="btn btn-primary btn-sm" id="add-user-btn-page">
            <span class="material-icons-round">person_add</span> Add New User
          </button>
        </div>
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              ${users.map(u => `
                <tr>
                  <td>${u.id}</td>
                  <td style="font-weight:600; color:var(--neutral-100)">${u.name}</td>
                  <td>${u.email}</td>
                  <td><span class="badge badge-${u.role.toLowerCase()}">${u.role}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById('page-content').innerHTML = content;
    document.getElementById('add-user-btn-page').onclick = renderAddUserModal;
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function renderAddUserModal() {
  const modalContent = `
    <form id="create-user-form">
      <div class="form-group">
        <label for="new-name">Full Name <span class="required">*</span></label>
        <div class="input-wrapper">
          <span class="material-icons-round">person</span>
          <input type="text" id="new-name" class="form-input" placeholder="John Doe" required>
        </div>
      </div>

      <div class="form-group">
        <label for="new-email">Email Address <span class="required">*</span></label>
        <div class="input-wrapper">
          <span class="material-icons-round">email</span>
          <input type="email" id="new-email" class="form-input" placeholder="john@example.com" required>
        </div>
      </div>

      <div class="form-group">
        <label for="new-password">Password <span class="required">*</span></label>
        <div class="input-wrapper">
          <span class="material-icons-round">lock</span>
          <input type="password" id="new-password" class="form-input" placeholder="••••••••" required>
        </div>
      </div>

      <div class="form-group">
        <label for="new-role">Role <span class="required">*</span></label>
        <select id="new-role" class="form-select" required>
          <option value="">Select a role</option>
          <option value="doctor">Doctor</option>
          <option value="receptionist">Receptionist</option>
          <option value="patient">Patient</option>
          <option value="admin">Admin</option>
        </select>
      </div>
    </form>
  `;

  const footer = `<button class="btn btn-ghost btn-md" id="modal-cancel">Cancel</button><button class="btn btn-primary btn-md" id="modal-submit">Create User</button>`;
  
  const closeModal = showModal('Create New User', modalContent, footer);
  
  document.getElementById('modal-cancel').onclick = closeModal;
  document.getElementById('modal-submit').onclick = async () => {
    const btn = document.getElementById('modal-submit');
    const name = document.getElementById('new-name').value.trim();
    const email = document.getElementById('new-email').value.trim();
    const password = document.getElementById('new-password').value;
    const role = document.getElementById('new-role').value;

    if (!name || !email || !password || !role) {
      return showToast('Please fill all fields', 'warning');
    }

    btn.disabled = true;
    btn.innerHTML = '<span class="material-icons-round">hourglass_empty</span>Creating...';

    try {
      await createUser(name, email, password, role);
      showToast(`${role.charAt(0).toUpperCase() + role.slice(1)} created successfully!`, 'success');
      closeModal();
      // Reload based on current page
      if (window.location.hash.includes('users')) renderAdminUsers();
      else renderAdminDashboard();
    } catch (err) {
      showToast(err.message, 'error');
      btn.disabled = false;
      btn.innerHTML = '<span class="material-icons-round">person_add</span>Create User';
    }
  };
}
