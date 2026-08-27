import axiosInstance from './axiosInstance';

export const workspaceApi = {
  getSettings: async () => {
    const response = await axiosInstance.get('/workspace/settings');
    return response.data;
  },

  updateSettings: async (settings) => {
    const response = await axiosInstance.put('/workspace/settings', settings);
    return response.data;
  },

  getWorkspaces: async () => {
    const response = await axiosInstance.get('/workspaces');
    return response.data;
  },

  createWorkspace: async (data) => {
    const payload = {
      title: data?.name || data?.title || ''
    };
    const response = await axiosInstance.post('/workspaces', payload);
    return response.data;
  },

  getUserWorkspaces: async (userId) => {
    const response = await axiosInstance.get(`/users/${userId}/workspaces`);
    return response.data;
  },

  getWorkspaceMembers: async (workspaceId) => {
    const response = await axiosInstance.get(`/workspaces/${workspaceId}/members`);
    return response.data;
  },

  updateWorkspace: async (id, data) => {
    const payload = {
      title: data?.name || data?.title || ''
    };
    const response = await axiosInstance.put(`/workspaces/${id}`, payload);
    return response.data;
  },

  deleteWorkspace: async (id) => {
    const response = await axiosInstance.delete(`/workspaces/${id}`);
    return response.data;
  },

  getUsers: async () => {
    const response = await axiosInstance.get('/workspaces/users');
    return response.data;
  },

  inviteUser: async (user) => {
    const response = await axiosInstance.post('/workspaces/invite', user);
    return response.data;
  },

  updateUser: async (data) => {
    const response = await axiosInstance.put('/workspaces/users', data);
    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await axiosInstance.delete(`/workspaces/users/${userId}`);
    return response.data;
  },

  deleteUserFromWorkspace: async (userId, workspaceId) => {
    const response = await axiosInstance.post('/workspaces/users/delete', { userId, workspaceId });
    return response.data;
  },

  joinWorkspace: async (token, email, password, name) => {
    const response = await axiosInstance.post('/workspaces/join', { token, email, password, name });
    return response.data;
  },

  getSentInvitations: async (workspaceId) => {
    const response = await axiosInstance.get('/invitation/sent', { params: { workspaceId } });
    return response.data;
  },

  deleteSentInvitation: async (invitationId) => {
    const response = await axiosInstance.delete(`/invitation/sent/${invitationId}`);
    return response.data;
  },

  getReceivedInvitations: async () => {
    const response = await axiosInstance.get('/invitation/recieved');
    return response.data;
  },

  declineReceivedInvitation: async (invitationId) => {
    const response = await axiosInstance.put(`/invitation/decline/${invitationId}`, { status: 'DECLINED' });
    return response.data;
  },

  acceptReceivedInvitation: async (invitationId) => {
    const response = await axiosInstance.post(`/invitation/accept/${invitationId}`);
    return response.data;
  },

  leaveWorkspace: async (workspaceId, role) => {
    const response = await axiosInstance.post(`/workspaces/leave/${workspaceId}`, { role });
    return response.data;
  },
};
export default workspaceApi;
