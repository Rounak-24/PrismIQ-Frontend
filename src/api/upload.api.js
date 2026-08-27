import axiosInstance, { USE_MOCK } from './axiosInstance';

export const uploadApi = {
  uploadFile: async (file, workspaceId, onProgress) => {
    if (USE_MOCK && onProgress) {
      // Intercept and generate simulated progress increments
      for (let p = 0; p <= 100; p += 10) {
        onProgress({ loaded: p, total: 100 });
        await new Promise((resolve) => setTimeout(resolve, 150));
      }
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('workspaceId', workspaceId);

    const response = await axiosInstance.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (!USE_MOCK && onProgress) {
          onProgress(progressEvent);
        }
      },
    });
    return response.data;
  },

  getUploadedFiles: async (workspaceId) => {
    const response = await axiosInstance.get('/upload/files', {
      params: { workspaceId }
    });
    return response.data;
  },

  deleteFile: async (fileId) => {
    const response = await axiosInstance.delete(`/upload/files/${fileId}`);
    return response.data;
  },

  getFileMessages: async (fileId) => {
    const response = await axiosInstance.get(`/upload/files/${fileId}/messages`);
    return response.data;
  },

  startFileChat: async (fileId, workspaceId, title) => {
    const response = await axiosInstance.post('/upload/files/chat', { fileId, workspaceId, title });
    return response.data;
  },
};
export default uploadApi;
