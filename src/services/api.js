// خدمة API للتواصل مع خلفية Django
const API_BASE_URL = 'http://localhost:8001/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = localStorage.getItem('access_token');
  }

  // إعداد الرؤوس الافتراضية
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  // طلب HTTP عام
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: this.getHeaders(),
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (response.status === 401) {
        // انتهت صلاحية الرمز المميز
        this.logout();
        throw new Error('انتهت صلاحية الجلسة');
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // طلبات GET
  async get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  // طلبات POST
  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // طلبات PUT
  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // طلبات PATCH
  async patch(endpoint, data) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // طلبات DELETE
  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  // تسجيل الدخول
  async login(email, password) {
    try {
      const response = await this.post('/users/login/', {
        email,
        password,
      });

      if (response.access) {
        this.token = response.access;
        localStorage.setItem('access_token', response.access);
        localStorage.setItem('refresh_token', response.refresh);
        localStorage.setItem('user', JSON.stringify(response.user));
      }

      return response;
    } catch (error) {
      throw error;
    }
  }

  // تسجيل الخروج
  logout() {
    this.token = null;
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  }

  // تحديث الرمز المميز
  async refreshToken() {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
      throw new Error('لا يوجد رمز تحديث');
    }

    try {
      const response = await this.post('/users/token/refresh/', {
        refresh: refreshToken,
      });

      this.token = response.access;
      localStorage.setItem('access_token', response.access);
      return response;
    } catch (error) {
      this.logout();
      throw error;
    }
  }

  // الحصول على المستخدم الحالي
  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  // التحقق من تسجيل الدخول
  isAuthenticated() {
    return !!this.token;
  }

  // === خدمات المستخدمين ===
  async getUsers(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.get(`/users/?${queryString}`);
  }

  async getUser(id) {
    return this.get(`/users/${id}/`);
  }

  async createUser(userData) {
    return this.post('/users/', userData);
  }

  async updateUser(id, userData) {
    return this.patch(`/users/${id}/`, userData);
  }

  async deleteUser(id) {
    return this.delete(`/users/${id}/`);
  }

  async getUserStats() {
    return this.get('/users/stats/');
  }

  // === خدمات المشاريع ===
  async getProjects(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.get(`/projects/?${queryString}`);
  }

  async getProject(id) {
    return this.get(`/projects/${id}/`);
  }

  async createProject(projectData) {
    return this.post('/projects/', projectData);
  }

  async updateProject(id, projectData) {
    return this.patch(`/projects/${id}/`, projectData);
  }

  async deleteProject(id) {
    return this.delete(`/projects/${id}/`);
  }

  async getProjectStats() {
    return this.get('/projects/stats/');
  }

  async getMyProjects() {
    return this.get('/projects/my-projects/');
  }

  async updateProjectProgress(projectId, progress) {
    return this.patch(`/projects/${projectId}/progress/`, { progress_percentage: progress });
  }

  async getProjectTimeline(projectId) {
    return this.get(`/projects/${projectId}/timeline/`);
  }

  // === خدمات المهام ===
  async getTasks(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.get(`/projects/tasks/?${queryString}`);
  }

  async getTask(id) {
    return this.get(`/projects/tasks/${id}/`);
  }

  async createTask(taskData) {
    return this.post('/projects/tasks/', taskData);
  }

  async updateTask(id, taskData) {
    return this.patch(`/projects/tasks/${id}/`, taskData);
  }

  async deleteTask(id) {
    return this.delete(`/projects/tasks/${id}/`);
  }

  async getMyTasks() {
    return this.get('/projects/tasks/my-tasks/');
  }

  async updateTaskStatus(taskId, status) {
    return this.patch(`/projects/tasks/${taskId}/status/`, { status });
  }

  // === خدمات فئات المشاريع ===
  async getProjectCategories() {
    return this.get('/projects/categories/');
  }

  async createProjectCategory(categoryData) {
    return this.post('/projects/categories/', categoryData);
  }

  // === خدمات تسجيل الوقت ===
  async getTimeEntries(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.get(`/projects/time-entries/?${queryString}`);
  }

  async createTimeEntry(timeEntryData) {
    return this.post('/projects/time-entries/', timeEntryData);
  }

  // === خدمات التقارير ===
  async getDashboardStats() {
    return this.get('/reporting/dashboard-stats/');
  }

  async getProjectReport(projectId) {
    return this.get(`/reporting/projects/${projectId}/`);
  }

  async getUserReport(userId) {
    return this.get(`/reporting/users/${userId}/`);
  }
}

// إنشاء مثيل واحد من الخدمة
const apiService = new ApiService();

export default apiService;
