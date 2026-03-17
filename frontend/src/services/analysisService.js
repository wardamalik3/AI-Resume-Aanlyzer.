import api from '../utils/api';

export const analysisService = {
  analyzeResume: async (resumeId) => {
    // Triggers a new analysis
    const response = await api.post(`/analyses/${resumeId}`);
    return response.data;
  },

  getAnalysis: async (resumeId) => {
    // Fetches an existing analysis
    const response = await api.get(`/analyses/${resumeId}`);
    return response.data;
  }
};
