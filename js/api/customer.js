/**
 * Customer API
 */

import Http from '../utils/http.js';

const CustomerAPI = {
    getAll(params = {}) {
        // Convert params to query string
        const queryString = new URLSearchParams(params).toString();
        return Http.get(`/customer?${queryString}`);
    },

    getById(id) {
        return Http.get(`/customer/${id}`);
    },

    create(data) {
        return Http.post('/customer', data);
    },

    update(id, data) {
        return Http.put(`/customer/${id}`, data);
    },

    delete(id) {
        return Http.delete(`/customer/${id}`);
    }
};

export default CustomerAPI;
