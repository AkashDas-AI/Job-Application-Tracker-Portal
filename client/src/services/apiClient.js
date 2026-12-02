import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env?.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// In-memory CSRF token (never stored in localStorage/sessionStorage)
let csrfTokenMemory = null;
let csrfPromise = null;

export async function ensureCsrfToken() {
  if (csrfTokenMemory) return csrfTokenMemory;
  if (!csrfPromise) {
    csrfPromise = apiClient
      .get('/auth/csrf-token')
      .then((res) => {
        csrfTokenMemory = res.data?.csrfToken || null;
        return csrfTokenMemory;
      })
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
}

export function clearCsrfTokenMemory() {
  csrfTokenMemory = null;
}

const MUTATING_METHODS = ['post', 'put', 'patch', 'delete'];

apiClient.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  if (MUTATING_METHODS.includes(method)) {
    const token = await ensureCsrfToken();
    if (token) {
      config.headers['X-CSRF-Token'] = token;
    }
  }
  return config;
});

export default apiClient;
