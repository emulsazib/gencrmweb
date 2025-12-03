/**
 * Login Page Logic
 */

import AuthAPI from '../api/auth.js';
import UI from '../utils/ui.js';

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            if (!email || !password) {
                UI.showToast('Please fill in all fields', 'warning');
                return;
            }

            try {
                UI.showLoading(true);
                await AuthAPI.login(email, password);
                UI.showToast('Login successful! Redirecting...', 'success');

                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } catch (error) {
                UI.showToast(error.message || 'Login failed', 'error');
            } finally {
                UI.showLoading(false);
            }
        });
    }
});
