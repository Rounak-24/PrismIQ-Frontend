import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import { ROUTES } from '../constants/routes';
import { Home } from 'lucide-react';

export const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center select-none">
      <div className="flex flex-col items-center gap-3 max-w-sm">
        <h1 className="text-8xl font-black text-slate-200 tracking-wider">404</h1>
        <h2 className="text-lg font-bold text-slate-800 leading-none">Page Not Found</h2>
        <p className="text-xs text-slate-400 font-semibold leading-relaxed mt-2 mb-6">
          The page you are trying to reach doesn't exist, has been removed, or you don't have permission to access it.
        </p>
        <Button
          variant="primary"
          className="gap-2 text-xs w-full"
          onClick={() => navigate(ROUTES.DASHBOARD_HOME)}
        >
          <Home className="h-4 w-4" />
          <span>Go to Dashboard Home</span>
        </Button>
      </div>
    </div>
  );
};

export default NotFoundPage;
