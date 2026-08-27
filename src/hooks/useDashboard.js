import React, { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import dashboardApi from '../api/dashboard.api';
import useDashboardStore from '../store/dashboardStore';
import useWorkspaceStore from '../store/workspaceStore';

export const useDashboard = () => {
  const queryClient = useQueryClient();
  const {
    savedDashboards,
    activeDashboard,
    filters,
    setSavedDashboards,
    setActiveDashboard,
    addDashboard,
    removeDashboard,
    setFilters,
  } = useDashboardStore();

  const useDashboardsQuery = () => {
    const activeWorkspace = useWorkspaceStore((state) => state.activeWorkspace);
    const workspaceId = activeWorkspace?.id || '';

    const query = useQuery({
      queryKey: ['dashboards', workspaceId],
      queryFn: () => dashboardApi.getDashboards(workspaceId),
      enabled: !!workspaceId,
    });

    const data = query.data;
    useEffect(() => {
      if (data) {
        let dashboardsList = [];
        if (Array.isArray(data)) {
          dashboardsList = data;
        } else if (data) {
          if (Array.isArray(data.dashboards)) {
            dashboardsList = data.dashboards;
          } else if (Array.isArray(data.data)) {
            dashboardsList = data.data;
          } else if (data.data && Array.isArray(data.data.dashboards)) {
            dashboardsList = data.data.dashboards;
          }
        }
        setSavedDashboards(dashboardsList);
      }
    }, [data]);

    return query;
  };

  const useDashboardDetailsQuery = (id) => {
    const activeWorkspace = useWorkspaceStore((state) => state.activeWorkspace);
    const workspaceId = activeWorkspace?.id || '';

    // Only run workspace query if savedDashboards list is empty
    const shouldFetchAll = savedDashboards.length === 0 && !!workspaceId;

    const listQuery = useQuery({
      queryKey: ['dashboards', workspaceId],
      queryFn: () => dashboardApi.getDashboards(workspaceId),
      enabled: shouldFetchAll,
    });

    const listData = listQuery.data;

    useEffect(() => {
      if (listData) {
        let dashboardsList = [];
        if (Array.isArray(listData)) {
          dashboardsList = listData;
        } else if (listData) {
          if (Array.isArray(listData.dashboards)) {
            dashboardsList = listData.dashboards;
          } else if (Array.isArray(listData.data)) {
            dashboardsList = listData.data;
          } else if (listData.data && Array.isArray(listData.data.dashboards)) {
            dashboardsList = listData.data.dashboards;
          }
        }
        setSavedDashboards(dashboardsList);
      }
    }, [listData, setSavedDashboards]);

    useEffect(() => {
      if (id && savedDashboards.length > 0) {
        const found = savedDashboards.find((d) => String(d.id) === String(id));
        if (found) {
          setActiveDashboard(found);
        } else {
          setActiveDashboard(null);
        }
      }
    }, [id, savedDashboards, setActiveDashboard]);

    return {
      isLoading: shouldFetchAll ? listQuery.isLoading : false,
      error: shouldFetchAll ? listQuery.error : null,
      data: activeDashboard,
    };
  };

  const saveDashboardMutation = useMutation({
    mutationFn: (dashboardData) => {
      const activeWorkspace = useWorkspaceStore.getState().activeWorkspace;
      const workspaceId = activeWorkspace?.id || 'w1';
      return dashboardApi.saveDashboard({
        workspaceId,
        dashboard: dashboardData,
      });
    },
    onSuccess: (data) => {
      addDashboard(data);
      queryClient.invalidateQueries({ queryKey: ['dashboards'] });
      toast.success('Dashboard saved successfully');
    },
  });

  const deleteDashboardMutation = useMutation({
    mutationFn: (id) => dashboardApi.deleteDashboard(id),
    onSuccess: (_, id) => {
      removeDashboard(id);
      queryClient.invalidateQueries({ queryKey: ['dashboards'] });
      toast.success('Dashboard deleted successfully');
    },
  });

  return {
    savedDashboards,
    activeDashboard,
    filters,
    setFilters,
    fetchDashboards: useDashboardsQuery,
    fetchDashboardDetails: useDashboardDetailsQuery,
    saveDashboard: saveDashboardMutation.mutate,
    isSaving: saveDashboardMutation.isPending,
    deleteDashboard: deleteDashboardMutation.mutate,
    isDeleting: deleteDashboardMutation.isPending,
  };
};

export default useDashboard;
