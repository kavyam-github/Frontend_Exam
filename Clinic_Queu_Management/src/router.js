/* ─────────────────────────────────────────────────────
   Simple hash-based router for the SPA
   ───────────────────────────────────────────────────── */

const routes = {};
let currentCleanup = null;

export function registerRoute(hash, renderFn) {
  routes[hash] = renderFn;
}

export function navigate(hash) {
  window.location.hash = hash;
}

export async function handleRoute() {
  // Clean up previous page if needed
  if (typeof currentCleanup === 'function') {
    currentCleanup();
    currentCleanup = null;
  }

  const hash = window.location.hash || '#login';
  const [base, ...paramParts] = hash.split('/');
  const param = paramParts.join('/');

  // Try exact match first, then base match
  const render = routes[hash] || routes[base];

  if (render) {
    const cleanup = await render(param);
    if (typeof cleanup === 'function') currentCleanup = cleanup;
  } else {
    // Fallback: go to login
    navigate('#login');
  }
}

export function initRouter() {
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}
