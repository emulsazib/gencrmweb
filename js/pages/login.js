/**
 * Login Page Logic
 */
import AuthAPI from '../api/auth.js';
import UI from '../utils/ui.js';
import Storage from '../utils/storage.js';

document.addEventListener('DOMContentLoaded', () => {
    // Check if already logged in
    if (Storage.getToken()) {
        window.location.href = 'dashboard.html';
        return;
    }

    // Initialize Theme
    UI.initTheme();

    const loginForm = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const submitBtn = loginForm.querySelector('button[type="submit"]');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();

        if (!email || !password) {
            UI.showToast('Please enter both email and password', 'warning');
            return;
        }

        try {
            UI.showLoading(submitBtn);
            await AuthAPI.login(email, password);
            UI.showToast('Login successful! Redirecting...', 'success');

            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } catch (error) {
            // Error is already handled/toasted in Http/AuthAPI
            console.error(error);
        } finally {
            UI.hideLoading(submitBtn);
        }
    });
});
