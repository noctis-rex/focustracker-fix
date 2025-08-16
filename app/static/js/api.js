class Api {
    constructor() {
        this.baseUrl = '/api';
    }

    async _request(method, url, data = null) {
        const config = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        };

        if (data) {
            config.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(this.baseUrl + url, config);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Something went wrong');
            }
            return response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    getTasks() {
        return this._request('GET', '/tasks/');
    }

    createTask(taskData) {
        return this._request('POST', '/tasks/', taskData);
    }

    updateTask(taskId, taskData) {
        return this._request('PUT', `/tasks/${taskId}`, taskData);
    }

    deleteTask(taskId) {
        return this._request('DELETE', `/tasks/${taskId}`);
    }

    getTimeBlocks() {
        return this._request('GET', '/time_blocks/');
    }

    createTimeBlock(timeBlockData) {
        return this._request('POST', '/time_blocks/', timeBlockData);
    }

    updateTimeBlock(timeBlockId, timeBlockData) {
        return this._request('PUT', `/time_blocks/${timeBlockId}`, timeBlockData);
    }

    deleteTimeBlock(timeBlockId) {
        return this._request('DELETE', `/time_blocks/${timeBlockId}`);
    }

    getAnalytics() {
        return this._request('GET', '/analytics/stats');
    }

    getAchievements() {
        return this._request('GET', '/analytics/achievements');
    }

    getUserProfile() {
        return this._request('GET', '/user/profile');
    }

    updateUserProfile(profileData) {
        return this._request('PUT', '/user/profile', profileData);
    }
}

const api = new Api();