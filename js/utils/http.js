/**
 * HTTP Utility
 * Wrapper around fetch for consistent API calls.
 */
import CONFIG from '../config.js';
import Storage from './storage.js';
import UI from './ui.js';

const Http = {
    async request(endpoint, options = {}) {
        const url = `${CONFIG.API_BASE_URL}${endpoint}`;

        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        // Add Auth Token if available
        const token = Storage.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers
        };

        try {
            const response = await fetch(url, config);

            // Handle 401 Unauthorized
            if (response.status === 401) {
                Storage.clearAuth();
                window.location.href = '/public/login.html';
                return Promise.reject('Unauthorized');
            }

            const data = await response.json();

            if (!response.ok) {
                const errorMessage = data.message || data.error || 'Something went wrong';
                UI.showToast(errorMessage, 'error');
                return Promise.reject(errorMessage);
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            // Only show toast if it's not a manual redirect or handled error
            if (error !== 'Unauthorized') {
                UI.showToast(error.message || 'Network Error', 'error');
            }
            return Promise.reject(error);
        }
    },

    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },

    post(endpoint, body) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(body)
        });
    },

    put(endpoint, body) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body)
        });
    },

    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    },

    patch(endpoint, body) {
        return this.request(endpoint, {
            method: 'PATCH',
            body: JSON.stringify(body)
        });
    }
};

export default Http;
