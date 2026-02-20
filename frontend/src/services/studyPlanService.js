/**
 * Study Plan Service
 * Handles all study plan API calls
 */

import api from './api';

const studyPlanService = {
  /**
   * Create a new study plan
   * @param {Object} planData - { subject, dailyTargetHours, priority, deadline }
   * @returns {Promise}
   */
  create: async (planData) => {
    const response = await api.post('/study-plan', planData);
    return response.data;
  },

  /**
   * Get all study plans for current user
   * @param {Object} params - Query params (page, limit, priority, subject)
   * @returns {Promise}
   */
  getAll: async (params = {}) => {
    const response = await api.get('/study-plan', { params });
    return response.data;
  },

  /**
   * Get single study plan by ID
   * @param {String} id - Study plan ID
   * @returns {Promise}
   */
  getById: async (id) => {
    const response = await api.get(`/study-plan/${id}`);
    return response.data;
  },

  /**
   * Update study plan
   * @param {String} id - Study plan ID
   * @param {Object} planData - Updated data
   * @returns {Promise}
   */
  update: async (id, planData) => {
    const response = await api.put(`/study-plan/${id}`, planData);
    return response.data;
  },

  /**
   * Delete study plan
   * @param {String} id - Study plan ID
   * @returns {Promise}
   */
  delete: async (id) => {
    const response = await api.delete(`/study-plan/${id}`);
    return response.data;
  },
};

export default studyPlanService;
