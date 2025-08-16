// API Service for FocusTrack
class APIService {
    constructor() {
        this.baseUrl = '/api';
        this.csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;
    }

    async _handleResponse(response) {
        if (!response.ok) {
            let errorData;
            try {
                errorData = await response.json();
            } catch (e) {
                errorData = { error: response.statusText };
            }
            throw new Error(errorData.error || 'Something went wrong');
        }
        return response.json();
    }

    async get(endpoint) {
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': this.csrfToken
            },
            credentials: 'same-origin'
        });
        return this._handleResponse(response);
    }

    async post(endpoint, data) {
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': this.csrfToken
            },
            credentials: 'same-origin',
            body: JSON.stringify(data)
        });
        return this._handleResponse(response);
    }

    async put(endpoint, data) {
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': this.csrfToken
            },
            credentials: 'same-origin',
            body: JSON.stringify(data)
        });
        return this._handleResponse(response);
    }

    async delete(endpoint) {
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': this.csrfToken
            },
            credentials: 'same-origin'
        });
        return this._handleResponse(response);
    }

    // Task API methods
    async getTasks() {
        return this.get('/tasks/');
    }

    async createTask(taskData) {
        return this.post('/tasks/', taskData);
    }

    async updateTask(id, taskData) {
        return this.put(`/tasks/${id}`, taskData);
    }

    async deleteTask(id) {
        return this.delete(`/tasks/${id}`);
    }

    async toggleTaskCompletion(id, completed) {
        return this.put(`/tasks/${id}`, { completed });
    }

    // Time block API methods
    async getTimeBlocks() {
        return this.get('/time_blocks/');
    }

    async createTimeBlock(blockData) {
        return this.post('/time_blocks/', blockData);
    }

    async updateTimeBlock(id, blockData) {
        return this.put(`/time_blocks/${id}`, blockData);
    }

    async deleteTimeBlock(id) {
        return this.delete(`/time_blocks/${id}`);
    }

    // Analytics API methods
    async getAnalyticsStats() {
        return this.get('/analytics/stats');
    }

    async getAchievements() {
        return this.get('/analytics/achievements');
    }

    async updateAchievement(id, achievementData) {
        return this.put(`/analytics/achievements/${id}`, achievementData);
    }

    // User API methods
    async getUserProfile() {
        return this.get('/user/profile');
    }

    async updateUserProfile(userData) {
        return this.put('/user/profile', userData);
    }

    async getUserSubscription() {
        return this.get('/user/subscription');
    }

    async upgradeSubscription(plan) {
        return this.post('/user/subscription', { plan });
    }
}

// Initialize API service
const api = new APIService();
export default api;