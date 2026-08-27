import axiosInstance from './axiosInstance';

export const authApi = {
  login: async (email, password) => {
    const response = await axiosInstance.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (name, email, password, organization) => {
    console.log(`[authApi.register] calling POST /auth/register at ${new Date().toISOString()}`);
    const response = await axiosInstance.post('/auth/register', { name, email, password, organization });
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await axiosInstance.post('/auth/forgot-password', { email });
    return response.data;
  },

  verifyOtp: async (email, otp) => {
    const response = await axiosInstance.post('/auth/verify-otp', { email, otp });
    return response.data;
  },

  resetPassword: async (email, otp, password, confirmPassword) => {
    const response = await axiosInstance.post('/auth/reset-password', { email, otp, password, confirmPassword });
    return response.data;
  },

  verifyEmail: async (token) => {
    const response = await axiosInstance.post(`/auth/verify-email?token=${token}`);
    return response.data;
  },

  logout: async () => {
    const response = await axiosInstance.post('/auth/logout');
    return response.data;
  },

  sendVerificationEmail: async () => {
    const response = await axiosInstance.post('/auth/send-veriy-email');
    return response.data;
  },

  updateProfile: async (userData) => {
    const response = await axiosInstance.put('/users/profile', userData);
    return response.data;
  },

  deactivate: async () => {
    const response = await axiosInstance.post('/users/deactivate');
    return response.data;
  },

  recoverAccount: async (email) => {
    const response = await axiosInstance.post('/users/recover', { email });
    return response.data;
  },
};
export default authApi;
