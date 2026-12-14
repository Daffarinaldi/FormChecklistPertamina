const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

const API_BASE_URL = (
  configuredApiBaseUrl ||
  (import.meta.env.DEV
    ? 'http://localhost:5119/api'
    : 'https://chute-december-froth.ngrok-free.dev/api')
).replace(/\/+$/, '');

const nativeFetch = globalThis.fetch.bind(globalThis);

function apiFetch(input, init = {}) {
  const headers = new Headers(init.headers);
  headers.set('ngrok-skip-browser-warning', 'true');

  return nativeFetch(input, { ...init, headers });
}

async function handleResponse(response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData.message || `HTTP error! status: ${response.status}`;
    throw new Error(message);
  }
  return response.json().catch(() => ({}));
}

export const api = {
  // Auth
  login: async (username, password) => {
    const res = await apiFetch(`${API_BASE_URL}/Auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    return handleResponse(res);
  },

  getCurrentUser: async (userId) => {
    const res = await apiFetch(`${API_BASE_URL}/Auth/me/${userId}`);
    return handleResponse(res);
  },

  // Users
  getUsers: async () => {
    const res = await apiFetch(`${API_BASE_URL}/Users`);
    return handleResponse(res);
  },

  getAssignableTechnicians: async (assignedByUserId, specialty = null) => {
    const url = new URL(`${API_BASE_URL}/Users/technicians`);
    url.searchParams.set('assignedByUserId', assignedByUserId);
    if (specialty) url.searchParams.set('specialty', specialty);
    const res = await apiFetch(url.toString());
    return handleResponse(res);
  },

  getTechnicianSpecialties: async () => {
    const res = await apiFetch(`${API_BASE_URL}/TechnicianSpecialties`);
    return handleResponse(res);
  },

  createTechnicianSpecialty: async (name) => {
    const res = await apiFetch(`${API_BASE_URL}/TechnicianSpecialties`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    return handleResponse(res);
  },

  deleteTechnicianSpecialty: async (name) => {
    const url = new URL(`${API_BASE_URL}/TechnicianSpecialties`);
    url.searchParams.set('name', name);
    const res = await apiFetch(url.toString(), { method: 'DELETE' });
    return handleResponse(res);
  },

  createUser: async (user) => {
    const res = await apiFetch(`${API_BASE_URL}/Users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    return handleResponse(res);
  },

  updateUser: async (id, user) => {
    const res = await apiFetch(`${API_BASE_URL}/Users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    return handleResponse(res);
  },

  assignTechnicianRole: async (id, data) => {
    const res = await apiFetch(`${API_BASE_URL}/Users/${id}/technician-role`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  deleteUser: async (id) => {
    const res = await apiFetch(`${API_BASE_URL}/Users/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  // Forms
  getForms: async (activeOnly = false, userId = null) => {
    const url = new URL(`${API_BASE_URL}/ChecklistForms`);
    if (activeOnly) url.searchParams.append('activeOnly', 'true');
    if (userId) url.searchParams.append('userId', userId);
    const res = await apiFetch(url.toString());
    return handleResponse(res);
  },

  getFormById: async (id, userId = null) => {
    const url = new URL(`${API_BASE_URL}/ChecklistForms/${id}`);
    if (userId) url.searchParams.append('userId', userId);
    const res = await apiFetch(url.toString());
    return handleResponse(res);
  },

  createForm: async (form) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistForms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    return handleResponse(res);
  },

  importForm: async (formData) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistForms/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    return handleResponse(res);
  },

  updateForm: async (id, form) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistForms/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    return handleResponse(res);
  },

  deleteForm: async (id) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistForms/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  // Items
  getItemsByForm: async (formId) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistItems/form/${formId}`);
    return handleResponse(res);
  },

  createItem: async (item) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistItems`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    return handleResponse(res);
  },

  updateItem: async (id, item) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistItems/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    return handleResponse(res);
  },

  deleteItem: async (id) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistItems/${id}`, {
      method: 'DELETE',
    });
    if (res.status === 240 || res.status === 204) return true;
    return handleResponse(res);
  },

  // Submissions
  getSubmissions: async (status = '') => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistSubmissions?status=${status}`);
    return handleResponse(res);
  },

  getSubmissionById: async (id) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistSubmissions/${id}`);
    return handleResponse(res);
  },

  getTechnicianSubmissions: async (userId) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistSubmissions/technician/${userId}`);
    return handleResponse(res);
  },

  getWorkerPendingSubmissions: async () => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistSubmissions/worker/pending`);
    return handleResponse(res);
  },

  getAdminHistory: async () => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistSubmissions/admin/history`);
    return handleResponse(res);
  },

  getDashboardSummary: async () => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistSubmissions/dashboard-summary`);
    return handleResponse(res);
  },

  createSubmission: async (submissionData) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistSubmissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(submissionData),
    });
    return handleResponse(res);
  },

  updateSubmission: async (id, submissionData) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistSubmissions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(submissionData),
    });
    return handleResponse(res);
  },

  submitSubmission: async (id) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistSubmissions/${id}/submit`, {
      method: 'POST',
    });
    return handleResponse(res);
  },

  approveSubmission: async (id, workerReview) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistSubmissions/${id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(workerReview),
    });
    return handleResponse(res);
  },

  requestRevision: async (id, workerReview) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistSubmissions/${id}/revision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(workerReview),
    });
    return handleResponse(res);
  },

  // Schedules & Reminders
  getSchedules: async ({ bulan, tahun, bagianTeknisi, userId, remindersOnly, tipeJadwal, todayOnly } = {}) => {
    const url = new URL(`${API_BASE_URL}/ChecklistSchedules`);
    if (bulan) url.searchParams.append('bulan', bulan);
    if (tahun) url.searchParams.append('tahun', tahun);
    if (bagianTeknisi) url.searchParams.append('bagianTeknisi', bagianTeknisi);
    if (userId) url.searchParams.append('userId', userId);
    if (remindersOnly) url.searchParams.append('remindersOnly', 'true');
    if (tipeJadwal) url.searchParams.append('tipeJadwal', tipeJadwal);
    if (todayOnly) url.searchParams.append('todayOnly', 'true');
    const res = await apiFetch(url.toString());
    return handleResponse(res);
  },

  getTodaySchedules: async (userId = null) => {
    const url = new URL(`${API_BASE_URL}/ChecklistSchedules/today`);
    if (userId) url.searchParams.append('userId', userId);
    const res = await apiFetch(url.toString());
    return handleResponse(res);
  },

  getReminders: async (userId = null) => {
    const url = new URL(`${API_BASE_URL}/ChecklistSchedules/reminders`);
    if (userId) url.searchParams.append('userId', userId);
    const res = await apiFetch(url.toString());
    return handleResponse(res);
  },

  createSchedule: async (data) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistSchedules`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  updateSchedule: async (id, data) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistSchedules/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  deleteSchedule: async (id) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistSchedules/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  generateMonthlySchedules: async (bulan, tahun, defaultDeadlineDay = 28, createdBy = null) => {
    const res = await apiFetch(`${API_BASE_URL}/ChecklistSchedules/generate-monthly`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bulan, tahun, defaultDeadlineDay, createdBy }),
    });
    return handleResponse(res);
  },
};
