/**
 * Employee API
 */

import Http from '../utils/http.js';

const EmployeeAPI = {
    getAll(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return Http.get(`/employee?${queryString}`);
    },

    getById(id) {
        return Http.get(`/employee/${id}`);
    },

    create(data) {
        return Http.post('/employee', data);
    },

    update(id, data) {
        return Http.put(`/employee/${id}`, data);
    },

    delete(id) {
        return Http.delete(`/employee/${id}`);
    }
};

export default EmployeeAPI;
