/* ─────────────────────────────────────────────────────
   Toast notification system
   ───────────────────────────────────────────────────── */

const iconMap = {
  success: 'check_circle',
  error:   'error',
  info:    'info',
  warning: 'warning',
};

export function showToast(message, type = 'info', duration = 1500) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="material-icons-round">${iconMap[type]}</span>
    <span class="toast-message">${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, duration);
}
