/**
 * Dashboard Page Logic
 */

import Layout from '../utils/layout.js';
import Http from '../utils/http.js';
import UI from '../utils/ui.js';

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Layout (Sidebar, Navbar, Auth Check)
    Layout.init();

    // Fetch Dashboard Stats
    await loadDashboardStats();

    // Initialize Charts
    initCharts();
});

async function loadDashboardStats() {
    try {
        // Mocking the response if API fails or is not ready yet
        // In production, this would be: const stats = await Http.get('/superuser/dashboard');

        // For now, let's try to fetch, and fallback to mock data if it fails (since backend might not be running)
        let stats;
        try {
            stats = await Http.get('/superuser/dashboard');
        } catch (e) {
            console.warn('Failed to fetch dashboard stats, using mock data', e);
            stats = {
                customers: 124,
                deals: 45,
                tasks: 12,
                tickets: 8
            };
        }

        document.getElementById('stat-customers').textContent = stats.customers || 0;
        document.getElementById('stat-deals').textContent = stats.deals || 0;
        document.getElementById('stat-tasks').textContent = stats.tasks || 0;
        document.getElementById('stat-tickets').textContent = stats.tickets || 0;

    } catch (error) {
        console.error('Error loading dashboard:', error);
        UI.showToast('Failed to load dashboard data', 'error');
    }
}

function initCharts() {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Revenue',
                data: [12000, 19000, 3000, 5000, 2000, 30000],
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}
