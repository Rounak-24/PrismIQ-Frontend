import { create } from 'zustand';
import { useAuthStore } from './authStore';

export const useWorkspaceStore = create((set, get) => ({
  activeWorkspace: null,
  workspaces: [],
  workspaceUsers: [],
  isCreateModalOpen: false,

  setCreateModalOpen: (isOpen) => set({ isCreateModalOpen: isOpen }),

  setActiveWorkspace: (workspace) => {
    set({ activeWorkspace: workspace });
    if (workspace) {
      useAuthStore.getState().switchWorkspaceRole(workspace.id);
    }
  },

  setWorkspaces: (workspaces) => {
    set({ workspaces });
  },

  addWorkspace: (workspace) => {
    set((state) => ({
      workspaces: [...state.workspaces, workspace],
    }));
  },

  updateWorkspace: (workspaceId, data) => {
    set((state) => {
      const updatedList = state.workspaces.map((w) => (w.id === workspaceId ? { ...w, ...data } : w));
      const nextActive = state.activeWorkspace?.id === workspaceId 
        ? { ...state.activeWorkspace, ...data } 
        : state.activeWorkspace;
      return {
        workspaces: updatedList,
        activeWorkspace: nextActive,
      };
    });
  },

  removeWorkspace: (workspaceId) => {
    set((state) => {
      const updatedList = state.workspaces.filter((w) => w.id !== workspaceId);
      const nextActive = state.activeWorkspace?.id === workspaceId 
        ? updatedList[0] || null 
        : state.activeWorkspace;
      if (nextActive) {
        useAuthStore.getState().switchWorkspaceRole(nextActive.id);
      }
      return {
        workspaces: updatedList,
        activeWorkspace: nextActive,
      };
    });
  },

  setWorkspaceUsers: (users) => {
    set({ workspaceUsers: users });
  },

  addWorkspaceUser: (user) => {
    set((state) => ({
      workspaceUsers: [...state.workspaceUsers, user],
    }));
  },

  updateWorkspaceUser: (userId, data) => {
    set((state) => ({
      workspaceUsers: state.workspaceUsers.map((u) => (u.id === userId ? { ...u, ...data } : u)),
    }));
  },

  removeWorkspaceUser: (userId) => {
    set((state) => ({
      workspaceUsers: state.workspaceUsers.filter((u) => u.id !== userId),
    }));
  },
}));

export default useWorkspaceStore;
