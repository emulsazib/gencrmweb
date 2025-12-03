/**
 * Layout Utility
 * Injects Sidebar and Navbar into pages.
 */

import AuthAPI from '../api/auth.js';
import Storage from './storage.js';

const Layout = {
    init() {
        // Check Auth
        if (!AuthAPI.isAuthenticated()) {
            window.location.href = '/login.html';
            return;
        }

        const appContainer = document.getElementById('app');
        if (!appContainer) return;

        // Wrap content in a main container
        const content = appContainer.innerHTML;
        appContainer.innerHTML = '';
        appContainer.className = 'flex h-screen bg-gray-100 dark:bg-gray-900 font-sans overflow-hidden';

        // Create Sidebar
        const sidebar = this.createSidebar();
        appContainer.appendChild(sidebar);

        // Create Main Content Area
        const mainContent = document.createElement('div');
        mainContent.className = 'flex-1 flex flex-col overflow-hidden';

        // Create Navbar
        const navbar = this.createNavbar();
        mainContent.appendChild(navbar);

        // Content Wrapper
        const contentWrapper = document.createElement('main');
        contentWrapper.className = 'flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-6';
        contentWrapper.innerHTML = content;
        mainContent.appendChild(contentWrapper);

        appContainer.appendChild(mainContent);

        this.highlightActiveLink();
        this.initThemeToggle();
    },

    createSidebar() {
        const sidebar = document.createElement('aside');
        sidebar.className = 'w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 hidden md:flex flex-col transition-all duration-300';

        sidebar.innerHTML = `
            <div class="h-16 flex items-center px-6 border-b border-gray-200 dark:border-gray-700">
                <i class="fas fa-cube text-primary-600 text-2xl mr-3"></i>
                <span class="text-xl font-bold text-gray-800 dark:text-white">genCRM</span>
            </div>
            
            <nav class="flex-1 overflow-y-auto py-4">
                <ul class="space-y-1 px-3">
                    ${this.getNavLinks().map(link => `
                        <li>
                            <a href="${link.href}" class="nav-link flex items-center px-4 py-3 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-primary-600 dark:hover:text-white transition-colors group">
                                <i class="${link.icon} w-6 text-lg group-hover:text-primary-600 dark:group-hover:text-white transition-colors"></i>
                                <span class="font-medium">${link.text}</span>
                            </a>
                        </li>
                    `).join('')}
                </ul>
            </nav>

            <div class="p-4 border-t border-gray-200 dark:border-gray-700">
                <button id="logout-btn" class="flex items-center w-full px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-colors">
                    <i class="fas fa-sign-out-alt w-6"></i>
                    <span class="font-medium">Logout</span>
                </button>
            </div>
        `;

        // Bind Logout
        setTimeout(() => {
            const logoutBtn = sidebar.querySelector('#logout-btn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', () => AuthAPI.logout());
            }
        }, 0);

        return sidebar;
    },

    createNavbar() {
        const user = Storage.getUser() || { name: 'User', email: 'user@example.com' };
        const navbar = document.createElement('header');
        navbar.className = 'h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-6 shadow-sm z-10';

        navbar.innerHTML = `
            <div class="flex items-center">
                <button class="md:hidden mr-4 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white">
                    <i class="fas fa-bars text-xl"></i>
                </button>
                <h2 class="text-xl font-semibold text-gray-800 dark:text-white capitalize" id="page-title">Dashboard</h2>
            </div>

            <div class="flex items-center space-x-4">
                <button id="theme-toggle" class="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                    <i class="fas fa-moon dark:hidden"></i>
                    <i class="fas fa-sun hidden dark:block"></i>
                </button>
                
                <div class="relative group">
                    <button class="flex items-center space-x-3 focus:outline-none">
                        <div class="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-primary-600 dark:text-primary-300 font-bold">
                            ${user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <span class="hidden md:block text-sm font-medium text-gray-700 dark:text-gray-200">${user.name}</span>
                        <i class="fas fa-chevron-down text-xs text-gray-400"></i>
                    </button>
                </div>
            </div>
        `;

        return navbar;
    },

    getNavLinks() {
        return [
            { href: 'dashboard.html', icon: 'fas fa-th-large', text: 'Dashboard' },
            { href: 'customers.html', icon: 'fas fa-users', text: 'Customers' },
            { href: 'deals.html', icon: 'fas fa-handshake', text: 'Deals' },
            { href: 'tasks.html', icon: 'fas fa-tasks', text: 'Tasks' },
            { href: 'employees.html', icon: 'fas fa-user-tie', text: 'Employees' },
            { href: 'departments.html', icon: 'fas fa-building', text: 'Departments' },
            { href: 'conversations.html', icon: 'fas fa-comments', text: 'Conversations' },
            { href: 'calendar.html', icon: 'fas fa-calendar-alt', text: 'Calendar' },
            { href: 'tickets.html', icon: 'fas fa-ticket-alt', text: 'Tickets' },
            { href: 'settings.html', icon: 'fas fa-cog', text: 'Settings' },
        ];
    },

    highlightActiveLink() {
        const currentPath = window.location.pathname.split('/').pop() || 'dashboard.html';
        const links = document.querySelectorAll('.nav-link');

        links.forEach(link => {
            if (link.getAttribute('href') === currentPath) {
                link.classList.add('bg-primary-50', 'text-primary-600', 'dark:bg-primary-900/20', 'dark:text-primary-400');
                link.classList.remove('text-gray-600', 'dark:text-gray-300');

                // Update Page Title
                const titleEl = document.getElementById('page-title');
                if (titleEl) {
                    titleEl.textContent = link.querySelector('span').textContent;
                }
            }
        });
    },

    initThemeToggle() {
        const themeToggle = document.getElementById('theme-toggle');
        const html = document.documentElement;

        // Check saved theme
        const savedTheme = Storage.getTheme();
        if (savedTheme === 'dark') {
            html.classList.add('dark');
        }

        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                html.classList.toggle('dark');
                const isDark = html.classList.contains('dark');
                Storage.setTheme(isDark ? 'dark' : 'light');
            });
        }
    }
};

export default Layout;
