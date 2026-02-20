/**
 * Focus Session Service
 * Handles all focus session API calls
 */

import api from './api';

const focusService = {
  /**
   * Start a new focus session
   * @param {Object} data - { subject, notes }
   * @returns {Promise}
   */
  startSession: async (data) => {
    const response = await api.post('/focus/start', data);
    return response.data;
  },

  /**
   * End an active focus session
   * @param {Object} data - { sessionId, notes }
   * @returns {Promise}
   */
  endSession: async (data = {}) => {
    const response = await api.post('/focus/end', data);
    return response.data;
  },

  /**
   * Get focus session history
   * @param {Object} params - Query params (page, limit, subject, startDate, endDate)
   * @returns {Promise}
   */
  getHistory: async (params = {}) => {
    const response = await api.get('/focus/history', { params });
    return response.data;
  },

  /**
   * Get current active session
   * @returns {Promise}
   */
  getActiveSession: async () => {
    const response = await api.get('/focus/active');
    return response.data;
  },
};

export default focusService;
