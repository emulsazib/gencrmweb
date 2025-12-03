/**
 * Auth API
 * Handles login, logout, and user session.
 */

import Http from '../utils/http.js';
import Storage from '../utils/storage.js';

const AuthAPI = {
    async login(email, password) {
        try {
            const response = await Http.post('/auth/login', { email, password });
            if (response.token) {
                Storage.setToken(response.token);
                Storage.setUser(response.user);
            }
            return response;
        } catch (error) {
            throw error;
        }
    },

    async superUserLogin(email, password) {
        try {
            const response = await Http.post('/auth/superuser/login', { email, password });
            if (response.token) {
                Storage.setToken(response.token);
                Storage.setUser(response.user);
            }
            return response;
        } catch (error) {
            throw error;
        }
    },

    logout() {
        Storage.clearAuth();
        window.location.href = '/login.html';
    },

    isAuthenticated() {
        return !!Storage.getToken();
    }
};

export default AuthAPI;
