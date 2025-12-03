/**
 * Tickets Page Logic
 */

import Layout from '../utils/layout.js';
import SupportAPI from '../api/support.js';
import UI from '../utils/ui.js';

let currentTicketId = null;

document.addEventListener('DOMContentLoaded', () => {
    Layout.init();
    loadTickets();
    setupModal();
});

async function loadTickets() {
    const tableBody = document.getElementById('ticket-table-body');

    try {
        let tickets = [];
        try {
            const response = await SupportAPI.getAll();
            tickets = response.data || response;
        } catch (e) {
            console.warn('Using mock ticket data');
            tickets = [
                { id: 1, subject: 'Cannot access dashboard', customer: 'John Doe', status: 'Open', priority: 'High', description: 'I get a 500 error when accessing the dashboard.' },
                { id: 2, subject: 'Billing question', customer: 'Jane Smith', status: 'Closed', priority: 'Low', description: 'How do I download my invoice?' },
            ];
        }

        tableBody.innerHTML = '';

        if (tickets.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" class="px-6 py-4 text-center text-gray-500">No tickets found</td></tr>`;
            return;
        }

        tickets.forEach(ticket => {
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer';
            tr.onclick = () => openModal(ticket);

            const statusColors = {
                'Open': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
                'Closed': 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
                'Pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
            };

            tr.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">${ticket.subject}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">${ticket.customer}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[ticket.status] || statusColors['Open']}">
                        ${ticket.status}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">${ticket.priority}</td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button class="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300">View</button>
                </td>
            `;
            tableBody.appendChild(tr);
        });

    } catch (error) {
        console.error('Error loading tickets:', error);
        UI.showToast('Failed to load tickets', 'error');
    }
}

function setupModal() {
    const modal = document.getElementById('ticket-modal');
    const closeBtn = document.getElementById('close-ticket-btn');
    const replyBtn = document.getElementById('send-reply-btn');
    const backdrop = document.getElementById('modal-backdrop');

    const closeModal = () => {
        modal.classList.add('hidden');
        currentTicketId = null;
    };

    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);

    replyBtn.addEventListener('click', async () => {
        const message = document.getElementById('reply-input').value;
        if (!message) return;

        try {
            UI.showLoading(true);
            await SupportAPI.reply(currentTicketId, message);
            UI.showToast('Reply sent', 'success');

            // Add reply to list (optimistic)
            const repliesContainer = document.getElementById('modal-replies');
            const div = document.createElement('div');
            div.className = 'bg-white dark:bg-gray-800 p-2 rounded shadow-sm border border-gray-200 dark:border-gray-700';
            div.innerHTML = `<p class="text-sm text-gray-800 dark:text-white">${message}</p><p class="text-xs text-gray-400 mt-1">Just now</p>`;
            repliesContainer.appendChild(div);

            document.getElementById('reply-input').value = '';
        } catch (error) {
            UI.showToast('Failed to send reply', 'error');
        } finally {
            UI.showLoading(false);
        }
    });
}

function openModal(ticket) {
    currentTicketId = ticket.id;
    document.getElementById('modal-title').textContent = ticket.subject;
    document.getElementById('modal-description').textContent = ticket.description;
    document.getElementById('modal-status').textContent = ticket.status;

    // Clear replies
    document.getElementById('modal-replies').innerHTML = '<p class="text-xs text-gray-400">No replies yet.</p>';

    document.getElementById('ticket-modal').classList.remove('hidden');
}
