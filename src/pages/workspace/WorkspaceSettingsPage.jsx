import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import workspaceApi from '../../api/workspace.api';
import useWorkspaceStore from '../../store/workspaceStore';
import useAuthStore from '../../store/authStore';
import PageHeader from '../../components/shared/PageHeader';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Save, Building2, Plus, Edit2, Trash2, LogOut } from 'lucide-react';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import ConfirmDialog from '../../components/shared/ConfirmDialog';

const schema = yup.object().shape({
  name: yup.string().required('Organization name is required').min(2, 'Name must be at least 2 characters'),
});

const createSchema = yup.object().shape({
  name: yup.string().required('Workspace name is required').min(2, 'Name must be at least 2 characters'),
});

export const WorkspaceSettingsPage = () => {
  const queryClient = useQueryClient();
  const { 
    activeWorkspace, 
    setActiveWorkspace,
    workspaces,
    setWorkspaces,
    addWorkspace,
    updateWorkspace,
    removeWorkspace
  } = useWorkspaceStore();

  const user = useAuthStore((state) => state.user);
  const role = user?.role || 'Viewer';
  const isAdmin = role === 'Admin';
  const canCreateWorkspace = role === 'Admin' || role === 'Analyst';

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isLeaveOpen, setIsLeaveOpen] = useState(false);
  
  const [selectedWorkspace, setSelectedWorkspace] = useState(null); // { id, name }
  const [leaveTarget, setLeaveTarget] = useState(null);

  const isLoadingList = false;

  // Create Workspace mutation
  const createWorkspaceMutation = useMutation({
    mutationFn: (body) => workspaceApi.createWorkspace(body),
    onSuccess: (data) => {
      addWorkspace(data);
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      setIsCreateOpen(false);
      createReset();
      toast.success(`Workspace "${data.name}" created successfully`);
    },
  });

  // Update Workspace name mutation
  const updateWorkspaceMutation = useMutation({
    mutationFn: ({ id, name }) => workspaceApi.updateWorkspace(id, { name }),
    onSuccess: (data) => {
      updateWorkspace(data.id, data);
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      setIsEditOpen(false);
      setSelectedWorkspace(null);
      editReset();
      toast.success('Workspace updated successfully');
    },
  });

  // Delete Workspace mutation
  const deleteWorkspaceMutation = useMutation({
    mutationFn: (id) => workspaceApi.deleteWorkspace(id),
    onSuccess: (_, id) => {
      removeWorkspace(id);
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      setIsDeleteOpen(false);
      setSelectedWorkspace(null);
      toast.success('Workspace deleted successfully');
    },
  });

  // Leave Workspace mutation
  const leaveWorkspaceMutation = useMutation({
    mutationFn: ({ id, role }) => workspaceApi.leaveWorkspace(id, role),
    onSuccess: (_, variables) => {
      const { id } = variables;
      removeWorkspace(id);
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      setIsLeaveOpen(false);
      setLeaveTarget(null);
      toast.success('Left workspace successfully');
      
      // Switch active workspace if left active
      if (activeWorkspace?.id === id) {
        const remaining = workspaces.filter((w) => w.id !== id);
        if (remaining.length > 0) {
          setActiveWorkspace(remaining[0]);
        } else {
          setActiveWorkspace(null);
        }
      }
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to leave workspace.');
    }
  });

  // Form for active workspace settings
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { name: '' },
  });

  // Form for creating workspace
  const {
    register: registerCreate,
    handleSubmit: handleCreateSubmit,
    reset: createReset,
    formState: { errors: createErrors },
  } = useForm({
    resolver: yupResolver(createSchema),
    defaultValues: { name: '' },
  });

  // Form for editing workspace
  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    setValue: setEditValue,
    reset: editReset,
    formState: { errors: editErrors },
  } = useForm({
    resolver: yupResolver(createSchema),
    defaultValues: { name: '' },
  });

  useEffect(() => {
    if (activeWorkspace) {
      setValue('name', activeWorkspace.name);
    }
  }, [activeWorkspace, setValue]);

  const onSubmit = (data) => {
    if (activeWorkspace) {
      updateWorkspaceMutation.mutate({ id: activeWorkspace.id, name: data.name });
    }
  };

  const onCreateSubmit = (data) => {
    createWorkspaceMutation.mutate({ name: data.name });
  };

  const onEditSubmit = (data) => {
    if (selectedWorkspace) {
      updateWorkspaceMutation.mutate({ id: selectedWorkspace.id, name: data.name });
    }
  };

  const handleEditClick = (ws) => {
    setSelectedWorkspace(ws);
    setEditValue('name', ws.name);
    setIsEditOpen(true);
  };

  const handleDeleteClick = (ws) => {
    setSelectedWorkspace(ws);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (selectedWorkspace) {
      deleteWorkspaceMutation.mutate(selectedWorkspace.id);
    }
  };

  const handleLeaveClick = (ws) => {
    setLeaveTarget(ws);
    setIsLeaveOpen(true);
  };

  const handleConfirmLeave = () => {
    if (leaveTarget) {
      const userRole = leaveTarget.role || user?.role || 'Viewer';
      leaveWorkspaceMutation.mutate({ id: leaveTarget.id, role: userRole });
    }
  };

  if (isLoadingList) {
    return <LoadingSpinner fullPage />;
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Top Header */}
      <PageHeader
        title="Workspace Settings"
        subtitle="Manage organization parameters, branding, and workspaces settings"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full items-start">
        {/* Active Workspace Branding Card */}
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center gap-3">
            <div className="p-2 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <CardTitle>Active Workspace details</CardTitle>
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Update tenant branding</span>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
              <Input
                type="text"
                label="Workspace Name"
                placeholder="e.g. Acme Agency"
                error={errors.name?.message}
                disabled={!isAdmin}
                {...register('name')}
              />

              {isAdmin && (
                <div className="flex justify-end border-t border-slate-50 pt-4 mt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    className="gap-2 text-xs"
                    isLoading={updateWorkspaceMutation.isPending}
                  >
                    <Save className="h-4 w-4" />
                    <span>Save Changes</span>
                  </Button>
                </div>
              )}
            </form>
          </CardContent>
        </Card>

        {/* All Workspaces Management List Card */}
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-50 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl">
                <Building2 className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <CardTitle>All Workspaces</CardTitle>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">Manage agency tenants list</span>
              </div>
            </div>
            {canCreateWorkspace && (
              <Button
                variant="outline"
                size="sm"
                className="text-xs border-indigo-150 text-indigo-600 bg-indigo-50/10 hover:bg-indigo-50/50"
                onClick={() => setIsCreateOpen(true)}
              >
                <Plus className="h-4 w-4 mr-1.5" />
                <span>Create Workspace</span>
              </Button>
            )}
          </CardHeader>
          <CardContent className="pt-4 flex flex-col gap-3">
            {workspaces.map((ws) => {
              const isActive = activeWorkspace?.id === ws.id;
              return (
                <div 
                  key={ws.id} 
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                    isActive 
                      ? 'border-indigo-100 bg-indigo-50/10 shadow-sm' 
                      : 'border-slate-100 bg-slate-50/20'
                  }`}
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                      {ws.name}
                      {isActive && (
                        <span className="text-[9px] font-black uppercase bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">
                          Active
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">ID: {ws.id}</span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    {isAdmin && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400"
                          onClick={() => handleEditClick(ws)}
                          title="Rename workspace"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-1.5 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-slate-400 disabled:opacity-20"
                          onClick={() => handleDeleteClick(ws)}
                          disabled={workspaces.length <= 1 || deleteWorkspaceMutation.isPending}
                          title={workspaces.length <= 1 ? "Cannot delete the last workspace" : "Delete workspace"}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-1.5 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-slate-400 disabled:opacity-20"
                      onClick={() => handleLeaveClick(ws)}
                      disabled={workspaces.length <= 1 || leaveWorkspaceMutation.isPending}
                      title={workspaces.length <= 1 ? "Cannot leave the last workspace" : "Leave workspace"}
                    >
                      <LogOut className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Create Workspace Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Workspace">
        <form onSubmit={handleCreateSubmit(onCreateSubmit)} className="flex flex-col gap-4">
          <Input
            type="text"
            label="Workspace Name"
            placeholder="e.g. Acme Retail"
            error={createErrors.name?.message}
            {...registerCreate('name')}
          />
          <div className="flex justify-end gap-3 border-t border-slate-50 pt-4 mt-2">
            <Button variant="ghost" onClick={() => setIsCreateOpen(false)} disabled={createWorkspaceMutation.isPending}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={createWorkspaceMutation.isPending}>
              Create
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Workspace Modal */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Rename Workspace">
        <form onSubmit={handleEditSubmit(onEditSubmit)} className="flex flex-col gap-4">
          <Input
            type="text"
            label="Workspace Name"
            placeholder="e.g. Acme Retail"
            error={editErrors.name?.message}
            {...registerEdit('name')}
          />
          <div className="flex justify-end gap-3 border-t border-slate-50 pt-4 mt-2">
            <Button variant="ghost" onClick={() => setIsEditOpen(false)} disabled={updateWorkspaceMutation.isPending}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={updateWorkspaceMutation.isPending}>
              Save
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Workspace?"
        description={`Are you sure you want to delete "${selectedWorkspace?.name}"? All dashboard visualizers, CSV datasets, and members linked to this tenant will be permanently deleted.`}
        isSubmitting={deleteWorkspaceMutation.isPending}
      />

      {/* Leave Confirmation Modal */}
      <ConfirmDialog
        isOpen={isLeaveOpen}
        onClose={() => setIsLeaveOpen(false)}
        onConfirm={handleConfirmLeave}
        title="Leave Workspace?"
        description={`Are you sure you want to leave the workspace "${leaveTarget?.name}"? You will lose access to all its visualizers, chat threads, and collaborative datasets.`}
        isSubmitting={leaveWorkspaceMutation.isPending}
      />
    </div>
  );
};

export default WorkspaceSettingsPage;
