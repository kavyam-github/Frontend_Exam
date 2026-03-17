/* ─────────────────────────────────────────────────────
   Main Application Entry – Boots up the ClinicFlow SPA
   ───────────────────────────────────────────────────── */
import './style.css';
import { initRouter, registerRoute, handleRoute, navigate } from './router.js';
import { isLoggedIn, getRole } from './auth.js';
import { renderLoginPage } from './pages/login.js';
import { renderPatientDashboard, renderBookAppointment, renderAppointmentDetails } from './pages/patient.js';
import { renderDoctorQueue } from './pages/doctor.js';
import { renderReceptionistQueue } from './pages/receptionist.js';
import { renderAdminDashboard, renderAdminUsers } from './pages/admin.js';

// Route Guards
const guard = (role, next) => {
  if (!isLoggedIn()) return navigate('#login');
  if (role && getRole() !== role) return navigate(`#${getRole()}/dashboard`);
  return next;
};

// Register Routes
registerRoute('#login', renderLoginPage);

/* ── Patient Routes ── */
registerRoute('#patient/dashboard', () => guard('patient', renderPatientDashboard()));
registerRoute('#patient/book',      () => guard('patient', renderBookAppointment()));
registerRoute('#patient/appointment', (id) => guard('patient', renderAppointmentDetails(id)));
registerRoute('#patient/prescriptions', () => guard('patient', renderPatientDashboard())); // Reuse for now
registerRoute('#patient/reports',       () => guard('patient', renderPatientDashboard())); // Reuse for now

/* ── Admin Routes ── */
registerRoute('#admin/dashboard', () => guard('admin', renderAdminDashboard()));
registerRoute('#admin/users',     () => guard('admin', renderAdminUsers()));
registerRoute('#admin/clinic',    () => guard('admin', renderAdminDashboard())); // Reuse dashboard for info

/* ── Doctor Routes ── */
registerRoute('#doctor/queue', () => guard('doctor', renderDoctorQueue()));
registerRoute('#doctor/dashboard', () => guard('doctor', renderDoctorQueue()));

/* ── Receptionist Routes ── */
registerRoute('#receptionist/queue', (date) => guard('receptionist', renderReceptionistQueue(date)));
registerRoute('#receptionist/dashboard', () => guard('receptionist', renderReceptionistQueue()));


// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initRouter();
  
  // Custom global navigation check for deep links
  if (window.location.hash === '' || window.location.hash === '#') {
    if (isLoggedIn()) {
      const role = getRole();
      navigate(`#${role}/dashboard`);
    } else {
      navigate('#login');
    }
  }
});
