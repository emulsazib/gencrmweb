/**
 * ZegoCloud API
 */

import Http from '../utils/http.js';

const ZegoCloudAPI = {
    getToken(userId) {
        return Http.post('/zegocloud/token', { userId });
    },

    getCallLogs() {
        return Http.get('/zegocloud/logs');
    }
};

export default ZegoCloudAPI;
