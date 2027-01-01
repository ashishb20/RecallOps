import api from './api';
// Create new task
export const createTask = async (taskData) => {
  try {
    const response = await api.post('/api/tasks', taskData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to create task' };
  }
};

// Get all tasks
export const getAllTasks = async (params = {}) => {
  try {
    const response = await api.get('/api/tasks', { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to fetch tasks' };
  }
};

// Fetch every page of tasks so library and analytics derive from complete data.
// ponytail: capped at 50 pages (5000 cards); add server-side aggregates if the library outgrows that.
export const getAllTasksComplete = async () => {
  const limit = 100;
  const maxPages = 50;
  const all = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const data = await getAllTasks({ page, limit });
    const batch = data?.tasks || [];
    all.push(...batch);
    if (!data?.pagination?.hasNext) break;
  }
  return all;
};

// Get today's reviews
export const getTodayReviews = async () => {
  try {
    const response = await api.get('/api/tasks/today');
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to fetch today\'s reviews' };
  }
};

// Get upcoming reviews
export const getUpcomingReviews = async () => {
  try {
    const response = await api.get('/api/tasks/upcoming');
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to fetch upcoming reviews' };
  }
};

// Get unified dashboard data
export const getDashboardData = async () => {
  try {
    const response = await api.get('/api/tasks/dashboard');
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to fetch dashboard data' };
  }
};

// Get task statistics
export const getTaskStats = async () => {
  try {
    const response = await api.get('/api/tasks/stats');
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to fetch statistics' };
  }
};

// Mark task as reviewed
export const markAsReviewed = async (taskId) => {
  try {
    const response = await api.put(`/api/tasks/${taskId}/review`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to mark as reviewed' };
  }
};

// Update task
export const updateTask = async (taskId, taskData) => {
  try {
    const response = await api.put(`/api/tasks/${taskId}`, taskData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to update task' };
  }
};

// Delete task
export const deleteTask = async (taskId) => {
  try {
    const response = await api.delete(`/api/tasks/${taskId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to delete task' };
  }
};