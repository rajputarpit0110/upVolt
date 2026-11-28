import { API_BASE_URL, safeJson } from '../config/api';

const API_BASE = `${API_BASE_URL}/api/ambassadors`;

const getAuthHeaders = (token) => {
  const headers = {};
  const activeToken = token || localStorage.getItem('campuscircuit_token');
  if (activeToken) {
    headers['Authorization'] = `Bearer ${activeToken}`;
  }
  return headers;
};

/**
 * Submit Campus Ambassador Application (Public)
 */
export const submitAmbassadorApplication = async (formData) => {
  const res = await fetch(`${API_BASE}/apply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(formData)
  });

  const data = await safeJson(res);
  if (!res.ok || !data.success) {
    const error = new Error(data.message || 'Failed to submit application.');
    error.isDuplicate = data.isDuplicate || false;
    error.applicationId = data.applicationId || null;
    throw error;
  }

  return data;
};

/**
 * Fetch All Ambassador Applications (Admin only)
 */
export const fetchAmbassadorApplications = async (params = {}, token) => {
  const query = new URLSearchParams();
  if (params.search) query.append('search', params.search);
  if (params.status && params.status !== 'all') query.append('status', params.status);
  if (params.academicYear && params.academicYear !== 'all') query.append('academicYear', params.academicYear);
  if (params.college) query.append('college', params.college);
  if (params.page) query.append('page', params.page);
  if (params.limit) query.append('limit', params.limit);
  if (params.sortBy) query.append('sortBy', params.sortBy);
  if (params.sortOrder) query.append('sortOrder', params.sortOrder);

  const res = await fetch(`${API_BASE}?${query.toString()}`, {
    headers: getAuthHeaders(token)
  });

  const data = await safeJson(res);
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Failed to fetch ambassador applications.');
  }

  return {
    applications: data.applications || [],
    totalCount: data.totalCount || 0,
    totalPages: data.totalPages || 1,
    currentPage: data.currentPage || 1
  };
};

/**
 * Fetch Ambassador Program Stats (Admin only)
 */
export const fetchAmbassadorStats = async (token) => {
  const res = await fetch(`${API_BASE}/stats`, {
    headers: getAuthHeaders(token)
  });

  const data = await safeJson(res);
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Failed to fetch ambassador statistics.');
  }

  return data.stats;
};

/**
 * Fetch Single Application by ID (Admin only)
 */
export const fetchAmbassadorById = async (id, token) => {
  const res = await fetch(`${API_BASE}/${id}`, {
    headers: getAuthHeaders(token)
  });

  const data = await safeJson(res);
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Failed to fetch application details.');
  }

  return data.application;
};

/**
 * Update Application Status & Notes (Admin only)
 */
export const updateAmbassadorStatus = async (id, updatePayload, token) => {
  const res = await fetch(`${API_BASE}/${id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(token)
    },
    body: JSON.stringify(updatePayload)
  });

  const data = await safeJson(res);
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Failed to update application status.');
  }

  return data.application;
};

/**
 * Download Excel (.xlsx) or CSV (.csv) Report (Admin only)
 */
export const downloadAmbassadorExport = async (format = 'xlsx', filters = {}, token) => {
  const query = new URLSearchParams();
  query.append('format', format);
  if (filters.status && filters.status !== 'all') query.append('status', filters.status);
  if (filters.academicYear && filters.academicYear !== 'all') query.append('academicYear', filters.academicYear);
  if (filters.search) query.append('search', filters.search);

  const res = await fetch(`${API_BASE}/export?${query.toString()}`, {
    headers: getAuthHeaders(token)
  });

  if (!res.ok) {
    const errorData = await safeJson(res).catch(() => ({}));
    throw new Error(errorData.message || `Failed to download ${format.toUpperCase()} export.`);
  }

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const dateStr = new Date().toISOString().slice(0, 10);
  a.download = `UpVolt_Ambassadors_${dateStr}.${format === 'csv' ? 'csv' : 'xlsx'}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};
