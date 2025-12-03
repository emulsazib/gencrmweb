/**
 * Dashboard Page Logic
 */
import AuthAPI from '../api/auth.js';
import UI from '../utils/ui.js';
import Storage from '../utils/storage.js';
import Http from '../utils/http.js';

document.addEventListener('DOMContentLoaded', async () => {
    // Auth Check
    const token = Storage.getToken();
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    // Initialize Theme
    UI.initTheme();

    // Setup User Info
    const user = Storage.getUser();
    if (user) {
        document.getElementById('user-name').textContent = user.name || user.email || 'User';
    }

    // Logout Handler
    document.getElementById('logout-btn').addEventListener('click', () => {
        AuthAPI.logout();
    });

    // Theme Toggle
    document.getElementById('theme-toggle').addEventListener('click', () => {
        UI.toggleTheme();
    });

    // Fetch Stats (Mock implementation for now, replace with actual API calls later)
    try {
        // Example: const stats = await Http.get('/superuser/dashboard');
        // For now, just setting some values to show it works
        document.getElementById('stat-customers').textContent = '124';
        document.getElementById('stat-deals').textContent = '45';
        document.getElementById('stat-tasks').textContent = '12';
        document.getElementById('stat-tickets').textContent = '5';
    } catch (error) {
        console.error('Failed to fetch stats:', error);
    }
});
