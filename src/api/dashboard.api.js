import axiosInstance from './axiosInstance';

export const dashboardApi = {
  getDashboards: async (workspaceId) => {
    const response = await axiosInstance.get('/dashboards', {
      params: { workspaceId },
    });
    return response.data;
  },

  getDashboardById: async (id) => {
    const response = await axiosInstance.get(`/dashboards/${id}`);
    return response.data;
  },

  saveDashboard: async (dashboard) => {
    const response = await axiosInstance.post('/dashboards/save', dashboard);
    return response.data;
  },

  deleteDashboard: async (id) => {
    const response = await axiosInstance.delete(`/dashboards/delete/${id}`);
    return response.data;
  },
};
export default dashboardApi;
