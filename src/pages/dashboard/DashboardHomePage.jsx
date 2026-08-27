import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useDashboard from '../../hooks/useDashboard';
import PageHeader from '../../components/shared/PageHeader';
import DashboardCard from '../../components/dashboard/DashboardCard';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import EmptyState from '../../components/shared/EmptyState';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Button from '../../components/ui/Button';
import { Plus, MessageSquare } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { exportToPDF } from '../../utils/exportHelpers';
import useDashboardStore from '../../store/dashboardStore';

export const DashboardHomePage = () => {
  const navigate = useNavigate();
  const { savedDashboards, fetchDashboards, deleteDashboard } = useDashboard();
  const { setSavedDashboards, setActiveDashboard } = useDashboardStore();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [targetId, setTargetId] = useState(null);

  useEffect(() => {
    return () => {
      setTimeout(() => {
        if (!window.location.pathname.startsWith('/dashboard')) {
          setSavedDashboards([]);
          setActiveDashboard(null);
        }
      }, 50);
    };
  }, [setSavedDashboards, setActiveDashboard]);

  const { isLoading } = fetchDashboards();

  const handleOpen = (id) => {
    navigate(ROUTES.DASHBOARD_VIEW.replace(':id', id));
  };

  const handleDeleteClick = (id) => {
    setTargetId(id);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = () => {
    if (targetId) {
      deleteDashboard(targetId);
    }
    setShowDeleteModal(false);
    setTargetId(null);
  };

  if (isLoading) {
    return <LoadingSpinner fullPage />;
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <PageHeader
        title="Saved Dashboards"
        subtitle="Manage and analyze AI-compiled marketing summaries"
        action={
          <Button
            variant="primary"
            className="text-xs gap-1.5"
            onClick={() => navigate(ROUTES.CHAT)}
          >
            <Plus className="h-4 w-4" />
            <span>Generate Dashboard</span>
          </Button>
        }
      />

      {(!Array.isArray(savedDashboards) || savedDashboards.length === 0) ? (
        <EmptyState
          icon="LineChart"
          title="No Dashboards Saved"
          description="Ask the AI Assistant in the Chat panel to assemble metrics, and click 'Save Dashboard'."
          action={
            <Button variant="primary" className="text-xs" onClick={() => navigate(ROUTES.CHAT)}>
              <MessageSquare className="h-4 w-4 mr-2" />
              <span>Go to Chat</span>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedDashboards.map((dash, index) => (
            <DashboardCard
              key={dash.id || index}
              id={dash.id}
              title={dash.title}
              created={dash.created}
              onOpen={handleOpen}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      )}

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Dashboard"
        description="Are you sure you want to delete this saved dashboard? This will remove all associated charts and KPIs."
      />
    </div>
  );
};

export default DashboardHomePage;
