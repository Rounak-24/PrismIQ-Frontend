import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import workspaceApi from '../../api/workspace.api';
import useWorkspaceStore from '../../store/workspaceStore';
import useAuthStore from '../../store/authStore';
import PageHeader from '../../components/shared/PageHeader';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Badge from '../../components/ui/Badge';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Modal from '../../components/ui/Modal';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../../components/ui/Table';
import { UserX, UserCheck, Trash, Edit2 } from 'lucide-react';

export const UserManagementPage = () => {
  const queryClient = useQueryClient();
  const { workspaceUsers, setWorkspaceUsers, addWorkspaceUser, updateWorkspaceUser } = useWorkspaceStore();
  const currentUser = useAuthStore((state) => state.user);
  const currentRole = currentUser?.role || 'Viewer';
  const { activeWorkspace } = useWorkspaceStore();
  
  const [isStatusConfirmOpen, setIsStatusConfirmOpen] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null); // { id, name, currentStatus, nextStatus }
  
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [roleTarget, setRoleTarget] = useState(null); // { id, name, currentRole, newRole }
  const [isRoleConfirmOpen, setIsRoleConfirmOpen] = useState(false);

  const isViewer = currentRole === 'Viewer';
  const isWritable = currentRole === 'Admin' || currentRole === 'Analyst';

  // 1. Fetch Workspace Members
  const { data: usersData, isLoading: isMembersLoading } = useQuery({
    queryKey: ['workspace-users', activeWorkspace?.id],
    queryFn: () => workspaceApi.getWorkspaceMembers(activeWorkspace?.id || 'w1'),
    enabled: !!activeWorkspace?.id,
  });

  useEffect(() => {
    if (usersData) {
      let usersList = [];
      if (Array.isArray(usersData)) {
        usersList = usersData;
      } else if (usersData) {
        if (Array.isArray(usersData.members)) {
          usersList = usersData.members;
        } else if (Array.isArray(usersData.data)) {
          usersList = usersData.data;
        } else if (Array.isArray(usersData.users)) {
          usersList = usersData.users;
        } else if (usersData.data && Array.isArray(usersData.data.members)) {
          usersList = usersData.data.members;
        } else if (usersData.data && Array.isArray(usersData.data.users)) {
          usersList = usersData.data.users;
        }
      }
      setWorkspaceUsers(usersList);
    }
  }, [usersData, setWorkspaceUsers]);

  // Update User Mutation (Role or Status) - sends ID inside the body
  const updateUserMutation = useMutation({
    mutationFn: (body) => workspaceApi.updateUser(body),
    onSuccess: (data, variables) => {
      updateWorkspaceUser(variables.userId, data);
      queryClient.invalidateQueries({ queryKey: ['workspace-users'] });
      setIsStatusConfirmOpen(false);
      setStatusTarget(null);
      setIsRoleConfirmOpen(false);
      setIsRoleModalOpen(false);
      setRoleTarget(null);
      
      if (variables.status !== undefined) {
        toast.success(`Member status set to ${data.status || variables.status}`);
      } else {
        toast.success(`Role updated to ${data.role || variables.role}`);
      }
    },
    onError: (error) => {
      const responseData = error.response?.data;
      const errMsg = 
        (typeof responseData === 'string' ? responseData : null) ||
        responseData?.message ||
        responseData?.detail ||
        responseData?.error ||
        responseData?.msg ||
        (Array.isArray(responseData?.details) ? responseData.details.map(d => d.message || d.msg || JSON.stringify(d)).join(', ') : null) ||
        error.message ||
        'Failed to update member status.';
      toast.error(errMsg);
    }
  });

  // Delete Member from Workspace Mutation
  const deleteUserFromWorkspaceMutation = useMutation({
    mutationFn: ({ userId, workspaceId }) => workspaceApi.deleteUserFromWorkspace(userId, workspaceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace-users'] });
      setIsDeleteConfirmOpen(false);
      setDeleteTarget(null);
      toast.success('Member removed from workspace successfully.');
    },
    onError: (error) => {
      const responseData = error.response?.data;
      const errMsg = 
        (typeof responseData === 'string' ? responseData : null) ||
        responseData?.message ||
        responseData?.detail ||
        responseData?.error ||
        responseData?.msg ||
        (Array.isArray(responseData?.details) ? responseData.details.map(d => d.message || d.msg || JSON.stringify(d)).join(', ') : null) ||
        error.message ||
        'Failed to remove member.';
      toast.error(errMsg);
    }
  });

  const handleRoleChangeSubmit = (newRole) => {
    if (roleTarget) {
      setRoleTarget({ ...roleTarget, newRole });
      setIsRoleConfirmOpen(true);
    }
  };

  const handleConfirmRoleChange = () => {
    if (roleTarget) {
      updateUserMutation.mutate({
        userId: roleTarget.id,
        role: roleTarget.newRole,
        workspaceId: activeWorkspace?.id || 'w1'
      });
    }
  };

  const handleStatusToggleClick = (userId, name, currentStatus) => {
    const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    setStatusTarget({ id: userId, name, currentStatus, nextStatus });
    setIsStatusConfirmOpen(true);
  };

  const handleConfirmStatusChange = () => {
    if (statusTarget) {
      updateUserMutation.mutate({
        userId: statusTarget.id,
        status: statusTarget.nextStatus,
        workspaceId: activeWorkspace?.id || 'w1'
      });
    }
  };

  if (isMembersLoading) {
    return <LoadingSpinner fullPage />;
  }

  const roleOptions = [
    { value: 'Admin', label: 'Admin' },
    { value: 'Analyst', label: 'Analyst' },
    { value: 'Viewer', label: 'Viewer' },
  ];

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Top Header */}
      <PageHeader
        title="Access & Team Settings"
        subtitle="Manage access roles and invite workspace members"
      />

      {/* Members List Table Card */}
      <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User Name</TableHead>
              <TableHead>Email Address</TableHead>
              <TableHead>Access Status</TableHead>
              <TableHead>Workspace Role</TableHead>
              {isWritable && <TableHead className="w-32 text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.isArray(workspaceUsers) && workspaceUsers.map((member) => {
              const isSelf = currentUser && member.email.toLowerCase() === currentUser.email.toLowerCase();
              return (
                <TableRow key={member.id}>
                  <TableCell className="font-bold text-slate-800">
                    {member.name} {isSelf && <span className="text-xs font-semibold text-slate-400">(You)</span>}
                  </TableCell>
                  <TableCell>{member.email}</TableCell>
                  <TableCell>
                    <Badge variant={member.status === 'Active' ? 'success' : 'warning'}>
                      {member.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="indigo">
                        {member.role}
                      </Badge>
                      {isWritable && !isSelf && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-1 hover:bg-slate-100 rounded-lg text-slate-400"
                          onClick={() => {
                            setRoleTarget({
                              id: member.id,
                              name: member.name,
                              currentRole: member.role,
                              newRole: member.role
                            });
                            setIsRoleModalOpen(true);
                          }}
                          title="Change role"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                  {isWritable && (
                    <TableCell className="text-right flex items-center justify-end gap-1">
                      {member.status === 'Active' ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-1.5 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-slate-400 disabled:opacity-30 disabled:pointer-events-none"
                          onClick={() => handleStatusToggleClick(member.id, member.name, member.status)}
                          disabled={updateUserMutation.isPending || isSelf}
                          title={isSelf ? "Cannot deactivate yourself" : "Deactivate user"}
                        >
                          <UserX className="h-4 w-4" />
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-1.5 hover:bg-emerald-50 hover:text-emerald-600 rounded-lg text-slate-400 disabled:opacity-30 disabled:pointer-events-none"
                          onClick={() => handleStatusToggleClick(member.id, member.name, member.status)}
                          disabled={updateUserMutation.isPending || isSelf}
                          title="Activate user"
                        >
                          <UserCheck className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-1.5 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-slate-400 disabled:opacity-30 disabled:pointer-events-none"
                        onClick={() => {
                          setDeleteTarget(member);
                          setIsDeleteConfirmOpen(true);
                        }}
                        disabled={deleteUserFromWorkspaceMutation.isPending || isSelf}
                        title={isSelf ? "Cannot remove yourself" : "Remove from workspace"}
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>



      {/* Toggle Status Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isStatusConfirmOpen}
        onClose={() => setIsStatusConfirmOpen(false)}
        onConfirm={handleConfirmStatusChange}
        title={statusTarget?.nextStatus === 'Active' ? 'Activate Member?' : 'Deactivate Member?'}
        description={
          statusTarget?.nextStatus === 'Active'
            ? `Are you sure you want to activate ${statusTarget?.name || 'this member'}? They will regain access to log in to the workspace.`
            : `Are you sure you want to deactivate ${statusTarget?.name || 'this member'}? They will not be able to log in to the workspace until reactivated.`
        }
        confirmText={statusTarget?.nextStatus === 'Active' ? 'Activate' : 'Deactivate'}
        confirmVariant={statusTarget?.nextStatus === 'Active' ? 'primary' : 'destructive'}
        isSubmitting={updateUserMutation.isPending}
      />

      {/* Remove Member from Workspace Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteUserFromWorkspaceMutation.mutate({
              userId: deleteTarget.id,
              workspaceId: activeWorkspace?.id || 'w1'
            });
          }
        }}
        title="Remove Member from Workspace?"
        description={`Are you sure you want to remove ${deleteTarget?.name || 'this member'} from this workspace? They will lose access to all reports.`}
        confirmText="Remove Member"
        confirmVariant="destructive"
        isSubmitting={deleteUserFromWorkspaceMutation.isPending}
      />

      {/* Change Role Modal */}
      <Modal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        title="Change Member Role"
        size="sm"
      >
        <div className="flex flex-col gap-4 text-left py-1">
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Member Name</span>
            <span className="text-xs font-bold text-slate-700">{roleTarget?.name}</span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select New Role</label>
            <div className="w-full">
              <Select
                value={roleTarget?.newRole || ''}
                onChange={(e) => setRoleTarget({ ...roleTarget, newRole: e.target.value })}
                options={roleOptions}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-50 pt-4 mt-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsRoleModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleRoleChangeSubmit(roleTarget?.newRole)}
              disabled={roleTarget?.newRole === roleTarget?.currentRole}
            >
              Continue
            </Button>
          </div>
        </div>
      </Modal>

      {/* Confirm Role Change Dialog */}
      <ConfirmDialog
        isOpen={isRoleConfirmOpen}
        onClose={() => setIsRoleConfirmOpen(false)}
        onConfirm={handleConfirmRoleChange}
        title="Change Member Role?"
        description={`Are you sure you want to change ${roleTarget?.name}'s role from "${roleTarget?.currentRole}" to "${roleTarget?.newRole}"?`}
        confirmText="Change Role"
        confirmVariant="primary"
        isSubmitting={updateUserMutation.isPending}
      />
    </div>
  );
};

export default UserManagementPage;
