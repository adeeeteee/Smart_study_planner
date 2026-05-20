// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// Token management
function getToken() {
  return localStorage.getItem('auth_token');
}

function setToken(token) {
  localStorage.setItem('auth_token', token);
}

function removeToken() {
  localStorage.removeItem('auth_token');
}

function getHeaders() {
  const headers = {
    'Content-Type': 'application/json'
  };
  
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
}

// API Helper function
async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: getHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// ========== AUTH API ==========
const AuthAPI = {
  async register(name, email, password) {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    
    if (data.token) {
      setToken(data.token);
    }
    
    return data;
  },

  async login(email, password) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    
    if (data.token) {
      setToken(data.token);
    }
    
    return data;
  },

  async getCurrentUser() {
    return await apiRequest('/auth/me');
  },

  async updateProfile(name) {
    return await apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({ name })
    });
  },

  logout() {
    removeToken();
  },

  isAuthenticated() {
    return !!getToken();
  }
};

// ========== TASK API ==========
const TaskAPI = {
  async getAll() {
    return await apiRequest('/tasks');
  },

  async create(taskData) {
    return await apiRequest('/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData)
    });
  },

  async update(id, taskData) {
    return await apiRequest(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(taskData)
    });
  },

  async delete(id) {
    return await apiRequest(`/tasks/${id}`, {
      method: 'DELETE'
    });
  }
};

// ========== NOTE API ==========
const NoteAPI = {
  async getAll() {
    return await apiRequest('/notes');
  },

  async create(content) {
    return await apiRequest('/notes', {
      method: 'POST',
      body: JSON.stringify({ content })
    });
  },

  async delete(id) {
    return await apiRequest(`/notes/${id}`, {
      method: 'DELETE'
    });
  }
};

// ========== SUBJECT API ==========
const SubjectAPI = {
  async getAll() {
    return await apiRequest('/subjects');
  },

  async create(subjectData) {
    return await apiRequest('/subjects', {
      method: 'POST',
      body: JSON.stringify(subjectData)
    });
  },

  async delete(id) {
    return await apiRequest(`/subjects/${id}`, {
      method: 'DELETE'
    });
  }
};
