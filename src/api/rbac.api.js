import axiosInstance from './axiosInstance';

export const rbacApi = {
  getRoles: async () => {
    const response = await axiosInstance.get('/rbac/roles');
    return response.data;
  },

  createRole: async (data) => {
    const response = await axiosInstance.post('/rbac/roles', data);
    return response.data;
  },

  updateRole: async (roleName, data) => {
    const response = await axiosInstance.put(`/rbac/roles/${roleName}`, data);
    return response.data;
  },

  deleteRole: async (roleName) => {
    const response = await axiosInstance.delete(`/rbac/roles/${roleName}`);
    return response.data;
  },
};

export default rbacApi;
