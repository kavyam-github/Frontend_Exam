/* ─────────────────────────────────────────────────────
   Patient Dashboard & Flows
   ───────────────────────────────────────────────────── */
import { getMyAppointments, bookAppointment, getAppointmentDetails, getMyPrescriptions, getMyReports } from '../api.js';
import { renderLayout, renderLoader, renderEmptyState, showModal } from '../ui.js';
import { showToast } from '../toast.js';

export async function renderPatientDashboard() {
  renderLayout(renderLoader(), 'Patient Dashboard', '#patient/dashboard');
  
  try {
    const appointments = await getMyAppointments();
    const content = `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon stat-icon-primary"><span class="material-icons-round">calendar_today</span></div>
          <div class="stat-value">${appointments.length}</div>
          <div class="stat-label">Total Appointments</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon stat-icon-success"><span class="material-icons-round">check_circle</span></div>
          <div class="stat-value">${appointments.filter(a => a.status === 'done').length}</div>
          <div class="stat-label">Completed</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">My Appointments</h2>
          <button class="btn btn-primary btn-sm" onclick="window.location.hash='#patient/book'">
            <span class="material-icons-round">add</span>
            New Appointment
          </button>
        </div>
        
        ${appointments.length === 0 ? renderEmptyState('event_busy', 'No appointments yet', 'Book your first appointment to see it here.') : `
          <div class="appointment-grid">
            ${appointments.map(app => `
              <div class="appointment-card" onclick="window.location.hash='#patient/appointment/${app.id}'">
                <div class="appointment-card-top">
                  <div class="date-block">
                    <div class="date-icon"><span class="material-icons-round">calendar_month</span></div>
                    <div class="date-text">
                      <p class="date">${new Date(app.date).toLocaleDateString()}</p>
                      <p class="time">${app.timeSlot}</p>
                    </div>
                  </div>
                  <span class="badge badge-${app.status}">${app.status}</span>
                </div>
                <div class="appointment-card-bottom">
                  <div class="meta">
                    <div class="meta-item"><span class="material-icons-round">person</span> Doctor</div>
                  </div>
                  <span class="material-icons-round" style="color: var(--neutral-600)">chevron_right</span>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
    
    document.getElementById('page-content').innerHTML = content;
  } catch (err) {
    showToast(err.message, 'error');
  }
}

export async function renderBookAppointment() {
  const content = `
    <div class="card" style="max-width: 700px; margin: 0 auto;">
      <div class="card-header">
        <div>
          <h2 class="card-title">Book New Appointment</h2>
          <p class="card-subtitle">Select a doctor and your preferred time slot</p>
        </div>
      </div>
      <form id="book-form">
        
        <div class="form-group">
          <label for="doctor">Select Doctor <span class="required">*</span></label>
          <select id="doctor" class="form-select" required>
            <option value="">Choose a doctor...</option>
            <option value="1">Dr. Sarah Johnson - General Medicine</option>
            <option value="2">Dr. Michael Chen - Cardiology</option>
          </select>
        </div>

        <div class="form-group">
          <label for="date">Appointment Date <span class="required">*</span></label>
          <input type="date" id="date" class="form-input-plain" required 
            min="${new Date().toISOString().split('T')[0]}">
        </div>

        <div class="form-group">
          <label for="timeSlot">Preferred Time Slot <span class="required">*</span></label>
          <select id="timeSlot" class="form-select" required>
            <option value="">Select a time slot...</option>
            <option value="09:00-10:00">09:00 AM - 10:00 AM</option>
            <option value="10:00-11:00">10:00 AM - 11:00 AM</option>
            <option value="11:00-12:00">11:00 AM - 12:00 PM</option>
            <option value="14:00-15:00">02:00 PM - 03:00 PM</option>
            <option value="15:00-16:00">03:00 PM - 04:00 PM</option>
            <option value="16:00-17:00">04:00 PM - 05:00 PM</option>
          </select>
        </div>

        <div style="margin-top: 32px; display: flex; gap: 12px; justify-content: flex-end;">
          <button type="button" class="btn btn-ghost btn-md" onclick="window.history.back()">
            <span class="material-icons-round">arrow_back</span>Cancel
          </button>
          <button type="submit" class="btn btn-primary btn-md" id="book-btn">
            <span class="material-icons-round">check_circle</span>Confirm Booking
          </button>
        </div>
      </form>
    </div>
  `;

  renderLayout(content, 'Book Appointment', '#patient/book');

  document.getElementById('book-form').onsubmit = async (e) => {
    e.preventDefault();

    const btn = document.getElementById('book-btn');
    btn.disabled = true;
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<span class="material-icons-round">hourglass_empty</span>Booking...';

    try {
      const date = document.getElementById('date').value;
      const timeSlot = document.getElementById('timeSlot').value;
      const doctorId = document.getElementById('doctor').value;

      if (!date || !timeSlot || !doctorId) {
        return showToast("All fields are required", "warning");
      }

      await bookAppointment(date, timeSlot, doctorId);

      showToast('Appointment booked successfully!', 'success');
      window.location.hash = '#patient/dashboard';

    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
      btn.disabled = false;
      btn.innerHTML = originalHTML;
    }
  };
}

export async function renderAppointmentDetails(id) {
  renderLayout(renderLoader(), 'Appointment Details', '#patient/appointment');
  
  try {
    const data = await getAppointmentDetails(id);
    const content = `
      <button class="back-btn" onclick="window.location.hash='#patient/dashboard'">
        <span class="material-icons-round">arrow_back</span>
        Back to List
      </button>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Appointment Summary</h2>
            <p class="card-subtitle">ID: ${data.id}</p>
          </div>
          <span class="badge badge-${data.status} badge-lg">${data.status}</span>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-bottom: 40px;">
          <div class="info-group">
            <p style="color: var(--neutral-500); font-size: 12px; text-transform: uppercase;">Date & Time</p>
            <p style="font-size: 18px; font-weight: 600;">${new Date(data.date).toLocaleDateString()} at ${data.timeSlot}</p>
          </div>
        </div>

        ${data.Prescription ? `
          <div class="detail-section">
            <h3><span class="material-icons-round">description</span> Prescription</h3>
            <div class="medicine-list">
              ${data.Prescription.medicines.map(med => `
                <div class="medicine-item">
                  <div class="med-field"><label>Medicine</label><span>${med.medicine}</span></div>
                  <div class="med-field"><label>Dosage</label><span>${med.dosage}</span></div>
                  <div class="med-field"><label>Instructions</label><span>${med.instructions}</span></div>
                </div>
              `).join('')}
            </div>
            ${data.Prescription.notes ? `<div class="report-field" style="margin-top: 16px;"><label>Doctor's Notes</label><p>${data.Prescription.notes}</p></div>` : ''}
          </div>
        ` : ''}

        ${data.Report ? `
          <div class="detail-section">
            <h3><span class="material-icons-round">assignment</span> Clinical Report</h3>
            <div class="report-field"><label>Diagnosis</label><p>${data.Report.diagnosis}</p></div>
            <div class="report-field"><label>Tests conducted</label><p>${data.Report.tests || 'None'}</p></div>
            <div class="report-field"><label>Remarks</label><p>${data.Report.remarks || 'No additional remarks'}</p></div>
          </div>
        ` : ''}

        ${!data.Prescription && !data.Report ? renderEmptyState('pending', 'Waiting for checkup', 'Prescription and reports will appear here after your consultation.') : ''}
      </div>
    `;
    
    document.getElementById('page-content').innerHTML = content;
  } catch (err) {
    showToast(err.message, 'error');
    window.location.hash = '#patient/dashboard';
  }
}
