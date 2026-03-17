/* ─────────────────────────────────────────────────────
   Login Page – Handles auth flow
   ───────────────────────────────────────────────────── */
import { login } from '../api.js';
import { saveSession, getRole, isLoggedIn } from '../auth.js';
import { navigate } from '../router.js';
import { showToast } from '../toast.js';

export function renderLoginPage() {
  if (isLoggedIn()) {
    const role = getRole();
    navigate(`#${role}/dashboard`);
    return;
  }

  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="login-page">
      <div class="login-card">
        <div class="login-logo">
          <div class="logo-icon">
            <span class="material-icons-round">medical_services</span>
          </div>
          <h1>ClinicFlow</h1>
          <p>Login to your account to continue</p>
        </div>
        
        <form id="login-form">
          <div class="form-group">
            <label for="email">Email Address</label>
            <div class="input-wrapper">
              <span class="material-icons-round">email</span>
              <input type="email" id="email" class="form-input" placeholder="Enter your email" required>
            </div>
          </div>
          
          <div class="form-group">
            <label for="password">Password</label>
            <div class="input-wrapper">
              <span class="material-icons-round">lock</span>
              <input type="password" id="password" class="form-input" placeholder="Enter your password" required>
            </div>
          </div>
          
          <button type="submit" class="btn btn-primary btn-block btn-lg" id="login-btn">
            Sign In
            <span class="material-icons-round">login</span>
          </button>
        </form>
        
        <p style="text-align: center; font-size: 12px; color: var(--neutral-600); margin-top: 24px;">
          Managed and secured with modern encryption
        </p>
      </div>
    </div>
  `;

  document.getElementById('login-form').onsubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const btn = document.getElementById('login-btn');
    
    // UI Loading state
    btn.disabled = true;
    btn.innerHTML = '<div class="spinner"></div> Signing in...';
    
    try {
      const data = await login(email, password);
      saveSession(data.token, data.user);
      
      const role = data.user.role.toLowerCase();
      showToast(`Welcome back, ${data.user.name}!`, 'success');
      
      // Navigate based on role
      const landingHashes = {
        admin: '#admin/dashboard',
        patient: '#patient/dashboard',
        doctor: '#doctor/queue',
        receptionist: '#receptionist/queue'
      };
      
      navigate(landingHashes[role] || '#login');
      
    } catch (err) {
      showToast(err.message, 'error');
      btn.disabled = false;
      btn.innerHTML = 'Sign In <span class="material-icons-round">login</span>';
    }
  };
}
