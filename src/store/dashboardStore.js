import { create } from 'zustand';
import { DATE_RANGES } from '../utils/dateHelpers';

export const useDashboardStore = create((set) => ({
  savedDashboards: [],
  activeDashboard: null,
  filters: {
    dateRange: DATE_RANGES.LAST_30_DAYS,
    campaign: 'all',
    channel: 'all',
  },

  setSavedDashboards: (dashboards) => {
    set({ savedDashboards: dashboards });
  },

  setActiveDashboard: (dashboard) => {
    set({ activeDashboard: dashboard });
  },

  addDashboard: (dashboard) => {
    set((state) => ({
      savedDashboards: [dashboard, ...state.savedDashboards],
    }));
  },

  removeDashboard: (id) => {
    set((state) => ({
      savedDashboards: state.savedDashboards.filter((d) => d.id !== id),
    }));
  },

  setFilters: (updatedFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...updatedFilters },
    }));
  },

  resetFilters: () => {
    set({
      filters: {
        dateRange: DATE_RANGES.LAST_30_DAYS,
        campaign: 'all',
        channel: 'all',
      },
    });
  },
}));

export default useDashboardStore;
