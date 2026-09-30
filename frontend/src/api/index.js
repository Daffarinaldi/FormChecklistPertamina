const API_BASE_URL = 'http://localhost:5119/api';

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
    const res = await fetch(`${API_BASE_URL}/Auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    return handleResponse(res);
  },

  getCurrentUser: async (userId) => {
    const res = await fetch(`${API_BASE_URL}/Auth/me/${userId}`);
    return handleResponse(res);
  },

  // Users
  getUsers: async () => {
    const res = await fetch(`${API_BASE_URL}/Users`);
    return handleResponse(res);
  },

  createUser: async (user) => {
    const res = await fetch(`${API_BASE_URL}/Users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    return handleResponse(res);
  },

  updateUser: async (id, user) => {
    const res = await fetch(`${API_BASE_URL}/Users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    return handleResponse(res);
  },

  deleteUser: async (id) => {
    const res = await fetch(`${API_BASE_URL}/Users/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  // Forms
  getForms: async (activeOnly = false) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistForms?activeOnly=${activeOnly}`);
    return handleResponse(res);
  },

  getFormById: async (id) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistForms/${id}`);
    return handleResponse(res);
  },

  createForm: async (form) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistForms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    return handleResponse(res);
  },

  importForm: async (formData) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistForms/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    return handleResponse(res);
  },

  updateForm: async (id, form) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistForms/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    return handleResponse(res);
  },

  deleteForm: async (id) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistForms/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  // Items
  getItemsByForm: async (formId) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistItems/form/${formId}`);
    return handleResponse(res);
  },

  createItem: async (item) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistItems`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    return handleResponse(res);
  },

  updateItem: async (id, item) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistItems/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    return handleResponse(res);
  },

  deleteItem: async (id) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistItems/${id}`, {
      method: 'DELETE',
    });
    if (res.status === 240 || res.status === 204) return true;
    return handleResponse(res);
  },

  // Submissions
  getSubmissions: async (status = '') => {
    const res = await fetch(`${API_BASE_URL}/ChecklistSubmissions?status=${status}`);
    return handleResponse(res);
  },

  getSubmissionById: async (id) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistSubmissions/${id}`);
    return handleResponse(res);
  },

  getTechnicianSubmissions: async (userId) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistSubmissions/technician/${userId}`);
    return handleResponse(res);
  },

  getWorkerPendingSubmissions: async () => {
    const res = await fetch(`${API_BASE_URL}/ChecklistSubmissions/worker/pending`);
    return handleResponse(res);
  },

  getAdminHistory: async () => {
    const res = await fetch(`${API_BASE_URL}/ChecklistSubmissions/admin/history`);
    return handleResponse(res);
  },

  getDashboardSummary: async () => {
    const res = await fetch(`${API_BASE_URL}/ChecklistSubmissions/dashboard-summary`);
    return handleResponse(res);
  },

  createSubmission: async (submissionData) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistSubmissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(submissionData),
    });
    return handleResponse(res);
  },

  updateSubmission: async (id, submissionData) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistSubmissions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(submissionData),
    });
    return handleResponse(res);
  },

  submitSubmission: async (id) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistSubmissions/${id}/submit`, {
      method: 'POST',
    });
    return handleResponse(res);
  },

  approveSubmission: async (id, workerReview) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistSubmissions/${id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(workerReview),
    });
    return handleResponse(res);
  },

  requestRevision: async (id, workerReview) => {
    const res = await fetch(`${API_BASE_URL}/ChecklistSubmissions/${id}/revision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(workerReview),
    });
    return handleResponse(res);
  },
};
