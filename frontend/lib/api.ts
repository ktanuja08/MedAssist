import axios from 'axios';

const getApiBaseUrl = () => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    // If we're on a network IP, use that same IP for the backend
    return `http://${hostname}:5000/api`;
  }
  return 'http://localhost:5000/api';
};

const API_BASE_URL = getApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  console.log(`[API Request] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor to handle 401s
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn('API Error: 401 Unauthorized. Redirecting to login...');
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        // Only redirect if we are not already on the login or register page
        if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
          window.location.href = '/login';
        }
      }
    } else {
      console.error('API Error:', error.response?.status, error.response?.data || error.message);
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data: any) => api.patch('/auth/profile', data),
};

export interface Medication {
  _id: string;
  medicineName: string;
  dosage: string;
  timing: string;
  instruction: string;
  taken: boolean;
  status: 'upcoming' | 'taken' | 'missed' | 'due';
  nextReminder?: string;
  duration?: string;
  frequency?: string;
  startDate?: string;
  createdAt: string;
}

export const medicationApi = {
  getAll: () => api.get<Medication[]>('/medications'),
  getReminders: () => api.get<Medication[]>('/medications/reminders'),
  add: (data: Partial<Medication>) => api.post<Medication>('/medications', data),
  markAsTaken: (id: string) => api.put<Medication>(`/medications/${id}/taken`),
  generateSchedule: (prescriptionText: string) => 
    api.post<{ schedule: string }>('/medications/generate-schedule', { prescriptionText }),
  uploadPrescription: (file: File) => {
    const formData = new FormData();
    formData.append('prescription', file);
    return api.post<{ schedule: string }>('/medications/upload-prescription', formData);
  },
  triggerDemoNotification: () => api.post('/medications/trigger-demo'),
};


export default api;
