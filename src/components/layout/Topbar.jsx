import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Menu, Bell, User, LogOut, ChevronDown, Check, Plus, RefreshCw, ShieldAlert, UserX, Loader2 } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import ConfirmDialog from '../shared/ConfirmDialog';
import useAuth from '../../hooks/useAuth';
import useWorkspaceStore from '../../store/workspaceStore';
import useAuthStore from '../../store/authStore';
import workspaceApi from '../../api/workspace.api';

export const Topbar = ({ onMenuToggle }) => {
  const {
    user,
    logout,
    sendVerificationEmail,
    isSendingVerification,
    updateProfile,
    isUpdatingProfile,
    deactivateProfile,
    isDeactivatingProfile,
  } = useAuth();
  const { workspaces, activeWorkspace, setActiveWorkspace, setWorkspaces, setCreateModalOpen } = useWorkspaceStore();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isWorkspaceOpen, setIsWorkspaceOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeactivateConfirmOpen, setIsDeactivateConfirmOpen] = useState(false);
  const [editName, setEditName] = useState('');
  
  const [isInactiveWorkspaceAlertOpen, setIsInactiveWorkspaceAlertOpen] = useState(false);
  const [inactiveWorkspaceTarget, setInactiveWorkspaceTarget] = useState(null);

  useEffect(() => {
    if (isEditModalOpen && user) {
      setEditName(user.name || '');
    }
  }, [isEditModalOpen, user]);

  const handleEditProfileSubmit = async (e) => {
    e.preventDefault();
    if (!editName.trim()) {
      toast.error('Name cannot be empty.');
      return;
    }

    try {
      await updateProfile({
        name: editName,
      });
      setIsEditModalOpen(false);
    } catch (err) {
      console.error('Profile update failed:', err);
    }
  };

  const handleConfirmDeactivate = async () => {
    try {
      await deactivateProfile();
      setIsDeactivateConfirmOpen(false);
    } catch (err) {
      console.error('Deactivation failed:', err);
    }
  };

  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);
  const [leaveWorkspaceTarget, setLeaveWorkspaceTarget] = useState(null);
  const [isLeavingWorkspace, setIsLeavingWorkspace] = useState(false);

  const handleLeaveWorkspaceConfirm = () => {
    if (!leaveWorkspaceTarget) return;
    setIsLeavingWorkspace(true);
    const toastId = toast.loading('Leaving workspace...');
    const userRole = leaveWorkspaceTarget.role || 'Viewer';
    workspaceApi.leaveWorkspace(leaveWorkspaceTarget.id, userRole)
      .then(() => {
        toast.success('Left workspace successfully', { id: toastId });
        const updatedList = workspaces.filter((w) => w.id !== leaveWorkspaceTarget.id);
        
        // 1. Update React Query Cache
        queryClient.setQueryData(['workspaces', user?.id], updatedList);
        
        // 2. Update Workspace Store
        setWorkspaces(updatedList);

        // 3. Update Auth Store
        useAuthStore.setState({ workspaces: updatedList });

        // 4. Update Active Workspace if they left the active one
        if (activeWorkspace?.id === leaveWorkspaceTarget.id) {
          if (updatedList.length > 0) {
            setActiveWorkspace(updatedList[0]);
          } else {
            setActiveWorkspace(null);
          }
        }
        
        setIsLeaveConfirmOpen(false);
        setLeaveWorkspaceTarget(null);
      })
      .catch((err) => {
        console.error('Failed to leave workspace:', err);
        toast.error(err.response?.data?.message || 'Failed to leave workspace', { id: toastId });
      })
      .finally(() => {
        setIsLeavingWorkspace(false);
      });
  };

  const profileRef = useRef(null);
  const workspaceRef = useRef(null);
  const notificationsRef = useRef(null);

  const queryClient = useQueryClient();
  const [receivedInvites, setReceivedInvites] = useState([]);

  useEffect(() => {
    const cached = sessionStorage.getItem('received_invitations');
    if (cached) {
      try {
        setReceivedInvites(JSON.parse(cached));
      } catch (e) {}
      return;
    }

    workspaceApi.getReceivedInvitations()
      .then((res) => {
        let list = [];
        if (res && res.data) {
          list = res.data;
        } else if (Array.isArray(res)) {
          list = res;
        }
        setReceivedInvites(list);
        sessionStorage.setItem('received_invitations', JSON.stringify(list));
      })
      .catch((err) => {
        console.error('Failed to fetch received invites:', err);
      });
  }, []);

  const handleAcceptInvite = (invitationId) => {
    const toastId = toast.loading('Accepting invitation...');
    workspaceApi.acceptReceivedInvitation(invitationId)
      .then(() => {
        toast.success('Joined workspace successfully', { id: toastId });
        const updated = receivedInvites.filter((inv) => inv.id !== invitationId);
        setReceivedInvites(updated);
        sessionStorage.setItem('received_invitations', JSON.stringify(updated));
        queryClient.invalidateQueries({ queryKey: ['workspaces', user?.id] });

        // Force an immediate API call and cache update to sync all UI stores
        if (user?.id) {
          workspaceApi.getUserWorkspaces(user.id)
            .then((workspacesRaw) => {
              let list = [];
              if (Array.isArray(workspacesRaw)) {
                list = workspacesRaw;
              } else if (workspacesRaw) {
                if (Array.isArray(workspacesRaw.workspaces)) {
                  list = workspacesRaw.workspaces;
                } else if (Array.isArray(workspacesRaw.data)) {
                  list = workspacesRaw.data;
                } else if (workspacesRaw.data && Array.isArray(workspacesRaw.data.workspaces)) {
                  list = workspacesRaw.data.workspaces;
                }
              }

              // Update React Query Cache
              queryClient.setQueryData(['workspaces', user.id], list);

              // Update Workspace Store
              setWorkspaces(list);

              // Update Auth Store
              useAuthStore.setState({ workspaces: list });

              // Auto-select the newly joined workspace if none is active
              if (list.length > 0 && !activeWorkspace) {
                setActiveWorkspace(list[0]);
              }
            })
            .catch((e) => console.error('Failed to sync workspaces list after accept:', e));
        }
      })
      .catch((err) => {
        console.error('Accept invite error:', err);
        toast.error(err.response?.data?.message || 'Failed to accept invitation', { id: toastId });
      });
  };

  const handleDeclineInvite = (invitationId) => {
    const toastId = toast.loading('Declining invitation...');
    workspaceApi.declineReceivedInvitation(invitationId)
      .then(() => {
        toast.success('Invitation declined', { id: toastId });
        const updated = receivedInvites.filter((inv) => inv.id !== invitationId);
        setReceivedInvites(updated);
        sessionStorage.setItem('received_invitations', JSON.stringify(updated));
      })
      .catch((err) => {
        console.error('Decline invite error:', err);
        toast.error(err.response?.data?.message || 'Failed to decline invitation', { id: toastId });
      });
  };

  const [isRefreshingInvites, setIsRefreshingInvites] = useState(false);

  const handleRefreshReceivedInvites = () => {
    setIsRefreshingInvites(true);
    workspaceApi.getReceivedInvitations()
      .then((res) => {
        let list = [];
        if (res && res.data) {
          list = res.data;
        } else if (Array.isArray(res)) {
          list = res;
        }
        setReceivedInvites(list);
        sessionStorage.setItem('received_invitations', JSON.stringify(list));
        toast.success('Invitations refreshed');
      })
      .catch((err) => {
        console.error('Failed to refresh received invites:', err);
        toast.error('Failed to refresh invitations');
      })
      .finally(() => {
        setIsRefreshingInvites(false);
      });
  };



  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
      if (workspaceRef.current && !workspaceRef.current.contains(event.target)) {
        setIsWorkspaceOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectWorkspace = (ws) => {
    if (ws.status === 'Inactive' || ws.status === 'inactive') {
      setInactiveWorkspaceTarget(ws);
      setIsInactiveWorkspaceAlertOpen(true);
      setIsWorkspaceOpen(false);
      return;
    }
    setActiveWorkspace(ws);
    setIsWorkspaceOpen(false);
  };

  return (
    <header className="sticky top-0 right-0 left-0 h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 z-50 select-none">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="p-1 text-slate-500 hover:bg-slate-100 rounded-lg md:hidden"
        >
          <Menu className="h-6 w-6" />
        </button>

        <div className="relative" ref={workspaceRef}>
          <button
            onClick={() => setIsWorkspaceOpen(!isWorkspaceOpen)}
            className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-50 rounded-lg text-left transition-colors border border-slate-200/60"
          >
            <div className="flex flex-col gap-0.5 max-w-[150px] md:max-w-[200px]">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                Workspace
              </span>
              <span className="text-xs font-bold text-slate-700 truncate leading-none mt-1 flex items-center gap-1.5">
                <span>{activeWorkspace?.name || (workspaces.length === 0 ? 'No Active Workspace' : 'Loading...')}</span>
                {activeWorkspace && (
                  <span className="inline-flex items-center text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-600 border border-indigo-100/50 leading-none">
                    {activeWorkspace.role || user?.role || 'Viewer'}
                  </span>
                )}
              </span>
            </div>
            <ChevronDown className="h-4 w-4 text-slate-400 opacity-60 ml-2" />
          </button>

          {isWorkspaceOpen && (
            <div className="absolute left-0 mt-2 w-56 rounded-xl border border-slate-100 bg-white p-1.5 shadow-lg z-20 flex flex-col gap-0.5 animate-in fade-in slide-in-from-top-2 duration-150">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider px-3 py-1.5 border-b border-slate-50 mb-1">
                Switch Workspace
              </span>
              {workspaces.length === 0 ? (
                <span className="px-3 py-2 text-xs font-semibold text-slate-400 italic select-none">
                  No workspaces found
                </span>
              ) : (
                workspaces.map((ws) => {
                  const isSelected = activeWorkspace?.id === ws.id;
                  return (
                    <div
                      key={ws.id}
                      className="group flex items-center justify-between gap-1.5 rounded-lg hover:bg-slate-50 transition-colors p-1"
                    >
                      <button
                        onClick={() => handleSelectWorkspace(ws)}
                        className={`flex-1 flex items-center justify-between px-2.5 py-1.5 text-xs font-semibold rounded-md text-left transition-colors ${
                          isSelected
                            ? 'bg-indigo-50/70 text-indigo-700'
                            : 'text-slate-600'
                        }`}
                      >
                        <span className="truncate max-w-[120px]">{ws.name}</span>
                        {isSelected && <Check className="h-3.5 w-3.5 text-indigo-600 shrink-0" />}
                      </button>
                      
                      {workspaces.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsWorkspaceOpen(false);
                            setLeaveWorkspaceTarget(ws);
                            setIsLeaveConfirmOpen(true);
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-all cursor-pointer shrink-0"
                          title="Leave workspace"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
              <div className="border-t border-slate-50 mt-1.5 pt-1.5 px-0.5">
                <button
                  onClick={() => {
                    setIsWorkspaceOpen(false);
                    setCreateModalOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100/50 rounded-lg transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Workspace</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700 rounded-full border border-slate-100/50 relative transition-colors"
          >
            <Bell className="h-4.5 w-4.5" />
            {receivedInvites.length > 0 && (
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-rose-500 border border-white animate-pulse" />
            )}
          </button>
          
          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-100 bg-white p-2.5 shadow-lg z-20 flex flex-col gap-1.5 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-3 py-1.5 border-b border-slate-50 mb-1 flex items-center justify-between gap-2 select-none">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                    Pending Invitations
                  </span>
                  <button
                    onClick={handleRefreshReceivedInvites}
                    disabled={isRefreshingInvites}
                    className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded transition-all cursor-pointer disabled:opacity-40"
                    title="Refresh Invitations"
                  >
                    <RefreshCw className={`h-3 w-3 ${isRefreshingInvites ? 'animate-spin' : ''}`} />
                  </button>
                </div>
                {receivedInvites.length > 0 && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-rose-50 text-rose-600">
                    {receivedInvites.length} New
                  </span>
                )}
              </div>
              
              {receivedInvites.length === 0 ? (
                <div className="px-3 py-4 text-center select-none">
                  <p className="text-xs font-semibold text-slate-400 italic">No workspace invitations</p>
                </div>
              ) : (
                <div className="max-h-64 overflow-y-auto flex flex-col gap-2">
                  {receivedInvites.map((invite) => (
                    <div key={invite.id} className="p-2.5 rounded-lg border border-slate-100/70 bg-slate-50/30 flex flex-col gap-2">
                      <div className="flex flex-col gap-0.5 min-w-0 text-left">
                        <span className="text-xs font-bold text-slate-800 line-clamp-1">
                          {invite.workspaceTitle}
                        </span>
                        <span className="text-[10px] font-medium text-slate-400 line-clamp-1">
                          Invited by <strong className="font-bold text-slate-500">{invite.invitedByName}</strong>
                        </span>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mt-1">
                          Role: {invite.invitedRole}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 mt-1 border-t border-slate-100/50 pt-2">
                        <button
                          onClick={() => handleAcceptInvite(invite.id)}
                          className="flex-1 py-1 px-2 text-[9px] font-black uppercase tracking-wider bg-indigo-600 text-white border border-indigo-600 rounded-md hover:bg-indigo-700 transition-colors cursor-pointer select-none"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => handleDeclineInvite(invite.id)}
                          className="flex-1 py-1 px-2 text-[9px] font-black uppercase tracking-wider bg-white text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 rounded-md hover:bg-rose-50/20 transition-all cursor-pointer select-none"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2.5 p-1 rounded-full hover:bg-slate-50 transition-colors border border-slate-100/50"
          >
            <div className="h-8 w-8 rounded-full bg-indigo-50 border border-indigo-100/50 text-indigo-600 flex items-center justify-center font-black text-sm uppercase relative">
              {user?.name ? user.name[0] : 'U'}
              {(user?.emailVerified === false || user?.emailVerfied === false) && (
                <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-amber-500 border-2 border-white" />
              )}
            </div>
            <ChevronDown className="h-4 w-4 text-slate-400 opacity-60 pr-1 hidden sm:block" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-100 bg-white p-1.5 shadow-lg z-20 flex flex-col gap-0.5 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-3 py-2.5 border-b border-slate-50 mb-1 flex flex-col gap-0.5">
                <span className="text-xs font-bold text-slate-800 line-clamp-1">{user?.name}</span>
                <span className="text-[10px] font-medium text-slate-400 line-clamp-1">{user?.email}</span>

                {/* Email Verification Action */}
                {(user?.emailVerified === false || user?.emailVerfied === false) && (
                  <div className="mt-2 p-2 bg-amber-50 border border-amber-100 rounded-lg flex flex-col gap-1 text-left">
                    <span className="text-[9px] font-bold text-amber-800 flex items-center gap-1 select-none">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                      <span>Email Unverified</span>
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        sendVerificationEmail();
                      }}
                      disabled={isSendingVerification}
                      className="text-[9px] font-black text-indigo-700 hover:text-indigo-800 transition-colors uppercase tracking-wider text-left bg-indigo-50 border border-indigo-100/50 rounded px-1.5 py-1 disabled:opacity-50 select-none cursor-pointer mt-1"
                    >
                      {isSendingVerification ? 'Sending...' : 'Send Verification'}
                    </button>
                  </div>
                )}
              </div>
              
              <div className="flex flex-col gap-0.5 border-b border-slate-50 pb-1 mb-1">
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    setIsEditModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 rounded-lg text-left transition-colors w-full"
                >
                  <User className="h-4 w-4 text-slate-400" />
                  <span>Edit Profile</span>
                </button>
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    setIsDeactivateConfirmOpen(true);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-amber-600 hover:bg-amber-50 rounded-lg text-left transition-colors w-full"
                >
                  <ShieldAlert className="h-4 w-4 text-amber-500" />
                  <span>Deactivate Profile</span>
                </button>
              </div>

              <button
                onClick={logout}
                className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-lg text-left transition-colors w-full"
              >
                <LogOut className="h-4 w-4" />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit User Profile"
        size="md"
      >
        <form onSubmit={handleEditProfileSubmit} className="flex flex-col gap-4 text-left">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Full Name
            </label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none transition-colors bg-slate-50/50"
              placeholder="Enter your name"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-50 pt-4 mt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsEditModalOpen(false)}
              disabled={isUpdatingProfile}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isUpdatingProfile}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Deactivate Profile Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeactivateConfirmOpen}
        onClose={() => setIsDeactivateConfirmOpen(false)}
        onConfirm={handleConfirmDeactivate}
        title="Deactivate Profile Account"
        description="Are you sure you want to deactivate your profile account? You will be signed out immediately and will not be able to log back in until a system administrator reactivates your account."
        confirmText="Deactivate Profile"
        cancelText="Cancel"
        isSubmitting={isDeactivatingProfile}
      />

      {/* Leave Workspace Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isLeaveConfirmOpen}
        onClose={() => {
          setIsLeaveConfirmOpen(false);
          setLeaveWorkspaceTarget(null);
        }}
        onConfirm={handleLeaveWorkspaceConfirm}
        title="Leave Workspace"
        description={`Are you sure you want to leave "${leaveWorkspaceTarget?.name || 'this workspace'}"? You will lose access to all its campaigns, dashboards, and assets.`}
        confirmText="Leave Workspace"
        cancelText="Cancel"
        isSubmitting={isLeavingWorkspace}
      />

      {/* Inactive Workspace Alert Dialog */}
      <ConfirmDialog
        isOpen={isInactiveWorkspaceAlertOpen}
        onClose={() => {
          setIsInactiveWorkspaceAlertOpen(false);
          setInactiveWorkspaceTarget(null);
        }}
        onConfirm={() => {
          setIsInactiveWorkspaceAlertOpen(false);
          setInactiveWorkspaceTarget(null);
        }}
        title="Workspace Access Restricted"
        description={`You have been marked as inactive in "${inactiveWorkspaceTarget?.name || 'this workspace'}" by the workspace administrators. You no longer have access to its resources.`}
        confirmText="OK"
        cancelText={null}
      />
    </header>
  );
};

Topbar.propTypes = {
  onMenuToggle: PropTypes.func.isRequired,
};

export default Topbar;
