import React, { useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import useDashboard from '../../hooks/useDashboard';
import DashboardCanvas from '../../components/dashboard/DashboardCanvas';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Button from '../../components/ui/Button';
import { ArrowLeft } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { exportToPDF } from '../../utils/exportHelpers';
import useDashboardStore from '../../store/dashboardStore';

export const DashboardViewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { setSavedDashboards, setActiveDashboard } = useDashboardStore();
  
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
  
  const {
    activeDashboard,
    fetchDashboardDetails,
  } = useDashboard();

  const { isLoading, error } = fetchDashboardDetails(id);

  // Auto-export visual trigger when requested from query params
  useEffect(() => {
    if (activeDashboard && searchParams.get('export') === 'true') {
      const timer = setTimeout(() => {
        exportToPDF('dashboard-canvas-main', `${activeDashboard.title.toLowerCase().replace(/\s+/g, '_')}.pdf`);
        // Clear param
        searchParams.delete('export');
        setSearchParams(searchParams);
      }, 1500); // Allow animation loops to finish
      return () => clearTimeout(timer);
    }
  }, [activeDashboard, searchParams, setSearchParams]);

  if (isLoading) {
    return <LoadingSpinner fullPage />;
  }

  if (error || !activeDashboard) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center h-[300px]">
        <h3 className="text-sm font-bold text-slate-800 mb-1">Dashboard Not Found</h3>
        <p className="text-xs text-slate-400 font-semibold mb-4">
          The dashboard may have been deleted or the link is invalid.
        </p>
        <Button variant="outline" size="sm" onClick={() => navigate(ROUTES.DASHBOARD_HOME)}>
          Back to list
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Top Header */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 rounded-lg shrink-0"
          onClick={() => navigate(ROUTES.DASHBOARD_HOME)}
          title="Back to Saved list"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex flex-col">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
            Saved Dashboard
          </span>
          <h1 className="text-lg font-black text-slate-900 mt-1 leading-none">{activeDashboard.title}</h1>
        </div>
      </div>

      {/* Render Canvas */}
      <DashboardCanvas
        dashboard={activeDashboard}
        id="dashboard-canvas-main"
      />
    </div>
  );
};

export default DashboardViewPage;
