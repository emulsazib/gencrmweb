/**
 * Support Ticket API
 */

import Http from '../utils/http.js';

const SupportAPI = {
    getAll() {
        return Http.get('/ticket');
    },

    getById(id) {
        return Http.get(`/ticket/${id}`);
    },

    create(data) {
        return Http.post('/ticket', data);
    },

    update(id, data) {
        return Http.put(`/ticket/${id}`, data);
    },

    reply(id, message) {
        return Http.post(`/ticket/${id}/reply`, { message });
    },

    changeStatus(id, status) {
        return Http.put(`/ticket/${id}/status`, { status });
    }
};

export default SupportAPI;
