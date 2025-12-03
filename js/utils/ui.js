/**
 * UI Utility
 * Handles Toasts, Loaders, and Theme switching.
 */
import Storage from './storage.js';

const UI = {
    // Toast Notification
    showToast(message, type = 'info') {
        // Create toast container if it doesn't exist
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'fixed top-5 right-5 z-50 flex flex-col gap-2';
            document.body.appendChild(container);
        }

        // Create toast element
        const toast = document.createElement('div');

        // Colors based on type
        const colors = {
            success: 'bg-green-500',
            error: 'bg-red-500',
            info: 'bg-blue-500',
            warning: 'bg-yellow-500'
        };

        const colorClass = colors[type] || colors.info;

        toast.className = `${colorClass} text-white px-6 py-3 rounded-lg shadow-lg transform transition-all duration-300 translate-x-full opacity-0 flex items-center`;
        toast.innerHTML = `
            <span class="mr-2">
                ${type === 'success' ? '<i class="fas fa-check-circle"></i>' :
                type === 'error' ? '<i class="fas fa-exclamation-circle"></i>' :
                    '<i class="fas fa-info-circle"></i>'}
            </span>
            <span>${message}</span>
        `;

        container.appendChild(toast);

        // Animate in
        requestAnimationFrame(() => {
            toast.classList.remove('translate-x-full', 'opacity-0');
        });

        // Remove after 3 seconds
        setTimeout(() => {
            toast.classList.add('translate-x-full', 'opacity-0');
            setTimeout(() => {
                container.removeChild(toast);
                if (container.childNodes.length === 0) {
                    container.remove();
                }
            }, 300);
        }, 3000);
    },

    // Loading Spinner
    showLoading(element) {
        if (!element) return;
        element.dataset.originalContent = element.innerHTML;
        element.disabled = true;
        element.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Loading...`;
    },

    hideLoading(element) {
        if (!element) return;
        if (element.dataset.originalContent) {
            element.innerHTML = element.dataset.originalContent;
        }
        element.disabled = false;
    },

    // Theme Management
    initTheme() {
        const theme = Storage.getTheme();
        if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    },

    toggleTheme() {
        if (document.documentElement.classList.contains('dark')) {
            document.documentElement.classList.remove('dark');
            Storage.setTheme('light');
        } else {
            document.documentElement.classList.add('dark');
            Storage.setTheme('dark');
        }
    }
};

export default UI;
