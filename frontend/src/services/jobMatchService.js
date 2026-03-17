import api from '../utils/api';

export const jobMatchService = {
  calculateMatch: async (matchData) => {
    // Expected structure: { resumeId: '123', rawText: 'Job Description Text...', title: 'Job Title' }
    const response = await api.post('/jobs/match', matchData);
    return response.data;
  },

  getRecentMatches: async () => {
    const response = await api.get('/jobs/history');
    return response.data;
  }
};
