/**
 * Departments Page Logic
 */

import Layout from '../utils/layout.js';
import DepartmentAPI from '../api/department.js';
import UI from '../utils/ui.js';

document.addEventListener('DOMContentLoaded', () => {
    Layout.init();
    loadDepartments();
    setupModal();
});

async function loadDepartments() {
    const grid = document.getElementById('department-grid');

    try {
        let departments = [];
        try {
            const response = await DepartmentAPI.getAll();
            departments = response.data || response;
        } catch (e) {
            console.warn('Using mock department data');
            departments = [
                { id: 1, name: 'Sales', description: 'Sales and Marketing team' },
                { id: 2, name: 'Engineering', description: 'Product development and engineering' },
                { id: 3, name: 'Customer Support', description: 'Client handling and support tickets' },
            ];
        }

        grid.innerHTML = '';

        if (departments.length === 0) {
            grid.innerHTML = `<div class="col-span-full text-center py-10 text-gray-500">No departments found</div>`;
            return;
        }

        departments.forEach(dept => {
            const card = document.createElement('div');
            card.className = 'bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 hover:shadow-md transition-shadow';
            card.innerHTML = `
                <div class="flex justify-between items-start mb-4">
                    <div class="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                        <i class="fas fa-building text-primary-600 dark:text-primary-400 text-xl"></i>
                    </div>
                    <div class="flex space-x-2">
                        <button class="text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors edit-btn" data-id="${dept.id}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors delete-btn" data-id="${dept.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <h3 class="text-lg font-bold text-gray-800 dark:text-white mb-2">${dept.name}</h3>
                <p class="text-gray-500 dark:text-gray-400 text-sm">${dept.description || 'No description provided.'}</p>
            `;
            grid.appendChild(card);
        });

        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => openModal(btn.dataset.id, departments));
        });
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => deleteDepartment(btn.dataset.id));
        });

    } catch (error) {
        console.error('Error loading departments:', error);
        UI.showToast('Failed to load departments', 'error');
    }
}

function setupModal() {
    const modal = document.getElementById('department-modal');
    const addBtn = document.getElementById('add-department-btn');
    const cancelBtn = document.getElementById('cancel-department-btn');
    const saveBtn = document.getElementById('save-department-btn');
    const backdrop = document.getElementById('modal-backdrop');

    const closeModal = () => {
        modal.classList.add('hidden');
        document.getElementById('department-form').reset();
        document.getElementById('department-id').value = '';
        document.getElementById('modal-title').textContent = 'Add Department';
    };

    addBtn.addEventListener('click', () => {
        modal.classList.remove('hidden');
    });

    cancelBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);

    saveBtn.addEventListener('click', async () => {
        const id = document.getElementById('department-id').value;
        const data = {
            name: document.getElementById('department-name').value,
            description: document.getElementById('department-description').value,
        };

        if (!data.name) {
            UI.showToast('Name is required', 'warning');
            return;
        }

        try {
            UI.showLoading(true);
            if (id) {
                await DepartmentAPI.update(id, data);
                UI.showToast('Department updated successfully', 'success');
            } else {
                await DepartmentAPI.create(data);
                UI.showToast('Department created successfully', 'success');
            }
            closeModal();
            loadDepartments();
        } catch (error) {
            UI.showToast(error.message || 'Operation failed', 'error');
        } finally {
            UI.showLoading(false);
        }
    });
}

function openModal(id, departments) {
    const dept = departments.find(d => d.id == id);
    if (!dept) return;

    document.getElementById('department-id').value = dept.id;
    document.getElementById('department-name').value = dept.name;
    document.getElementById('department-description').value = dept.description || '';

    document.getElementById('modal-title').textContent = 'Edit Department';
    document.getElementById('department-modal').classList.remove('hidden');
}

async function deleteDepartment(id) {
    if (!confirm('Are you sure you want to delete this department?')) return;

    try {
        UI.showLoading(true);
        await DepartmentAPI.delete(id);
        UI.showToast('Department deleted successfully', 'success');
        loadDepartments();
    } catch (error) {
        UI.showToast(error.message || 'Delete failed', 'error');
    } finally {
        UI.showLoading(false);
    }
}
