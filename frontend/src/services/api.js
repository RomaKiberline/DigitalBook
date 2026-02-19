import axios from 'axios';

const API_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response && error.code === 'NETWORK_ERROR') {
      console.error('Backend is not available:', error.message);
      return Promise.reject(new Error('Сервер недоступний. Спробуйте пізніше.'));
    }
    
    if (error.response?.status === 401) {
      console.log('401 Unauthorized - clearing session and redirecting to login');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    if (error.response?.status === 403) {
      console.log('403 Forbidden - admin access required');
    }
    
    return Promise.reject(error);
  }
);

export const achievementService = {
  getAll: async (filters = {}) => {
    const { category, year, faculty, search, page = 1, limit = 12 } = filters;
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (year) params.append('year', year);
    if (faculty) params.append('faculty', faculty);
    if (search) params.append('search', search);
    params.append('page', page);
    params.append('limit', limit);

    return await api.get(`/api/achievements?${params}`);
  },

  getById: async (id) => {
    return api.get(`/api/achievements/${id}`);
  },

  create: async (data) => {
    const payload = {
      student_name: data.studentName || data.student_name || '',
      faculty: data.faculty || '',
      group_name: data.group || data.group_name || data.groupName || '',
      event_name: data.eventName || data.event_name || '',
      category: data.category || '',
      event_date: data.eventDate || data.event_date || null,
      location: data.location || '',
      result: data.result || '',
      description: data.description || '',
      year: data.year || new Date().getFullYear()
    };
    
    return api.post('/api/achievements', payload);
  },

  update: async (id, data) => {
    return api.put(`/api/achievements/${id}`, data);
  },

  delete: async (id) => {
    return api.delete(`/api/achievements/${id}`);
  },

  getSimilar: async (id, limit = 5) => {
    return api.get(`/api/achievements/${id}/similar?limit=${limit}`);
  }
};

export const statsService = {
  getTopFaculties: async () => {
    try {
      return await api.get('/api/stats/top-faculties');
    } catch {
      return { data: [] };
    }
  },

  getTopStudents: async () => {
    try {
      return await api.get('/api/stats/top-students');
    } catch {
      return { data: [] };
    }
  },

  getStats: async (year) => {
    try {
      return await api.get(`/api/stats?year=${year}`);
    } catch {
      return { data: { totalRecords: 0, totalStudents: 0, totalFaculties: 0 } };
    }
  },

  getChartData: async () => {
    try {
      return await api.get('/api/stats/chart-data');
    } catch {
      return { data: [] };
    }
  }
};

export const authService = {
  login: async (usernameOrEmail, password) => {
    console.log('Attempting login with:', { usernameOrEmail, password: '***' });
    try {
      const response = await api.post('/api/auth/login', { 
        username: usernameOrEmail,
        email: usernameOrEmail,
        password
      });
      console.log('Login response:', response);
      console.log('Response data:', response.data);
      
      const user = response.data?.data?.user;
      console.log('Extracted user:', user);
      
      if (user) {
        localStorage.setItem('user', JSON.stringify(user));
      }
      return response;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  register: async (name, email, password, role, facultyId, groupName) => {
    const response = await api.post('/api/auth/register', {
      username: email,  
      email: email,
      password: password,
      full_name: name,  
      role: role,
      faculty_id: facultyId,
      group_name: groupName
    });
    
    const user = response.data?.data?.user;
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    }
    return response;
  },

  logout: async () => {
    await api.post('/api/auth/logout');
    localStorage.removeItem('user');
    return Promise.resolve();
  },

  getCurrentUser: async () => {
    return api.get('/api/auth/me');
  },

  getUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
};

export const facultyService = {
  getAll: async () => {
    try {
      return await api.get('/api/faculties');
    } catch {
      return { data: [] };
    }
  }
};

export default api;
