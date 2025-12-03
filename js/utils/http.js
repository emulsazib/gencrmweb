/**
 * HTTP Utility
 * Wrapper around fetch API with interceptors for Auth and Error handling.
 */

import Storage from './storage.js';

// Base URL - change this if your backend is running on a different port
const API_BASE_URL = 'http://localhost:3000/api';

class Http {
    static async request(endpoint, method = 'GET', body = null, customHeaders = {}) {
        const token = Storage.getToken();

        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            ...customHeaders
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            method,
            headers,
        };

        if (body) {
            config.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

            // Handle 401 Unauthorized - Redirect to login
            if (response.status === 401) {
                Storage.clearAuth();
                if (!window.location.pathname.includes('login.html')) {
                    window.location.href = '/login.html';
                }
                throw new Error('Session expired. Please login again.');
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || data.error || 'API Request Failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    static get(endpoint) {
        return this.request(endpoint, 'GET');
    }

    static post(endpoint, body) {
        return this.request(endpoint, 'POST', body);
    }

    static put(endpoint, body) {
        return this.request(endpoint, 'PUT', body);
    }

    static delete(endpoint) {
        return this.request(endpoint, 'DELETE');
    }

    static patch(endpoint, body) {
        return this.request(endpoint, 'PATCH', body);
    }
}

export default Http;
