/**
 * Customers Page Logic
 */

import Layout from '../utils/layout.js';
import CustomerAPI from '../api/customer.js';
import UI from '../utils/ui.js';

document.addEventListener('DOMContentLoaded', () => {
    Layout.init();
    loadCustomers();
    setupModal();
});

async function loadCustomers() {
    const tableBody = document.getElementById('customer-table-body');

    try {
        // Mock data fallback
        let customers = [];
        try {
            const response = await CustomerAPI.getAll();
            customers = response.data || response; // Handle array or paginated object
        } catch (e) {
            console.warn('Using mock customer data');
            customers = [
                { id: 1, name: 'John Doe', email: 'john@example.com', phone: '123-456-7890', company: 'Acme Inc' },
                { id: 2, name: 'Jane Smith', email: 'jane@example.com', phone: '987-654-3210', company: 'Global Corp' },
            ];
        }

        tableBody.innerHTML = '';

        if (customers.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" class="px-6 py-4 text-center text-gray-500">No customers found</td></tr>`;
            return;
        }

        customers.forEach(customer => {
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors';
            tr.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                        <div class="flex-shrink-0 h-10 w-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-primary-600 dark:text-primary-300 font-bold">
                            ${customer.name.charAt(0).toUpperCase()}
                        </div>
                        <div class="ml-4">
                            <div class="text-sm font-medium text-gray-900 dark:text-white">${customer.name}</div>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">${customer.email}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">${customer.phone || '-'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">${customer.company || '-'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button class="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300 mr-3 edit-btn" data-id="${customer.id}">Edit</button>
                    <button class="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 delete-btn" data-id="${customer.id}">Delete</button>
                </td>
            `;
            tableBody.appendChild(tr);
        });

        // Bind events
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => openModal(btn.dataset.id, customers));
        });
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => deleteCustomer(btn.dataset.id));
        });

    } catch (error) {
        console.error('Error loading customers:', error);
        UI.showToast('Failed to load customers', 'error');
        tableBody.innerHTML = `<tr><td colspan="5" class="px-6 py-4 text-center text-red-500">Error loading data</td></tr>`;
    }
}

function setupModal() {
    const modal = document.getElementById('customer-modal');
    const addBtn = document.getElementById('add-customer-btn');
    const cancelBtn = document.getElementById('cancel-customer-btn');
    const saveBtn = document.getElementById('save-customer-btn');
    const backdrop = document.getElementById('modal-backdrop');

    const closeModal = () => {
        modal.classList.add('hidden');
        document.getElementById('customer-form').reset();
        document.getElementById('customer-id').value = '';
        document.getElementById('modal-title').textContent = 'Add Customer';
    };

    addBtn.addEventListener('click', () => {
        modal.classList.remove('hidden');
    });

    cancelBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);

    saveBtn.addEventListener('click', async () => {
        const id = document.getElementById('customer-id').value;
        const data = {
            name: document.getElementById('customer-name').value,
            email: document.getElementById('customer-email').value,
            phone: document.getElementById('customer-phone').value,
            company: document.getElementById('customer-company').value,
        };

        if (!data.name || !data.email) {
            UI.showToast('Name and Email are required', 'warning');
            return;
        }

        try {
            UI.showLoading(true);
            if (id) {
                await CustomerAPI.update(id, data);
                UI.showToast('Customer updated successfully', 'success');
            } else {
                await CustomerAPI.create(data);
                UI.showToast('Customer created successfully', 'success');
            }
            closeModal();
            loadCustomers();
        } catch (error) {
            UI.showToast(error.message || 'Operation failed', 'error');
        } finally {
            UI.showLoading(false);
        }
    });
}

function openModal(id, customers) {
    const customer = customers.find(c => c.id == id);
    if (!customer) return;

    document.getElementById('customer-id').value = customer.id;
    document.getElementById('customer-name').value = customer.name;
    document.getElementById('customer-email').value = customer.email;
    document.getElementById('customer-phone').value = customer.phone || '';
    document.getElementById('customer-company').value = customer.company || '';

    document.getElementById('modal-title').textContent = 'Edit Customer';
    document.getElementById('customer-modal').classList.remove('hidden');
}

async function deleteCustomer(id) {
    if (!confirm('Are you sure you want to delete this customer?')) return;

    try {
        UI.showLoading(true);
        await CustomerAPI.delete(id);
        UI.showToast('Customer deleted successfully', 'success');
        loadCustomers();
    } catch (error) {
        UI.showToast(error.message || 'Delete failed', 'error');
    } finally {
        UI.showLoading(false);
    }
}
