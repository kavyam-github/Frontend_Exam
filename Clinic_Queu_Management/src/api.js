/* ─────────────────────────────────────────────────────
   API Service Layer – talks to the CMS backend
   ───────────────────────────────────────────────────── */

const BASE = 'https://cmsback.sampaarsh.cloud';

/* ── Token Handling ─────────────────────────────────── */
function getToken() {
  const session = JSON.parse(localStorage.getItem('cms_session') || 'null');
  return session?.token || '';
}

/* ── Core Request Function ──────────────────────────── */
async function request(method, path, body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const opts = { method, headers };

  if (body) {
    console.log("📤 API Request:", method, path, body);
    opts.body = JSON.stringify(body);
  }

  const res = await fetch(`${BASE}${path}`, opts);

  let data = null;
  try {
    data = await res.json();
  } catch {
    console.warn("⚠️ Response is not JSON");
  }

  console.log("📊 API Response:", res.status, res.statusText, data);

  if (!res.ok) {
    const msg = data?.error || data?.message || `Request failed (${res.status})`;
    console.error("❌ API Error:", path, msg);
    throw new Error(msg);
  }

  return data;
}

/* ── Auth ──────────────────────────────────────────── */
export async function login(email, password) {
  if (!email || !password) {
    throw new Error("Email and Password are required");
  }

  return request('POST', '/auth/login', { email, password });
}

/* ── Appointments (Patient) ────────────────────────── */
export async function bookAppointment(date, timeSlot, doctorId) {
  return request('POST', '/appointments', {
    appointmentDate: date,
    timeSlot: timeSlot,
    doctorId: Number(doctorId)
  });
}


export async function getMyAppointments() {
  return request('GET', '/appointments/my');
}

export async function getAppointmentDetails(id) {
  if (!id) throw new Error("Appointment ID is required");
  return request('GET', `/appointments/${id}`);
}

/* ── Queue (Receptionist) ──────────────────────────── */
export async function getDailyQueue(date) {
  if (!date) throw new Error("Date is required");
  return request('GET', `/queue?date=${date}`);
}

export async function updateQueueStatus(id, status) {
  if (!id || !status) {
    throw new Error("ID and Status are required");
  }

  return request('PATCH', `/queue/${id}`, { status });
}

/* ── Doctor ─────────────────────────────────────────── */
export async function getDoctorQueue() {
  return request('GET', '/doctor/queue');
}

/* ── Prescriptions ─────────────────────────────────── */
export async function getMyPrescriptions() {
  return request('GET', '/prescriptions/my');
}

export async function addPrescription(appointmentId, medicines, notes) {
  if (!appointmentId) {
    throw new Error("Appointment ID is required");
  }

  return request('POST', `/prescriptions/${appointmentId}`, {
    medicines,
    notes
  });
}

/* ── Reports ───────────────────────────────────────── */
export async function getMyReports() {
  return request('GET', '/reports/my');
}

export async function addReport(appointmentId, diagnosis, tests, remarks) {
  if (!appointmentId) {
    throw new Error("Appointment ID is required");
  }

  return request('POST', `/reports/${appointmentId}`, {
    appointmentId: Number(appointmentId),
    diagnosis,
    tests,
    remarks
  });
}

/* ── Admin ─────────────────────────────────────────── */
export async function getClinicInfo() {
  return request('GET', '/admin/clinic');
}

export async function getUsers() {
  return request('GET', '/admin/users');
}

export async function createUser(name, email, password, role) {
  if (!name || !email || !password || !role) {
    throw new Error("All fields are required");
  }

  return request('POST', '/admin/users', {
    name,
    email,
    password,
    role
  });
}