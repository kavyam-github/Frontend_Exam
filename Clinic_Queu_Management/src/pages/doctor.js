/* ─────────────────────────────────────────────────────
   Doctor Interface – Patient consultation
   ───────────────────────────────────────────────────── */
import { getDoctorQueue, addPrescription, addReport } from '../api.js';
import { renderLayout, renderLoader, renderEmptyState, showModal } from '../ui.js';
import { showToast } from '../toast.js';

export async function renderDoctorQueue() {
  renderLayout(renderLoader(), "Today's Patient Queue", '#doctor/queue');
  
  try {
    const queue = await getDoctorQueue();
    const activePatients = queue.filter(q => q.status !== 'done' && q.status !== 'skipped');
    
    const content = `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon stat-icon-info"><span class="material-icons-round">people</span></div>
          <div class="stat-value">${activePatients.length}</div>
          <div class="stat-label">Waiting / In-Progress</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon stat-icon-success"><span class="material-icons-round">task_alt</span></div>
          <div class="stat-value">${queue.filter(q => q.status === 'done').length}</div>
          <div class="stat-label">Total Completed Today</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Patient Consultations</h2>
          <button class="btn btn-ghost btn-sm" id="refresh-doctor-queue">
            <span class="material-icons-round">refresh</span> Refresh
          </button>
        </div>

        ${queue.length === 0 ? renderEmptyState('health_and_safety', 'No patients queued', "Enjoy your break! No patients are waiting for consultation right now.") : `
          <div class="queue-list">
            ${queue.sort((a,b) => a.tokenNumber - b.tokenNumber).map(q => `
              <div class="queue-card">
                <div class="queue-token">${q.tokenNumber}</div>
                <div class="queue-info">
                  <p class="patient-name">${q.appointment?.Patient?.name || 'Unknown Patient'}</p>
                  <p class="patient-email">Appointment ID: ${q.appointmentId} | ${q.appointment?.timeSlot || 'N/A'}</p>
                </div>
                <div class="queue-status">
                  <span class="badge badge-${q.status}">${q.status}</span>
                </div>
                <div class="queue-actions">
                  ${q.status !== 'done' && q.status !== 'skipped' ? `
                    <button class="btn btn-primary" onclick="window.consultPatient('${q.appointmentId}', '${q.appointment?.Patient?.name || 'Unknown'}')">
                      <span class="material-icons-round">edit_note</span>
                      Treat Patient
                    </button>
                  ` : `
                    <button class="btn btn-outline btn-sm" disabled>
                      <span class="material-icons-round">done_all</span>
                      Completed
                    </button>
                  `}
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
    
    document.getElementById('page-content').innerHTML = content;
    document.getElementById('refresh-doctor-queue').onclick = renderDoctorQueue;
    
  } catch (err) {
    showToast(err.message, 'error');
  }

  // Global consultation handler
  window.consultPatient = (appointmentId, patientName) => {
    const modalContent = `
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <div class="consultation-info">
          <div class="info-label">Patient Name</div>
          <div class="info-value">${patientName}</div>
        </div>

        <div style="border-top: 1px solid var(--border); padding-top: 24px;">
          <h3 style="margin-bottom: 20px; font-size: 16px; font-weight: 700; display:flex; align-items:center; gap:8px; color: var(--text-main);">
            <span class="material-icons-round" style="color: var(--primary);">prescription_2</span>
            Add Prescription
          </h3>
          <form id="prescription-form">
            <div id="medicines-container" class="medicine-inputs">
              <div class="medicine-input-row" id="med-row-0">
                <div class="form-group" style="flex: 1;">
                  <label for="med-0">Medicine Name</label>
                  <input type="text" class="form-input-plain med-name" placeholder="Paracetamol" required>
                </div>
                <div class="form-group" style="flex: 0.8;">
                  <label for="dosage-0">Dosage</label>
                  <input type="text" class="form-input-plain med-dosage" placeholder="500mg" required>
                </div>
                <div class="form-group" style="flex: 0.8;">
                  <label for="duration-0">Duration</label>
                  <input type="text" class="form-input-plain med-duration" placeholder="5 days" required>
                </div>
                <button type="button" class="btn btn-sm btn-outline" onclick="this.parentElement.remove()" style="align-self: flex-end; margin-top: auto;">
                  <span class="material-icons-round">delete</span>
                </button>
              </div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="add-med-btn" style="margin-top: 12px; width: 100%;">
              <span class="material-icons-round">add_circle</span>Add Another Medicine
            </button>
            <div class="form-group" style="margin-top: 20px;">
              <label for="notes">Doctor's Notes</label>
              <textarea id="notes" class="form-input-plain" placeholder="e.g., Rest for 2 days, drink plenty of water..."></textarea>
            </div>
          </form>
        </div>

        <div style="border-top: 1px solid var(--border); padding-top: 24px;">
          <h3 style="margin-bottom: 20px; font-size: 16px; font-weight: 700; display:flex; align-items:center; gap:8px; color: var(--text-main);">
            <span class="material-icons-round" style="color: var(--success);">assignment</span>
            Clinical Report
          </h3>
          <form id="report-form">
            <div class="form-group">
              <label for="diagnosis">Diagnosis <span class="required">*</span></label>
              <textarea id="diagnosis" class="form-input-plain" placeholder="e.g., Common flu with mild fever" required></textarea>
            </div>
            <div class="form-group">
              <label for="tests">Tests Recommended</label>
              <input type="text" id="tests" class="form-input-plain" placeholder="e.g., Blood test, X-Ray, COVID-19 test">
            </div>
            <div class="form-group">
              <label for="remarks">General Remarks</label>
              <textarea id="remarks" class="form-input-plain" placeholder="e.g., Patient is recovering well, follow-up in 3 days..."></textarea>
            </div>
          </form>
        </div>
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost btn-md" id="close-modal-btn">Cancel</button>
      <button class="btn btn-primary btn-md" id="save-consult-btn">
        <span class="material-icons-round">check_circle</span>Complete & Save
      </button>
    `;

    const closeModal = showModal(`Consultation - Appointment #${appointmentId}`, modalContent, footer);
    document.getElementById('close-modal-btn').onclick = closeModal;

    // Add more meds
    document.getElementById('add-med-btn').onclick = (e) => {
      e.preventDefault();
      const container = document.getElementById('medicines-container');
      const rowCount = container.querySelectorAll('.medicine-input-row').length;
      const row = document.createElement('div');
      row.className = 'medicine-input-row';
      row.innerHTML = `
        <div class="form-group" style="flex: 1;">
          <label>Medicine Name</label>
          <input type="text" class="form-input-plain med-name" placeholder="Medicine name" required>
        </div>
        <div class="form-group" style="flex: 0.8;">
          <label>Dosage</label>
          <input type="text" class="form-input-plain med-dosage" placeholder="e.g., 500mg" required>
        </div>
        <div class="form-group" style="flex: 0.8;">
          <label>Duration</label>
          <input type="text" class="form-input-plain med-duration" placeholder="e.g., 5 days" required>
        </div>
        <button type="button" class="btn btn-sm btn-outline" onclick="this.parentElement.remove()" style="align-self: flex-end; margin-top: auto;">
          <span class="material-icons-round">delete</span>
        </button>
      `;
      container.appendChild(row);
    };

    // Save logic
    document.getElementById('save-consult-btn').onclick = async () => {
      const btn = document.getElementById('save-consult-btn');
      btn.disabled = true;
      const originalHTML = btn.innerHTML;
      btn.innerHTML = '<span class="material-icons-round">hourglass_empty</span>Saving...';

      try {
        // Collect medicines
        const meds = Array.from(document.querySelectorAll('.medicine-input-row')).map(row => ({
          name: row.querySelector('.med-name').value.trim(),
          dosage: row.querySelector('.med-dosage').value.trim(),
          duration: row.querySelector('.med-duration').value.trim(),
        }));

        const notes = document.getElementById('notes').value.trim();
        const diagnosis = document.getElementById('diagnosis').value.trim();
        const tests = document.getElementById('tests').value.trim();
        const remarks = document.getElementById('remarks').value.trim();

        if (!diagnosis) {
          return showToast('Diagnosis is required', 'warning');
        }

        if (meds.some(m => !m.name || !m.dosage || !m.duration)) {
          return showToast('Please fill all medicine details', 'warning');
        }

        if (meds.length > 0) {
          await addPrescription(appointmentId, meds, notes);
        }

        if (diagnosis) {
          await addReport(appointmentId, diagnosis, tests, remarks);
        }

        showToast('Consultation completed and saved successfully!', 'success');
        closeModal();
        renderDoctorQueue();
      } catch (err) {
        showToast(err.message, 'error');
        btn.disabled = false;
        btn.innerHTML = originalHTML;
      }
    };
  };
}
