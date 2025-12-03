/**
 * Conversation API
 */

import Http from '../utils/http.js';

const ConversationAPI = {
    getAll() {
        return Http.get('/conversation');
    },

    getById(id) {
        return Http.get(`/conversation/${id}`);
    },

    getMessages(id) {
        return Http.get(`/conversation/${id}/messages`);
    },

    sendMessage(id, content) {
        return Http.post(`/conversation/${id}/messages`, { content });
    },

    updateStatus(id, status) {
        return Http.put(`/conversation/${id}`, { status });
    },

    assign(id, employeeId) {
        return Http.put(`/conversation/${id}/assign`, { employeeId });
    }
};

export default ConversationAPI;
