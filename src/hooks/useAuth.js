import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import authApi from '../api/auth.api';
import workspaceApi from '../api/workspace.api';
import useAuthStore from '../store/authStore';
import { ROUTES } from '../constants/routes';

export const useAuth = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const loginMutation = useMutation({
    mutationFn: ({ email, password }) => authApi.login(email, password),
    onSuccess: async (data) => {
      console.log('[useAuth onSuccess] Raw data:', data);
      const rawUser = data?.user || data?.data?.user || data?.data || data;
      
      const checkVerified = (obj, name = 'object') => {
        if (!obj) {
          console.log(`[useAuth checkVerified] ${name} is null/undefined`);
          return undefined;
        }
        console.log(`[useAuth checkVerified] checking ${name}:`, obj);
        const keys = [
          'emailVerified', 'emailVerfied', 'isEmailVerified', 'isEmailVerfied', 
          'verified', 'is_verified', 'email_verified', 'email_verified_at', 
          'emailVerifiedAt', 'verified_at', 'verifiedAt', 'emailVerify', 
          'email_verify', 'isEmailVerify', 'is_email_verified'
        ];
        for (const key of keys) {
          if (obj[key] !== undefined && obj[key] !== null) {
            const val = obj[key];
            console.log(`[useAuth checkVerified] Found key "${key}" on ${name} with value:`, val);
            if (val === true || val === 'true' || val === 1 || val === '1') return true;
            if (val === false || val === 'false' || val === 0 || val === '0') return false;
            if (typeof val === 'string' && val.trim() !== '') return true;
          }
        }
        return undefined;
      };

      const resolvedUser = {
        id: rawUser?.id || rawUser?.userId || rawUser?.user_id || rawUser?._id || data?.id || data?.userId || data?.data?.id || 'usr-1',
        email: rawUser?.email || '',
        name: rawUser?.name || rawUser?.fullName || 'User',
        emailVerified: checkVerified(rawUser, 'rawUser') !== undefined 
          ? checkVerified(rawUser, 'rawUser') 
          : (checkVerified(data, 'data') !== undefined 
            ? checkVerified(data, 'data') 
            : (checkVerified(data?.data, 'data.data') !== undefined ? checkVerified(data?.data, 'data.data') : false)),
      };

      if (resolvedUser.id === 'usr-1' || !resolvedUser.email) {
        console.error('[useAuth onSuccess] Resolved user lacks valid ID or email. Aborting login.');
        toast.error('Invalid user data received from server.');
        return;
      }

      console.log('[useAuth onSuccess] Resolved user object to set in store:', resolvedUser);

      const token = data?.accessToken || 
                    data?.access_token || 
                    data?.token?.accessToken || 
                    data?.token?.access_token || 
                    data?.tokens?.accessToken || 
                    data?.tokens?.access_token || 
                    data?.token || 
                    data?.user?.accessToken || 
                    data?.user?.access_token || 
                    data?.data?.accessToken || 
                    data?.data?.access_token ||
                    data?.data?.token ||
                    data?.data?.access_token;

      const refresh = data?.refreshToken || 
                      data?.refresh_token || 
                      data?.token?.refreshToken || 
                      data?.token?.refresh_token || 
                      data?.tokens?.refreshToken || 
                      data?.tokens?.refresh_token || 
                      data?.user?.refreshToken || 
                      data?.user?.refresh_token || 
                      data?.data?.refreshToken || 
                      data?.data?.refresh_token ||
                      data?.data?.token?.refreshToken ||
                      data?.data?.refresh_token;

      // Seed sessionStorage temporarily so the axios request interceptor can attach the token
      sessionStorage.setItem('auth-storage', JSON.stringify({
        state: {
          user: resolvedUser,
          workspaces: [],
          accessToken: token,
          refreshToken: refresh,
          isAuthenticated: true,
        },
        version: 0,
      }));

      try {
        const workspacesRaw = await workspaceApi.getUserWorkspaces(resolvedUser.id);
        let workspaces = [];
        if (Array.isArray(workspacesRaw)) {
          workspaces = workspacesRaw;
        } else if (workspacesRaw) {
          if (Array.isArray(workspacesRaw.workspaces)) {
            workspaces = workspacesRaw.workspaces;
          } else if (Array.isArray(workspacesRaw.data)) {
            workspaces = workspacesRaw.data;
          } else if (workspacesRaw.data && Array.isArray(workspacesRaw.data.workspaces)) {
            workspaces = workspacesRaw.data.workspaces;
          }
        }
        const firstWsRole = workspaces && workspaces.length > 0 ? workspaces[0].role : 'Viewer';
        
        // Seed query cache so AppLayout query is skipped
        queryClient.setQueryData(['workspaces', resolvedUser.id], workspaces);

        setAuth(resolvedUser, workspaces, token, refresh);
        toast.success(`Welcome back, ${resolvedUser.name}!`);
        
        if (firstWsRole === 'Viewer') {
          navigate(ROUTES.DASHBOARD_HOME);
        } else {
          navigate(ROUTES.CHAT);
        }
      } catch (err) {
        console.error('Failed to load user workspaces', err);
        
        // Seed query cache with empty list on failure/404 so AppLayout query is skipped
        queryClient.setQueryData(['workspaces', resolvedUser.id], []);

        setAuth(resolvedUser, [], token, refresh);
        toast.success(`Welcome back, ${resolvedUser.name}!`);
        navigate(ROUTES.CHAT);
      }
    },
    onError: (error) => {
      // Handled globally by axios interceptor, but we can do extra logic here if needed
    },
  });

  const registerMutation = useMutation({
    mutationFn: ({ name, email, password, organization }) => {
      console.log('[registerMutation.mutationFn] calling authApi.register');
      console.trace();
      return authApi.register(name, email, password, organization);
    },
    onSuccess: async (data) => {
      console.log('[useAuth register onSuccess] Raw data:', data);
      const rawUser = data?.user || data?.data?.user || data?.data || data;

      const checkVerified = (obj) => {
        if (!obj) return undefined;
        const keys = [
          'emailVerified', 'emailVerfied', 'isEmailVerified', 'isEmailVerfied', 
          'verified', 'is_verified', 'email_verified', 'email_verified_at', 
          'emailVerifiedAt', 'verified_at', 'verifiedAt', 'emailVerify', 
          'email_verify', 'isEmailVerify', 'is_email_verified'
        ];
        for (const key of keys) {
          if (obj[key] !== undefined && obj[key] !== null) {
            const val = obj[key];
            if (val === true || val === 'true' || val === 1 || val === '1') return true;
            if (val === false || val === 'false' || val === 0 || val === '0') return false;
            if (typeof val === 'string' && val.trim() !== '') return true;
          }
        }
        return undefined;
      };

      const resolvedUser = {
        id: rawUser?.id || rawUser?.userId || rawUser?.user_id || rawUser?._id || data?.id || data?.userId || data?.data?.id || 'usr-new',
        email: rawUser?.email || '',
        name: rawUser?.name || rawUser?.fullName || 'User',
        emailVerified: checkVerified(rawUser) !== undefined 
          ? checkVerified(rawUser) 
          : (checkVerified(data) !== undefined 
            ? checkVerified(data) 
            : (checkVerified(data?.data) !== undefined ? checkVerified(data?.data) : false)),
      };

      if (resolvedUser.id === 'usr-new' || !resolvedUser.email) {
        console.error('[useAuth onSuccess] Resolved user has fallback ID usr-new or empty email. Aborting registration.');
        toast.error('Registration failed. Invalid user data received.');
        return;
      }

      const token = data?.accessToken || 
                    data?.access_token || 
                    data?.token?.accessToken || 
                    data?.token?.access_token || 
                    data?.tokens?.accessToken || 
                    data?.tokens?.access_token || 
                    data?.token || 
                    data?.user?.accessToken || 
                    data?.user?.access_token || 
                    data?.data?.accessToken || 
                    data?.data?.access_token ||
                    data?.data?.token ||
                    data?.data?.access_token;

      const refresh = data?.refreshToken || 
                      data?.refresh_token || 
                      data?.token?.refreshToken || 
                      data?.token?.refresh_token || 
                      data?.tokens?.refreshToken || 
                      data?.tokens?.refresh_token || 
                      data?.user?.refreshToken || 
                      data?.user?.refresh_token || 
                      data?.data?.refreshToken || 
                      data?.data?.refresh_token ||
                      data?.data?.token?.refreshToken ||
                      data?.data?.refresh_token;

      // Seed sessionStorage temporarily so the axios request interceptor can attach the token
      sessionStorage.setItem('auth-storage', JSON.stringify({
        state: {
          user: resolvedUser,
          workspaces: [],
          accessToken: token,
          refreshToken: refresh,
          isAuthenticated: true,
        },
        version: 0,
      }));

      try {
        const workspacesRaw = await workspaceApi.getUserWorkspaces(resolvedUser.id);
        let workspaces = [];
        if (Array.isArray(workspacesRaw)) {
          workspaces = workspacesRaw;
        } else if (workspacesRaw) {
          if (Array.isArray(workspacesRaw.workspaces)) {
            workspaces = workspacesRaw.workspaces;
          } else if (Array.isArray(workspacesRaw.data)) {
            workspaces = workspacesRaw.data;
          } else if (workspacesRaw.data && Array.isArray(workspacesRaw.data.workspaces)) {
            workspaces = workspacesRaw.data.workspaces;
          }
        }
        
        // Seed query cache so AppLayout query is skipped
        queryClient.setQueryData(['workspaces', resolvedUser.id], workspaces);

        setAuth(resolvedUser, workspaces, token, refresh);
        toast.success(data?.message || 'Registration successful! Welcome to your workspace.');
        navigate(ROUTES.CHAT);
      } catch (err) {
        
        // Seed query cache with empty list on failure/404 so AppLayout query is skipped
        queryClient.setQueryData(['workspaces', resolvedUser.id], []);

        setAuth(resolvedUser, [], token, refresh);
        toast.success(data?.message || 'Registration successful! Welcome.');
        navigate(ROUTES.CHAT);
      }
    },
    onError: (error) => {
      if (error.response && error.response.status === 409) {
        const errMsg = error.response?.data?.message || 'This email is already registered. Please log in.';
        navigate(ROUTES.LOGIN, { state: { error: errMsg } });
      }
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: (email) => authApi.forgotPassword(email),
    onSuccess: (data) => {
      toast.success(data.message || 'OTP sent successfully.');
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: ({ email, otp }) => authApi.verifyOtp(email, otp),
    onSuccess: (data) => {
      toast.success(data.message || 'OTP verified successfully.');
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: ({ email, otp, password, confirmPassword }) =>
      authApi.resetPassword(email, otp, password, confirmPassword),
    onSuccess: (data) => {
      toast.success(data.message || 'Password changed successfully!');
    },
  });

  const verifyEmailMutation = useMutation({
    mutationFn: (token) => authApi.verifyEmail(token),
    onSuccess: (data) => {
      toast.success(data.message || 'Email verified successfully! Please log in.');
      navigate(ROUTES.LOGIN);
    },
    onError: () => {
      toast.error('Verification failed. The link may have expired.');
      navigate(ROUTES.LOGIN);
    },
  });

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (err) {
      console.warn('Backend logout failed. Proceeding with client state clearance.', err);
    } finally {
      sessionStorage.removeItem('auth-storage');
      localStorage.removeItem('auth-storage');
      clearAuth();
      toast.success('Logged out successfully.');
      navigate(ROUTES.LOGIN);
    }
  };

  const sendVerificationEmailMutation = useMutation({
    mutationFn: () => authApi.sendVerificationEmail(),
    onSuccess: (data) => {
      toast.success(data?.message || 'Verification email sent successfully.');
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: (userData) => authApi.updateProfile(userData),
    onSuccess: (data) => {
      const userObj = data?.data || data;
      useAuthStore.getState().updateUser(userObj);
      toast.success(data?.message || 'Name has been updated successfully');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    }
  });

  const deactivateProfileMutation = useMutation({
    mutationFn: () => authApi.deactivate(),
    onSuccess: (data) => {
      // Save deactivated email flag to sessionStorage so the login page can display recovery dialog
      const currentUser = useAuthStore.getState().user;
      if (currentUser?.email) {
        sessionStorage.setItem('just_deactivated_email', currentUser.email);
      }
      toast.success(data?.message || 'Your profile has been deactivated.');
      logout();
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to deactivate profile.');
    }
  });

  const recoverAccountMutation = useMutation({
    mutationFn: (email) => authApi.recoverAccount(email),
    onSuccess: (data) => {
      toast.success(data?.message || 'Account recovered successfully! You can now log in.');
      sessionStorage.removeItem('just_deactivated_email');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to recover account.');
    }
  });

  return {
    user,
    isAuthenticated,
    login: loginMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    register: registerMutation.mutate,
    isRegistering: registerMutation.isPending,
    forgotPassword: forgotPasswordMutation.mutateAsync,
    isSendingReset: forgotPasswordMutation.isPending,
    verifyOtp: verifyOtpMutation.mutateAsync,
    isVerifyingOtp: verifyOtpMutation.isPending,
    resetPassword: resetPasswordMutation.mutateAsync,
    isResettingPassword: resetPasswordMutation.isPending,
    verifyEmail: verifyEmailMutation.mutate,
    isVerifying: verifyEmailMutation.isPending,
    logout,
    sendVerificationEmail: sendVerificationEmailMutation.mutate,
    isSendingVerification: sendVerificationEmailMutation.isPending,
    updateProfile: updateProfileMutation.mutateAsync,
    isUpdatingProfile: updateProfileMutation.isPending,
    deactivateProfile: deactivateProfileMutation.mutateAsync,
    isDeactivatingProfile: deactivateProfileMutation.isPending,
    recoverAccount: recoverAccountMutation.mutateAsync,
    isRecoveringAccount: recoverAccountMutation.isPending,
  };
};

export default useAuth;
