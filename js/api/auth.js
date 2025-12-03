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

            // Assuming response contains { token, user } or similar
            // Adjust based on actual API response structure
            if (response.token) {
                Storage.setToken(response.token);
                if (response.user) {
                    Storage.setUser(response.user);
                }
                return response;
            } else {
                throw new Error('No token received');
            }
        } catch (error) {
            throw error;
        }
    },

    async superuserLogin(email, password) {
        try {
            const response = await Http.post('/auth/superuser/login', { email, password });
            if (response.token) {
                Storage.setToken(response.token);
                if (response.user) {
                    Storage.setUser(response.user);
                }
                return response;
            } else {
                throw new Error('No token received');
            }
        } catch (error) {
            throw error;
        }
    },

    logout() {
        Storage.clearAuth();
        window.location.href = 'login.html';
    }
};

export default AuthAPI;
