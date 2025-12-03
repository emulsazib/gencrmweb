/**
 * Department API
 */

import Http from '../utils/http.js';

const DepartmentAPI = {
    getAll() {
        return Http.get('/department');
    },

    getById(id) {
        return Http.get(`/department/${id}`);
    },

    create(data) {
        return Http.post('/department', data);
    },

    update(id, data) {
        return Http.put(`/department/${id}`, data);
    },

    delete(id) {
        return Http.delete(`/department/${id}`);
    }
};

export default DepartmentAPI;
