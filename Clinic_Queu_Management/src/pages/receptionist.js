/* ─────────────────────────────────────────────────────
   Receptionist Interface – Queue Management
   ───────────────────────────────────────────────────── */
import { getDailyQueue, updateQueueStatus } from '../api.js';
import { renderLayout, renderLoader, renderEmptyState } from '../ui.js';
import { showToast } from '../toast.js';

export async function renderReceptionistQueue(dateParam) {
  // Fix: dateParam might contain extra path segments like "queue/" from the router
  const cleanDate = dateParam ? dateParam.split('/')[0] : '';
  const dateStr = cleanDate || new Date().toISOString().split('T')[0];
  
  const initialContent = `
    <div class="filter-bar">
      <div class="form-group" style="margin-bottom:0">
        <label for="queue-date">Select Date</label>
        <input type="date" id="queue-date" class="form-input-plain" value="${dateStr}">
      </div>
      <button class="btn btn-primary" id="refresh-queue" style="margin-top:10px">
        <span class="material-icons-round">refresh</span>
        Check Status
      </button>
    </div>
    <div id="queue-container">
      ${renderLoader()}
    </div>
  `;
  
  renderLayout(initialContent, 'Daily Clinic Queue', '#receptionist/queue');
  
  // Attach filter events
  const dateInput = document.getElementById('queue-date');
  const refreshBtn = document.getElementById('refresh-queue');
  
  const loadQueue = async (d) => {
    const container = document.getElementById('queue-container');
    container.innerHTML = renderLoader();
    
    try {
      const queue = await getDailyQueue(d);
      
      if (queue.length === 0) {
        container.innerHTML = renderEmptyState('event_busy', 'Empty Queue', `No patients are queued for ${new Date(d).toLocaleDateString()}.`);
        return;
      }
      
      const queueHtml = `
        <div class="queue-list">
          ${queue.sort((a,b) => a.tokenNumber - b.tokenNumber).map(q => `
            <div class="queue-card">
              <div class="queue-token">${q.tokenNumber}</div>
              <div class="queue-info">
                <p class="patient-name">${q.appointment?.Patient?.name || 'Unknown Patient'}</p>
                <p class="patient-email">ID: ${q.appointmentId} | ${q.appointment?.timeSlot || 'N/A'}</p>
              </div>
              <div class="queue-status">
                <span class="badge badge-${q.status}">${q.status}</span>
              </div>
              <div class="queue-actions">
                ${q.status === 'waiting' ? `
                  <button class="btn btn-primary btn-sm" onclick="window.updateStatus('${q.id}', 'in-progress')">
                    Call Patient
                  </button>
                  <button class="btn btn-outline btn-sm" onclick="window.updateStatus('${q.id}', 'skipped')">
                    Skip
                  </button>
                ` : q.status === 'in_progress' ? `
                  <button class="btn btn-success btn-sm" onclick="window.updateStatus('${q.id}', 'done')">
                    Mark Done
                  </button>
                ` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      `;
      
      container.innerHTML = queueHtml;
    } catch (err) {
      showToast(err.message, 'error');
      container.innerHTML = `<p style="text-align:center; color:var(--danger)">${err.message}</p>`;
    }
  };

  // Expose update function globally for quick access from onclick
  window.updateStatus = async (id, status) => {
    try {
      await updateQueueStatus(id, status);
      showToast(`Status updated to ${status.replace('_', ' ')}`, 'success');
      loadQueue(dateInput.value);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  refreshBtn.onclick = () => loadQueue(dateInput.value);
  dateInput.onchange = (e) => loadQueue(e.target.value);
  
  // Initial load
  loadQueue(dateStr);
}
