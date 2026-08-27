import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      workspaces: [],
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      setAuth: (user, workspaces, accessToken, refreshToken) => {
        const defaultWs = workspaces && workspaces.length > 0 ? workspaces[0] : null;
        const role = defaultWs?.role || 'Viewer';
        console.log('[setAuth Debug] user:', user);
        console.log('[setAuth Debug] workspaces:', workspaces);
        console.log('[setAuth Debug] resolved initial role:', role);

        set({
          user: user ? { ...user, role } : null,
          workspaces: workspaces || [],
          accessToken,
          refreshToken,
          isAuthenticated: !!accessToken,
        });
      },

      clearAuth: () => {
        set({
          user: null,
          workspaces: [],
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        });
      },

      switchWorkspaceRole: (workspaceId) => {
        const workspacesList = get().workspaces;
        const currentUser = get().user;
        console.log('[switchWorkspaceRole Debug] workspaceId input:', workspaceId);
        console.log('[switchWorkspaceRole Debug] workspacesList:', workspacesList);
        console.log('[switchWorkspaceRole Debug] currentUser:', currentUser);
        if (currentUser) {
          const wsEntry = workspacesList ? workspacesList.find((w) => w.id === workspaceId) : null;
          const role = wsEntry?.role || 'Viewer';
          console.log('[switchWorkspaceRole Debug] selected role:', role);
          set({ user: { ...currentUser, role } });
        }
      },

      updateUser: (userData) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...userData } });
        }
      },

      hasRole: (roles) => {
        const currentUser = get().user;
        if (!currentUser) return false;
        if (Array.isArray(roles)) {
          return roles.includes(currentUser.role);
        }
        return currentUser.role === roles;
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);

export default useAuthStore;
