/**
 * Task API
 */

import Http from '../utils/http.js';

const TaskAPI = {
    getAll() {
        return Http.get('/task');
    },

    getById(id) {
        return Http.get(`/task/${id}`);
    },

    create(data) {
        return Http.post('/task', data);
    },

    update(id, data) {
        return Http.put(`/task/${id}`, data);
    },

    delete(id) {
        return Http.delete(`/task/${id}`);
    },

    move(id, status) {
        return Http.put(`/task/${id}/move`, { status });
    }
};

export default TaskAPI;
