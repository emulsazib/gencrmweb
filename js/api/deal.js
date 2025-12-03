/**
 * Deal API
 */

import Http from '../utils/http.js';

const DealAPI = {
    getAll() {
        return Http.get('/deal');
    },

    getById(id) {
        return Http.get(`/deal/${id}`);
    },

    create(data) {
        return Http.post('/deal', data);
    },

    update(id, data) {
        return Http.put(`/deal/${id}`, data);
    },

    delete(id) {
        return Http.delete(`/deal/${id}`);
    },

    move(id, status) {
        return Http.put(`/deal/${id}/move`, { status });
    }
};

export default DealAPI;
