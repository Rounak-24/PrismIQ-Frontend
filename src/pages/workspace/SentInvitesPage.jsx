import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useMutation } from '@tanstack/react-query';
import workspaceApi from '../../api/workspace.api';
import useWorkspaceStore from '../../store/workspaceStore';
import useAuthStore from '../../store/authStore';
import PageHeader from '../../components/shared/PageHeader';
import EmptyState from '../../components/shared/EmptyState';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../../components/ui/Table';
import { Trash2, ShieldAlert, ArrowLeft, Mail, RefreshCw, UserPlus } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import toast from 'react-hot-toast';
import ConfirmDialog from '../../components/shared/ConfirmDialog';

const inviteSchema = yup.object().shape({
  email: yup.string().email('Please enter a valid email').required('Email is required'),
  role: yup.string().required('Role is required'),
});

const roleOptions = [
  { value: 'Admin', label: 'Admin' },
  { value: 'Analyst', label: 'Analyst' },
  { value: 'Viewer', label: 'Viewer' },
];

export const SentInvitesPage = () => {
  const navigate = useNavigate();
  const activeWorkspace = useWorkspaceStore((state) => state.activeWorkspace);
  const user = useAuthStore((state) => state.user);
  
  const activeWorkspaceId = activeWorkspace?.id || '';
  const role = user?.role || 'Viewer';

  const [sentInvites, setSentInvites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Invite Mutation
  const inviteMutation = useMutation({
    mutationFn: (body) => workspaceApi.inviteUser(body),
    onSuccess: (data, variables) => {
      if (activeWorkspaceId) {
        sessionStorage.removeItem(`sent_invitations_${activeWorkspaceId}`);
      }
      setIsInviteOpen(false);
      resetInvite();
      const successMsg = data?.message || `Invitation email sent to ${variables.email} and created an invitation`;
      toast.success(successMsg);
      handleRefreshSentInvites();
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
        'Failed to send workspace invitation.';
      toast.error(errMsg);
    }
  });

  const {
    register: registerInvite,
    handleSubmit: handleInviteSubmit,
    reset: resetInvite,
    formState: { errors: inviteErrors },
  } = useForm({
    resolver: yupResolver(inviteSchema),
    defaultValues: { email: '', role: 'Viewer' },
  });

  const onInviteSubmit = (data) => {
    inviteMutation.mutate({
      email: data.email,
      role: data.role,
      workspaceId: activeWorkspaceId,
      workspaceName: activeWorkspace?.name || 'Marketing Workspace',
    });
  };

  const handleRefreshSentInvites = () => {
    if (!activeWorkspaceId) return;
    setIsRefreshing(true);
    workspaceApi.getSentInvitations(activeWorkspaceId)
      .then((res) => {
        let list = [];
        if (res && res.data) {
          list = res.data;
        } else if (res && Array.isArray(res.invites)) {
          list = res.invites;
        } else if (Array.isArray(res)) {
          list = res;
        }
        setSentInvites(list);
        sessionStorage.setItem(`sent_invitations_${activeWorkspaceId}`, JSON.stringify(list));
        toast.success('Invitations refreshed');
      })
      .catch((err) => {
        console.error('Failed to refresh sent invites:', err);
        toast.error('Failed to refresh invitations');
      })
      .finally(() => {
        setIsRefreshing(false);
      });
  };

  useEffect(() => {
    if (role !== 'Admin' || !activeWorkspaceId) {
      setSentInvites([]);
      setIsLoading(false);
      return;
    }

    const cacheKey = `sent_invitations_${activeWorkspaceId}`;
    const cached = sessionStorage.getItem(cacheKey);

    if (cached) {
      try {
        setSentInvites(JSON.parse(cached));
        setIsLoading(false);
      } catch (e) {}
      return;
    }

    setIsLoading(true);
    workspaceApi.getSentInvitations(activeWorkspaceId)
      .then((res) => {
        let list = [];
        if (res && res.data) {
          list = res.data;
        } else if (res && Array.isArray(res.invites)) {
          list = res.invites;
        } else if (Array.isArray(res)) {
          list = res;
        }
        setSentInvites(list);
        sessionStorage.setItem(cacheKey, JSON.stringify(list));
      })
      .catch((err) => {
        console.error('Failed to fetch sent invites:', err);
        toast.error('Failed to load sent invitations');
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => {
      // Clear cache when user leaves the page / component unmounts
      setTimeout(() => {
        if (window.location.pathname !== ROUTES.SENT_INVITES) {
          sessionStorage.removeItem(cacheKey);
        }
      }, 100);
    };
  }, [activeWorkspaceId, role]);

  const handleDeleteSentInvite = (invitationId) => {
    setDeleteTargetId(invitationId);
    setIsDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deleteTargetId) return;
    setIsDeleting(true);
    const toastId = toast.loading('Revoking invitation...');
    workspaceApi.deleteSentInvitation(deleteTargetId)
      .then(() => {
        toast.success('Invitation revoked successfully', { id: toastId });
        const updated = sentInvites.filter((inv) => inv.id !== deleteTargetId);
        setSentInvites(updated);
        sessionStorage.setItem(`sent_invitations_${activeWorkspaceId}`, JSON.stringify(updated));
        setIsDeleteConfirmOpen(false);
        setDeleteTargetId(null);
      })
      .catch((err) => {
        console.error('Revoke invite error:', err);
        toast.error(err.response?.data?.message || 'Failed to revoke invitation', { id: toastId });
      })
      .finally(() => {
        setIsDeleting(false);
      });
  };

  if (role !== 'Admin') {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center h-[300px]">
        <ShieldAlert className="h-10 w-10 text-rose-500 mb-3" />
        <h3 className="text-sm font-bold text-slate-800 mb-1">Access Denied</h3>
        <p className="text-xs text-slate-400 font-semibold mb-4">
          Only workspace administrators can manage sent invitations.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return <LoadingSpinner fullPage />;
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 rounded-lg shrink-0"
            onClick={() => navigate(ROUTES.USER_MANAGEMENT)}
            title="Back to User Management"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex flex-col text-left">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
              Workspace Invites
            </span>
            <h1 className="text-lg font-black text-slate-900 mt-1 leading-none">Sent Invitations</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="text-xs gap-1.5"
            onClick={handleRefreshSentInvites}
            disabled={isRefreshing}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            className="text-xs gap-1.5"
            onClick={() => setIsInviteOpen(true)}
          >
            <UserPlus className="h-4 w-4" />
            <span>Invite Colleague</span>
          </Button>
        </div>
      </div>

      {sentInvites.length === 0 ? (
        <EmptyState
          icon="Mail"
          title="No Outgoing Invitations"
          description="You haven't sent any invites to join this workspace yet. Invite members in User Management."
          action={
            <Button
              variant="primary"
              className="text-xs"
              onClick={() => navigate(ROUTES.USER_MANAGEMENT)}
            >
              Go to User Management
            </Button>
          }
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden select-none">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invited User</TableHead>
                <TableHead>Email Address</TableHead>
                <TableHead>Access Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Sent Date</TableHead>
                <TableHead>Response Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sentInvites.map((invite) => {
                const statusVal = invite.status?.toUpperCase() || 'PENDING';
                const isAccepted = statusVal === 'ACCEPTED';
                const isDeclined = statusVal === 'DECLINED';

                return (
                  <TableRow key={invite.id}>
                    <TableCell className="py-2.5">
                      <div className="flex flex-col text-left">
                        <span className="font-bold text-slate-800 leading-tight">
                          {invite.invitedToName || 'Invited User'}
                        </span>
                        {invite.invitedToOrg && (
                          <span className="text-[10px] font-semibold text-slate-400 mt-0.5 leading-none">
                            {invite.invitedToOrg}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-500 font-semibold">{invite.invitedToEmail}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-slate-50 text-slate-600 border border-slate-100/80">
                        {invite.invitedRole || invite.role || 'Viewer'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                        isAccepted ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                        isDeclined ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                        'bg-amber-50 text-amber-600 border border-amber-100'
                      }`}>
                        {statusVal}
                      </span>
                    </TableCell>
                    <TableCell className="text-slate-400 font-semibold">
                      {invite.createdAt ? new Date(invite.createdAt).toLocaleDateString() : 'N/A'}
                    </TableCell>
                    <TableCell className="text-slate-400 font-semibold">
                      {invite.respondedAt ? new Date(invite.respondedAt).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-slate-400 transition-colors"
                        onClick={() => handleDeleteSentInvite(invite.id)}
                        title="Revoke Invitation"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Invite Modal */}
      <Modal isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} title="Invite Colleague">
        <form onSubmit={handleInviteSubmit(onInviteSubmit)} className="flex flex-col gap-4">
          <Input
            type="email"
            label="Email Address"
            placeholder="e.g. alice@company.com"
            error={inviteErrors.email?.message}
            {...registerInvite('email')}
          />
          <Select
            label="Privilege Access Role"
            options={roleOptions}
            error={inviteErrors.role?.message}
            {...registerInvite('role')}
          />

          <div className="flex items-center justify-end gap-3 border-t border-slate-50 pt-4 mt-2">
            <Button variant="ghost" onClick={() => setIsInviteOpen(false)} disabled={inviteMutation.isPending}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={inviteMutation.isPending}>
              <Mail className="h-4 w-4 mr-2" />
              <span>Send Invite</span>
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => {
          setIsDeleteConfirmOpen(false);
          setDeleteTargetId(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Revoke Invitation?"
        description="Are you sure you want to revoke this invitation? The recipient will no longer be able to accept it and join your workspace."
        isSubmitting={isDeleting}
      />
    </div>
  );
};

export default SentInvitesPage;
