import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password, role) => api.post('/auth/register', { name, email, password, role }),
};

// User APIs
export const userAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
};

// Project APIs
export const projectAPI = {
  getAll: () => api.get('/projects'),
  getById: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
};

// Issue APIs
export const issueAPI = {
  // Admin endpoints
  getAll: () => api.get('/issues'),
  getAllSorted: () => api.get('/issues/sorted'),
  getUserIssues: (userId) => api.get(`/issues/user/${userId}`),
  
  // User endpoints
  getMyIssues: () => api.get('/issues/my-issues'),
  
  // CRUD operations
  getById: (id) => api.get(`/issues/${id}`),
  create: (data) => api.post('/issues', data),
  update: (id, data) => api.put(`/issues/${id}`, data),
  delete: (id) => api.delete(`/issues/${id}`),
  
  // Status updates
  updateStatus: (id, status) => api.patch(`/issues/${id}/status?status=${status}`),
  
  // Admin specific
  addFeedback: (id, feedback) => api.patch(`/issues/${id}/feedback?feedback=${encodeURIComponent(feedback)}`),
  updatePriority: (id, priority) => api.patch(`/issues/${id}/priority?priority=${priority}`),
};

export default api;