/**
 * Tasks Page Logic (Kanban)
 */

import Layout from '../utils/layout.js';
import TaskAPI from '../api/task.js';
import UI from '../utils/ui.js';

let allTasks = [];

document.addEventListener('DOMContentLoaded', () => {
    Layout.init();
    loadTasks();
    setupModal();
    setupDragAndDrop();
});

async function loadTasks() {
    try {
        try {
            const response = await TaskAPI.getAll();
            allTasks = response.data || response;
        } catch (e) {
            console.warn('Using mock task data');
            allTasks = [
                { id: 1, title: 'Fix login bug', description: 'User cannot login with special chars', priority: 'High', status: 'To Do' },
                { id: 2, title: 'Update documentation', description: 'Add new API endpoints', priority: 'Low', status: 'Doing' },
                { id: 3, title: 'Deploy to staging', description: 'Prepare release v1.2', priority: 'Medium', status: 'Done' },
            ];
        }

        renderBoard();
    } catch (error) {
        console.error('Error loading tasks:', error);
        UI.showToast('Failed to load tasks', 'error');
    }
}

function renderBoard() {
    // Clear columns
    ['To Do', 'Doing', 'Done'].forEach(status => {
        const id = status.replace(' ', '').toLowerCase();
        const col = document.getElementById(`col-${id}`);
        if (col) col.innerHTML = '';
        const count = document.getElementById(`count-${id}`);
        if (count) count.textContent = '0';
    });

    allTasks.forEach(task => {
        const status = task.status || 'To Do';
        const id = status.replace(' ', '').toLowerCase();
        const col = document.getElementById(`col-${id}`);

        if (col) {
            const card = createTaskCard(task);
            col.appendChild(card);
        }
    });

    // Update counts
    ['To Do', 'Doing', 'Done'].forEach(status => {
        const count = allTasks.filter(t => t.status === status).length;
        const id = status.replace(' ', '').toLowerCase();
        const countEl = document.getElementById(`count-${id}`);
        if (countEl) countEl.textContent = count;
    });
}

function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'bg-white dark:bg-gray-700 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 cursor-move hover:shadow-md transition-shadow group';
    card.draggable = true;
    card.dataset.id = task.id;

    const priorityColors = {
        'High': 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400',
        'Medium': 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400',
        'Low': 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400'
    };

    const priorityClass = priorityColors[task.priority] || priorityColors['Low'];

    card.innerHTML = `
        <div class="flex justify-between items-start mb-2">
            <h4 class="font-medium text-gray-800 dark:text-white">${task.title}</h4>
            <button class="text-gray-400 hover:text-primary-500 opacity-0 group-hover:opacity-100 transition-opacity edit-btn">
                <i class="fas fa-pencil-alt text-xs"></i>
            </button>
        </div>
        <p class="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">${task.description || ''}</p>
        <div class="flex justify-between items-center text-sm">
            <span class="px-2 py-0.5 rounded text-xs font-medium ${priorityClass}">${task.priority}</span>
        </div>
    `;

    card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', task.id);
        e.dataTransfer.effectAllowed = 'move';
        card.classList.add('opacity-50');
    });

    card.addEventListener('dragend', () => {
        card.classList.remove('opacity-50');
    });

    card.querySelector('.edit-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        openModal(task.id);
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

            const taskId = e.dataTransfer.getData('text/plain');
            const newStatus = col.dataset.status;

            const task = allTasks.find(t => t.id == taskId);
            if (task && task.status !== newStatus) {
                // Optimistic update
                const oldStatus = task.status;
                task.status = newStatus;
                renderBoard();

                try {
                    await TaskAPI.move(taskId, newStatus);
                    UI.showToast(`Moved to ${newStatus}`, 'success');
                } catch (error) {
                    // Revert
                    task.status = oldStatus;
                    renderBoard();
                    UI.showToast('Failed to move task', 'error');
                }
            }
        });
    });
}

function setupModal() {
    const modal = document.getElementById('task-modal');
    const addBtn = document.getElementById('add-task-btn');
    const cancelBtn = document.getElementById('cancel-task-btn');
    const saveBtn = document.getElementById('save-task-btn');
    const backdrop = document.getElementById('modal-backdrop');

    const closeModal = () => {
        modal.classList.add('hidden');
        document.getElementById('task-form').reset();
        document.getElementById('task-id').value = '';
        document.getElementById('modal-title').textContent = 'Add Task';
    };

    addBtn.addEventListener('click', () => {
        modal.classList.remove('hidden');
    });

    cancelBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);

    saveBtn.addEventListener('click', async () => {
        const id = document.getElementById('task-id').value;
        const data = {
            title: document.getElementById('task-title').value,
            description: document.getElementById('task-description').value,
            priority: document.getElementById('task-priority').value,
            status: document.getElementById('task-status').value,
        };

        if (!data.title) {
            UI.showToast('Title is required', 'warning');
            return;
        }

        try {
            UI.showLoading(true);
            if (id) {
                await TaskAPI.update(id, data);
                const idx = allTasks.findIndex(t => t.id == id);
                if (idx !== -1) allTasks[idx] = { ...allTasks[idx], ...data };
                UI.showToast('Task updated successfully', 'success');
            } else {
                const res = await TaskAPI.create(data);
                allTasks.push(res.data || { ...data, id: Date.now() });
                UI.showToast('Task created successfully', 'success');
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
    const task = allTasks.find(t => t.id == id);
    if (!task) return;

    document.getElementById('task-id').value = task.id;
    document.getElementById('task-title').value = task.title;
    document.getElementById('task-description').value = task.description || '';
    document.getElementById('task-priority').value = task.priority;
    document.getElementById('task-status').value = task.status;

    document.getElementById('modal-title').textContent = 'Edit Task';
    document.getElementById('task-modal').classList.remove('hidden');
}
