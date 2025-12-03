/**
 * Calendar Page Logic
 */

import Layout from '../utils/layout.js';
import Http from '../utils/http.js';
import UI from '../utils/ui.js';

document.addEventListener('DOMContentLoaded', () => {
    Layout.init();
    renderCalendar();
});

function renderCalendar() {
    const grid = document.getElementById('calendar-days');
    grid.innerHTML = '';

    // Simple static render for demo purposes
    // In a real app, we would calculate days based on current month/year
    const daysInMonth = 31;
    const startDay = 3; // Wednesday

    // Empty cells for previous month
    for (let i = 0; i < startDay; i++) {
        const div = document.createElement('div');
        div.className = 'h-32 bg-gray-50 dark:bg-gray-800/50 rounded-lg opacity-50';
        grid.appendChild(div);
    }

    // Days
    for (let i = 1; i <= daysInMonth; i++) {
        const div = document.createElement('div');
        div.className = 'h-32 border border-gray-100 dark:border-gray-700 rounded-lg p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors relative group cursor-pointer';

        let eventsHtml = '';
        if (i === 5 || i === 12 || i === 20) {
            eventsHtml = `<div class="mt-1 space-y-1">
                <div class="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-1 py-0.5 rounded truncate">Team Meeting</div>
            </div>`;
        }

        div.innerHTML = `
            <span class="text-sm text-gray-700 dark:text-gray-300 font-medium">${i}</span>
            ${eventsHtml}
            <button class="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 text-primary-600 hover:text-primary-700 transition-opacity">
                <i class="fas fa-plus-circle"></i>
            </button>
        `;
        grid.appendChild(div);
    }
}
