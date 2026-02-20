/**
 * AI Service
 * Handles AI-powered study plan generation
 */

import api from './api';

const aiService = {
  /**
   * Generate AI-powered study plan
   * @param {Object} data - { subjects, hoursPerDay, examDate }
   * @returns {Promise}
   */
  generatePlan: async (data) => {
    const response = await api.post('/ai/generate-plan', data);
    return response.data;
  },
};

export default aiService;
