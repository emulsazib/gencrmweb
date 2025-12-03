/**
 * Employees Page Logic
 */

import Layout from '../utils/layout.js';
import EmployeeAPI from '../api/employee.js';
import UI from '../utils/ui.js';

document.addEventListener('DOMContentLoaded', () => {
    Layout.init();
    loadEmployees();
    setupModal();
});

async function loadEmployees() {
    const tableBody = document.getElementById('employee-table-body');

    try {
        let employees = [];
        try {
            const response = await EmployeeAPI.getAll();
            employees = response.data || response;
        } catch (e) {
            console.warn('Using mock employee data');
            employees = [
                { id: 1, name: 'Alice Johnson', email: 'alice@gencrm.com', role: 'Manager', department: 'Sales' },
                { id: 2, name: 'Bob Williams', email: 'bob@gencrm.com', role: 'Employee', department: 'Support' },
            ];
        }

        tableBody.innerHTML = '';

        if (employees.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" class="px-6 py-4 text-center text-gray-500">No employees found</td></tr>`;
            return;
        }

        employees.forEach(employee => {
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors';
            tr.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                        <div class="flex-shrink-0 h-10 w-10 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center text-purple-600 dark:text-purple-300 font-bold">
                            ${employee.name.charAt(0).toUpperCase()}
                        </div>
                        <div class="ml-4">
                            <div class="text-sm font-medium text-gray-900 dark:text-white">${employee.name}</div>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">${employee.email}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        ${employee.role}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">${employee.department || '-'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button class="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300 mr-3 edit-btn" data-id="${employee.id}">Edit</button>
                    <button class="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 delete-btn" data-id="${employee.id}">Delete</button>
                </td>
            `;
            tableBody.appendChild(tr);
        });

        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => openModal(btn.dataset.id, employees));
        });
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => deleteEmployee(btn.dataset.id));
        });

    } catch (error) {
        console.error('Error loading employees:', error);
        UI.showToast('Failed to load employees', 'error');
    }
}

function setupModal() {
    const modal = document.getElementById('employee-modal');
    const addBtn = document.getElementById('add-employee-btn');
    const cancelBtn = document.getElementById('cancel-employee-btn');
    const saveBtn = document.getElementById('save-employee-btn');
    const backdrop = document.getElementById('modal-backdrop');

    const closeModal = () => {
        modal.classList.add('hidden');
        document.getElementById('employee-form').reset();
        document.getElementById('employee-id').value = '';
        document.getElementById('modal-title').textContent = 'Add Employee';
    };

    addBtn.addEventListener('click', () => {
        modal.classList.remove('hidden');
    });

    cancelBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);

    saveBtn.addEventListener('click', async () => {
        const id = document.getElementById('employee-id').value;
        const data = {
            name: document.getElementById('employee-name').value,
            email: document.getElementById('employee-email').value,
            role: document.getElementById('employee-role').value,
            department: document.getElementById('employee-department').value,
        };

        if (!data.name || !data.email) {
            UI.showToast('Name and Email are required', 'warning');
            return;
        }

        try {
            UI.showLoading(true);
            if (id) {
                await EmployeeAPI.update(id, data);
                UI.showToast('Employee updated successfully', 'success');
            } else {
                await EmployeeAPI.create(data);
                UI.showToast('Employee created successfully', 'success');
            }
            closeModal();
            loadEmployees();
        } catch (error) {
            UI.showToast(error.message || 'Operation failed', 'error');
        } finally {
            UI.showLoading(false);
        }
    });
}

function openModal(id, employees) {
    const employee = employees.find(e => e.id == id);
    if (!employee) return;

    document.getElementById('employee-id').value = employee.id;
    document.getElementById('employee-name').value = employee.name;
    document.getElementById('employee-email').value = employee.email;
    document.getElementById('employee-role').value = employee.role || 'Employee';
    document.getElementById('employee-department').value = employee.department || '';

    document.getElementById('modal-title').textContent = 'Edit Employee';
    document.getElementById('employee-modal').classList.remove('hidden');
}

async function deleteEmployee(id) {
    if (!confirm('Are you sure you want to delete this employee?')) return;

    try {
        UI.showLoading(true);
        await EmployeeAPI.delete(id);
        UI.showToast('Employee deleted successfully', 'success');
        loadEmployees();
    } catch (error) {
        UI.showToast(error.message || 'Delete failed', 'error');
    } finally {
        UI.showLoading(false);
    }
}
