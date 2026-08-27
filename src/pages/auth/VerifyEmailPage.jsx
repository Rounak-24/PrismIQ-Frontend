import React, { useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import Button from '../../components/ui/Button';
import { ROUTES } from '../../constants/routes';

export const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || 'mock-token';
  const { verifyEmail, isVerifying } = useAuth();
  
  // Guard double execution in React StrictMode
  const verifiedRef = useRef(false);

  useEffect(() => {
    if (token && !verifiedRef.current) {
      verifiedRef.current = true;
      // Delay slightly to feel polished
      const timer = setTimeout(() => {
        verifyEmail(token);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [token, verifyEmail]);

  return (
    <div className="flex flex-col gap-6 text-center items-center py-6">
      {isVerifying ? (
        <>
          <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
          <div className="flex flex-col gap-1.5">
            <h2 className="text-base font-black text-slate-800">Verifying Workspace</h2>
            <p className="text-xs font-semibold text-slate-400">
              Confirming your security token with our servers...
            </p>
          </div>
        </>
      ) : (
        <>
          <div className="p-3 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-full">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <div className="flex flex-col gap-1.5">
            <h2 className="text-base font-black text-slate-800">Email Verified</h2>
            <p className="text-xs font-semibold text-slate-400 max-w-xs leading-relaxed">
              Your email address has been successfully verified. You can now access the workspace.
            </p>
          </div>
          <Link to={ROUTES.LOGIN} className="w-full mt-2">
            <Button variant="primary" className="w-full">
              Proceed to Sign In
            </Button>
          </Link>
        </>
      )}
    </div>
  );
};

export default VerifyEmailPage;
