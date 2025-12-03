/**
 * Deals Page Logic (Kanban)
 */

import Layout from '../utils/layout.js';
import DealAPI from '../api/deal.js';
import UI from '../utils/ui.js';

let allDeals = [];

document.addEventListener('DOMContentLoaded', () => {
    Layout.init();
    loadDeals();
    setupModal();
    setupDragAndDrop();
});

async function loadDeals() {
    try {
        try {
            const response = await DealAPI.getAll();
            allDeals = response.data || response;
        } catch (e) {
            console.warn('Using mock deal data');
            allDeals = [
                { id: 1, title: 'Website Redesign', value: 5000, status: 'Lead' },
                { id: 2, title: 'Mobile App', value: 12000, status: 'Negotiation' },
                { id: 3, title: 'SEO Audit', value: 1500, status: 'Won' },
                { id: 4, title: 'Consulting', value: 3000, status: 'Lead' },
            ];
        }

        renderBoard();
    } catch (error) {
        console.error('Error loading deals:', error);
        UI.showToast('Failed to load deals', 'error');
    }
}

function renderBoard() {
    // Clear columns
    ['Lead', 'Negotiation', 'Won', 'Lost'].forEach(status => {
        const col = document.getElementById(`col-${status.toLowerCase()}`);
        if (col) col.innerHTML = '';
        const count = document.getElementById(`count-${status.toLowerCase()}`);
        if (count) count.textContent = '0';
    });

    allDeals.forEach(deal => {
        const status = deal.status || 'Lead';
        const colId = `col-${status.toLowerCase()}`;
        const col = document.getElementById(colId);

        if (col) {
            const card = createDealCard(deal);
            col.appendChild(card);
        }
    });

    // Update counts
    ['Lead', 'Negotiation', 'Won', 'Lost'].forEach(status => {
        const count = allDeals.filter(d => d.status === status).length;
        const countEl = document.getElementById(`count-${status.toLowerCase()}`);
        if (countEl) countEl.textContent = count;
    });
}

function createDealCard(deal) {
    const card = document.createElement('div');
    card.className = 'bg-white dark:bg-gray-700 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 cursor-move hover:shadow-md transition-shadow group';
    card.draggable = true;
    card.dataset.id = deal.id;

    card.innerHTML = `
        <div class="flex justify-between items-start mb-2">
            <h4 class="font-medium text-gray-800 dark:text-white">${deal.title}</h4>
            <button class="text-gray-400 hover:text-primary-500 opacity-0 group-hover:opacity-100 transition-opacity edit-btn">
                <i class="fas fa-pencil-alt text-xs"></i>
            </button>
        </div>
        <div class="flex justify-between items-center text-sm">
            <span class="text-gray-500 dark:text-gray-400 font-medium">${UI.formatCurrency(deal.value)}</span>
            <div class="flex -space-x-2">
                 <div class="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-600 border-2 border-white dark:border-gray-700 flex items-center justify-center text-xs">
                    <i class="fas fa-user text-gray-500 dark:text-gray-400 text-[10px]"></i>
                 </div>
            </div>
        </div>
    `;

    card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', deal.id);
        e.dataTransfer.effectAllowed = 'move';
        card.classList.add('opacity-50');
    });

    card.addEventListener('dragend', () => {
        card.classList.remove('opacity-50');
    });

    card.querySelector('.edit-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        openModal(deal.id);
    });

    return card;
}

function setupDragAndDrop() {
    const columns = document.querySelectorAll('.kanban-column');

    columns.forEach(col => {
        col.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            col.classList.add('bg-gray-100', 'dark:bg-gray-700/50');
        });

        col.addEventListener('dragleave', () => {
            col.classList.remove('bg-gray-100', 'dark:bg-gray-700/50');
        });

        col.addEventListener('drop', async (e) => {
            e.preventDefault();
            col.classList.remove('bg-gray-100', 'dark:bg-gray-700/50');

            const dealId = e.dataTransfer.getData('text/plain');
            const newStatus = col.dataset.status;

            const deal = allDeals.find(d => d.id == dealId);
            if (deal && deal.status !== newStatus) {
                // Optimistic update
                const oldStatus = deal.status;
                deal.status = newStatus;
                renderBoard();

                try {
                    await DealAPI.move(dealId, newStatus);
                    UI.showToast(`Moved to ${newStatus}`, 'success');
                } catch (error) {
                    // Revert
                    deal.status = oldStatus;
                    renderBoard();
                    UI.showToast('Failed to move deal', 'error');
                }
            }
        });
    });
}

function setupModal() {
    const modal = document.getElementById('deal-modal');
    const addBtn = document.getElementById('add-deal-btn');
    const cancelBtn = document.getElementById('cancel-deal-btn');
    const saveBtn = document.getElementById('save-deal-btn');
    const backdrop = document.getElementById('modal-backdrop');

    const closeModal = () => {
        modal.classList.add('hidden');
        document.getElementById('deal-form').reset();
        document.getElementById('deal-id').value = '';
        document.getElementById('modal-title').textContent = 'Add Deal';
    };

    addBtn.addEventListener('click', () => {
        modal.classList.remove('hidden');
    });

    cancelBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);

    saveBtn.addEventListener('click', async () => {
        const id = document.getElementById('deal-id').value;
        const data = {
            title: document.getElementById('deal-title').value,
            value: document.getElementById('deal-value').value,
            status: document.getElementById('deal-status').value,
        };

        if (!data.title) {
            UI.showToast('Title is required', 'warning');
            return;
        }

        try {
            UI.showLoading(true);
            if (id) {
                await DealAPI.update(id, data);
                // Update local state
                const idx = allDeals.findIndex(d => d.id == id);
                if (idx !== -1) allDeals[idx] = { ...allDeals[idx], ...data };
                UI.showToast('Deal updated successfully', 'success');
            } else {
                const res = await DealAPI.create(data);
                // Update local state
                allDeals.push(res.data || { ...data, id: Date.now() }); // Fallback ID if mock
                UI.showToast('Deal created successfully', 'success');
            }
            closeModal();
            renderBoard();
        } catch (error) {
            UI.showToast(error.message || 'Operation failed', 'error');
        } finally {
            UI.showLoading(false);
        }
    });
}

function openModal(id) {
    const deal = allDeals.find(d => d.id == id);
    if (!deal) return;

    document.getElementById('deal-id').value = deal.id;
    document.getElementById('deal-title').value = deal.title;
    document.getElementById('deal-value').value = deal.value;
    document.getElementById('deal-status').value = deal.status;

    document.getElementById('modal-title').textContent = 'Edit Deal';
    document.getElementById('deal-modal').classList.remove('hidden');
}
