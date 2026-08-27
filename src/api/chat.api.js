import axiosInstance from './axiosInstance';

export const chatApi = {
  getSessions: async (workspaceId) => {
    const response = await axiosInstance.get('/chat/sessions', {
      params: { workspaceId }
    });
    return response.data;
  },

  createSession: async (title, workspaceId, supabaseFileName) => {
    const response = await axiosInstance.post('/chat/sessions', { title, workspaceId, supabaseFileName });
    return response.data;
  },

  deleteSession: async (sessionId) => {
    const response = await axiosInstance.delete(`/chat/sessions/${sessionId}`);
    return response.data;
  },

  updateSession: async (sessionId, body) => {
    const response = await axiosInstance.put(`/chat/sessions/${sessionId}`, body);
    return response.data;
  },

  getSessionMessages: async (sessionId) => {
    const response = await axiosInstance.get(`/chat/sessions/${sessionId}/messages`);
    return response.data;
  },

  sendMessage: async (sessionId, text) => {
    const response = await axiosInstance.post(`/chat/sessions/${sessionId}/messages`, {
      sender: 'user',
      text,
    });
    return response.data;
  },
};
export default chatApi;
