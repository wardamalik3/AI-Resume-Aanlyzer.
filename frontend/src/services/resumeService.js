import api from '../utils/api';

export const resumeService = {
  uploadResume: async (file, title, onUploadProgress) => {
    const formData = new FormData();
    formData.append('resumeFile', file);
    if (title) formData.append('title', title);

    const response = await api.post('/resumes/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });
    return response.data;
  },

  getResumes: async () => {
    const response = await api.get('/resumes');
    return response.data;
  },

  getResumeById: async (id) => {
    const response = await api.get(`/resumes/${id}`);
    return response.data;
  }
};
