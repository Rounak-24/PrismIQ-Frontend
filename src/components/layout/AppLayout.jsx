import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { BrainCircuit, Loader2, ArrowRight, LogOut, X, ShieldAlert } from 'lucide-react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import ConfirmDialog from '../shared/ConfirmDialog';
import Modal from '../ui/Modal';
import useWorkspaceStore from '../../store/workspaceStore';
import useAuthStore from '../../store/authStore';
import useAuth from '../../hooks/useAuth';
import workspaceApi from '../../api/workspace.api';
import Input from '../ui/Input';
import Button from '../ui/Button';
import toast from 'react-hot-toast';

// Workspace validation schema
const workspaceSchema = yup.object().shape({
  name: yup.string().required('Workspace name is required').min(2, 'Name must be at least 2 characters'),
});

export const AppLayout = () => {
  const queryClient = useQueryClient();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const { workspaces, activeWorkspace, setActiveWorkspace, setWorkspaces, isCreateModalOpen, setCreateModalOpen } = useWorkspaceStore();
  const { logout, sendVerificationEmail, isSendingVerification } = useAuth();
  const [isLeavingInactiveWorkspace, setIsLeavingInactiveWorkspace] = useState(false);

  const handleLeaveInactiveWorkspace = async () => {
    if (!activeWorkspace) return;
    setIsLeavingInactiveWorkspace(true);
    const toastId = toast.loading('Leaving workspace...');
    try {
      await workspaceApi.leaveWorkspace(activeWorkspace.id);
      toast.success(`Left workspace "${activeWorkspace.name}" successfully`, { id: toastId });
      
      // Update local workspaces list
      const updatedList = workspaces.filter(w => w.id !== activeWorkspace.id);
      setWorkspaces(updatedList);
      useAuthStore.setState({ workspaces: updatedList });
      
      // Select next active workspace
      const nextActive = updatedList.find(w => w.status !== 'Inactive' && w.status !== 'inactive') || null;
      setActiveWorkspace(nextActive);
    } catch (err) {
      console.error('Leave inactive workspace error:', err);
      toast.error(err.response?.data?.message || err.message || 'Failed to leave workspace', { id: toastId });
    } finally {
      setIsLeavingInactiveWorkspace(false);
    }
  };

  // Reactive workspaces list fetch - user specific
  const { data: workspacesData, isLoading, isError, error } = useQuery({
    queryKey: ['workspaces', user?.id],
    queryFn: () => workspaceApi.getUserWorkspaces(user?.id),
    enabled: !!user?.id && user?.id !== 'usr-1' && user?.id !== 'usr-new',
  });

  useEffect(() => {
    return () => {
      // Clear invitations cache when leaving the app webpage / logging out
      console.log('[AppLayout Cleanup] Clearing invitations cache...');
      sessionStorage.removeItem('received_invitations');
      const keysToRemove = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && key.startsWith('sent_invitations_')) {
          keysToRemove.push(key);
        }
      }
      for (const key of keysToRemove) {
        sessionStorage.removeItem(key);
      }
    };
  }, []);

  // Sync workspaces query list to Zustand stores
  useEffect(() => {
    if (workspacesData) {
      let workspacesList = [];
      if (Array.isArray(workspacesData)) {
        workspacesList = workspacesData;
      } else if (workspacesData) {
        if (Array.isArray(workspacesData.workspaces)) {
          workspacesList = workspacesData.workspaces;
        } else if (Array.isArray(workspacesData.data)) {
          workspacesList = workspacesData.data;
        } else if (workspacesData.data && Array.isArray(workspacesData.data.workspaces)) {
          workspacesList = workspacesData.data.workspaces;
        }
      }

      // 1. Sync workspaces list if changed
      const currentWorkspaces = useWorkspaceStore.getState().workspaces;
      const isListDifferent = JSON.stringify(currentWorkspaces) !== JSON.stringify(workspacesList);
      if (isListDifferent) {
        setWorkspaces(workspacesList);
        useAuthStore.setState({ workspaces: workspacesList });
      }

      // 2. Sync emailVerified status if present in the response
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

      const verificationStatus = checkVerified(workspacesData) !== undefined
        ? checkVerified(workspacesData)
        : checkVerified(workspacesData?.data);

      const currentUser = useAuthStore.getState().user;
      if (verificationStatus !== undefined && currentUser) {
        if (currentUser.emailVerified !== verificationStatus) {
          useAuthStore.setState({
            user: { ...currentUser, emailVerified: verificationStatus }
          });
        }
      }

      // 3. Sync activeWorkspace if changed
      const currentActive = useWorkspaceStore.getState().activeWorkspace;
      let nextActive = null;
      if (currentActive) {
        nextActive = workspacesList.find((w) => w.id === currentActive.id) || null;
      }
      if (!nextActive && workspacesList.length > 0) {
        nextActive = workspacesList[0];
      }

      if (nextActive) {
        if (!currentActive || currentActive.id !== nextActive.id || JSON.stringify(currentActive) !== JSON.stringify(nextActive)) {
          setActiveWorkspace(nextActive);
        }
        
        // Sync user role
        const role = nextActive.role || 'Viewer';
        const latestUser = useAuthStore.getState().user;
        if (latestUser && latestUser.role !== role) {
          useAuthStore.setState({
            user: { ...latestUser, role }
          });
        }
      } else {
        if (currentActive !== null) {
          setActiveWorkspace(null);
        }
      }
    }
  }, [workspacesData]);

  // Create workspace onboarding mutation
  const createWorkspaceMutation = useMutation({
    mutationFn: (body) => {
      console.log('[AppLayout createWorkspace] mutationFn executing with body:', body);
      return workspaceApi.createWorkspace(body);
    },
    onSuccess: (data) => {
      console.log('[AppLayout createWorkspace] onSuccess received response data:', data);
      
      const workspaceObj = data?.workspace || data?.data?.workspace || data?.data || data;
      console.log('[AppLayout createWorkspace] Resolved workspace object:', workspaceObj);

      // Seed the query cache directly to force instantaneous layout switch!
      if (user?.id) {
        queryClient.setQueryData(['workspaces', user.id], [workspaceObj]);
      }

      // Invalidate queries to fetch updated user-workspaces
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });

      // Add to store
      setWorkspaces([workspaceObj]);
      setActiveWorkspace(workspaceObj);

      // Push workspace role assignment and admin role to authStore
      useAuthStore.setState({
        workspaces: [{ id: workspaceObj.id, name: workspaceObj.name, role: 'Admin' }],
        user: user ? { ...user, role: 'Admin' } : null,
      });

      toast.success('Workspace created successfully!');
      setCreateModalOpen(false);
    },
    onError: (err) => {
      console.error('[AppLayout createWorkspace] onError handler captured error:', err);
      const errMsg = err?.response?.data?.message || err?.response?.data?.error || err?.response?.data?.detail || err?.message || 'Failed to create workspace';
      toast.error(errMsg);
    }
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(workspaceSchema),
    defaultValues: { name: '' },
  });

  const onSubmit = (formData) => {
    console.log('[AppLayout onSubmit] Form submitted successfully. formData:', formData);
    createWorkspaceMutation.mutate({ name: formData.name });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-slate-400">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500 mb-4" />
        <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Loading Workspace...</span>
      </div>
    );
  }

  if (isError) {
    const errorStatus = error?.response?.status || 500;
    const errorMsg = errorStatus === 502 || errorStatus === 503 || errorStatus === 504 
      ? 'The service is temporarily unavailable (Bad Gateway/Timeout). Please try again in a few moments.'
      : (error?.response?.data?.message || error?.message || 'A server connection error occurred.');

    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 select-none relative">
        <div className="absolute inset-0 bg-radial-gradient from-rose-500/10 via-transparent to-transparent pointer-events-none" />
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-xl flex flex-col gap-6 relative z-10 text-center animate-in fade-in zoom-in-95 duration-200">
          <div className="flex flex-col items-center gap-3">
            <div className="h-12 w-12 bg-rose-600/10 border border-rose-500/20 text-rose-500 rounded-xl flex items-center justify-center shadow-lg shadow-rose-600/5">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div className="flex flex-col gap-1 mt-2">
              <h1 className="text-xl font-black text-white tracking-tight">Server Connection Error</h1>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Status Code: {errorStatus}</span>
            </div>
          </div>
          <p className="text-xs text-slate-400 font-semibold leading-relaxed border-t border-slate-800/60 pt-4 mt-2">
            {errorMsg}
          </p>
        </div>
      </div>
    );
  }



  return (
    <div className="min-h-screen bg-slate-50 flex relative">
      {/* Navigation Sidebar Drawer */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Content Area Layout */}
      <div className="flex-1 flex flex-col md:pl-64 min-h-screen">
        <Topbar onMenuToggle={() => setIsSidebarOpen(true)} />
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto animate-in fade-in duration-300 relative">
          {activeWorkspace?.status === 'Inactive' || activeWorkspace?.status === 'inactive' ? (
            <div className="flex flex-col items-center justify-center p-8 text-center h-[400px]">
              <ShieldAlert className="h-16 w-16 text-rose-500 mb-4 animate-pulse" />
              <h2 className="text-lg font-black text-slate-800 mb-2">Access Restricted</h2>
              <p className="text-sm text-slate-500 font-semibold mb-6 max-w-md">
                You have been marked as inactive in this workspace by the workspace administrators. You no longer have access to its campaigns, dashboards, and assets.
              </p>

              {/* Scoped Warning Dialog Box */}
              <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm rounded-xl">
                <div className="relative w-full max-w-sm bg-white rounded-xl shadow-xl border border-slate-100 flex flex-col z-10 animate-in fade-in zoom-in-95 duration-200">
                  {/* Header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 text-left">
                    <h3 className="text-base font-bold text-slate-900">Workspace Access Restricted</h3>
                  </div>
                  
                  {/* Body */}
                  <div className="px-6 py-4 text-left text-sm text-slate-600">
                    <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                      You have been marked as inactive in <span className="font-bold text-slate-700">"{activeWorkspace?.name}"</span> by the workspace administrators. You no longer have access to its campaigns, dashboards, and assets.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-end gap-3 border-t border-slate-100 pt-4 mt-4">
                      <Button
                        variant="destructive"
                        className="w-full sm:w-auto text-xs font-bold py-2 order-2 sm:order-1"
                        onClick={handleLeaveInactiveWorkspace}
                        isLoading={isLeavingInactiveWorkspace}
                      >
                        Leave Workspace
                      </Button>
                      {workspaces.some(w => w.status !== 'Inactive' && w.status !== 'inactive' && w.id !== activeWorkspace?.id) ? (
                        <Button
                          variant="primary"
                          className="w-full sm:w-auto text-xs font-bold py-2 order-1 sm:order-2"
                          onClick={() => {
                            const activeWS = workspaces.find(w => w.status !== 'Inactive' && w.status !== 'inactive' && w.id !== activeWorkspace?.id);
                            if (activeWS) {
                              setActiveWorkspace(activeWS);
                            }
                          }}
                        >
                          Explore Other Workspaces
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          className="w-full sm:w-auto border border-slate-200 hover:bg-slate-50 text-slate-500 text-xs font-bold py-2 order-1 sm:order-2"
                          onClick={() => logout()}
                        >
                          Log Out
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>

      {/* Global Add Workspace Modal overlay */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-2xl flex flex-col gap-5 relative animate-in zoom-in-95 duration-200 text-left select-none">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white border border-indigo-500/20 shadow-lg shadow-indigo-600/20">
                  <BrainCircuit className="h-4.5 w-4.5" />
                </div>
                <h2 className="text-base font-black text-white tracking-tight">Add Workspace</h2>
              </div>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="text-slate-400 hover:text-white hover:bg-slate-800 p-1 rounded-lg transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
              <Input
                type="text"
                placeholder="e.g. Acme Agency, Brand Operations"
                error={errors.name?.message}
                className="bg-slate-950 border-slate-800 text-white placeholder-slate-600 focus:border-indigo-500"
                {...register('name')}
              />
              <div className="flex items-center gap-2 mt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setCreateModalOpen(false)}
                  className="flex-1 border border-slate-800 hover:bg-slate-800 hover:text-white text-slate-400 text-xs font-bold py-2"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  className="flex-1 text-xs font-bold py-2"
                  isLoading={createWorkspaceMutation.isPending}
                >
                  Create
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppLayout;
