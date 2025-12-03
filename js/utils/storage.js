/**
 * Storage Utility
 * Handles localStorage operations for auth tokens and user data.
 */

const STORAGE_KEYS = {
    TOKEN: 'gencrm_token',
    USER: 'gencrm_user',
    THEME: 'gencrm_theme'
};

const Storage = {
    getToken() {
        return localStorage.getItem(STORAGE_KEYS.TOKEN);
    },

    setToken(token) {
        localStorage.setItem(STORAGE_KEYS.TOKEN, token);
    },

    removeToken() {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
    },

    getUser() {
        const user = localStorage.getItem(STORAGE_KEYS.USER);
        return user ? JSON.parse(user) : null;
    },

    setUser(user) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    },

    removeUser() {
        localStorage.removeItem(STORAGE_KEYS.USER);
    },

    getTheme() {
        return localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
    },

    setTheme(theme) {
        localStorage.setItem(STORAGE_KEYS.THEME, theme);
    },

    clearAuth() {
        this.removeToken();
        this.removeUser();
    }
};

export default Storage;
