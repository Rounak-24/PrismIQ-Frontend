import React, { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Link, useLocation } from 'react-router-dom';
import { LogIn, ShieldAlert } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { ROUTES } from '../../constants/routes';

// Validation Schema
const schema = yup.object().shape({
  email: yup.string().email('Please enter a valid email').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
});

export const LoginPage = () => {
  const { login, isLoggingIn, recoverAccount, isRecoveringAccount } = useAuth();
  const submittingRef = useRef(false);
  const location = useLocation();
  const [loginError, setLoginError] = useState(location.state?.error || null);

  const [isDeactivatedModalOpen, setIsDeactivatedModalOpen] = useState(false);
  const [deactivatedEmail, setDeactivatedEmail] = useState('');

  useEffect(() => {
    if (location.state?.error) {
      setLoginError(location.state.error);
      // Clear navigation state to prevent it from persisting on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    const email = sessionStorage.getItem('just_deactivated_email');
    if (email) {
      setDeactivatedEmail(email);
      setIsDeactivatedModalOpen(true);
    }
  }, []);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = (data) => {
    if (isLoggingIn || submittingRef.current) return;
    submittingRef.current = true;
    setLoginError(null);
    
    login(
      { email: data.email, password: data.password },
      {
        onError: (err) => {
          const responseData = err?.response?.data;
          const errMsg = responseData?.message || responseData?.error || err?.message || 'Login failed. Please check your credentials.';
          const isDeactivated = 
            err?.response?.status === 403 || 
            (errMsg && (
              errMsg.toLowerCase().includes('deactivate') || 
              errMsg.toLowerCase().includes('deactivated') ||
              errMsg.toLowerCase().includes('inactive')
            ));
          
          if (isDeactivated) {
            setDeactivatedEmail(data.email);
            setIsDeactivatedModalOpen(true);
          } else {
            setLoginError(errMsg);
          }
        },
        onSettled: () => {
          submittingRef.current = false;
        },
      }
    );
  };

  const handleRecover = () => {
    if (!deactivatedEmail) return;
    recoverAccount(deactivatedEmail, {
      onSuccess: () => {
        setIsDeactivatedModalOpen(false);
        sessionStorage.removeItem('just_deactivated_email');
      }
    });
  };

  const handleLoginAnother = () => {
    setIsDeactivatedModalOpen(false);
    sessionStorage.removeItem('just_deactivated_email');
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1 border-b border-slate-50 pb-4">
        <h2 className="text-base font-black text-slate-800">Welcome Back</h2>
        <p className="text-xs font-semibold text-slate-400">Sign in to access your analytics workspace</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {loginError && (
          <div className="p-3 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-100/60 rounded-xl text-center select-none animate-in fade-in slide-in-from-top-2 duration-200">
            {loginError}
          </div>
        )}
        <Input
          type="email"
          label="Email Address"
          placeholder="e.g. analyst@acme.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          type="password"
          label="Password"
          placeholder="••••••••"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex justify-end">
          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            Forgot Password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full mt-2"
          isLoading={isLoggingIn}
        >
          <LogIn className="h-4 w-4" />
          <span>Sign In</span>
        </Button>
      </form>

      <div className="text-center mt-3 border-t border-slate-50 pt-4 text-xs font-semibold text-slate-400">
        Don't have an account?{' '}
        <Link
          to={ROUTES.REGISTER}
          className="text-indigo-600 hover:text-indigo-800 transition-colors font-bold"
        >
          Register here
        </Link>
      </div>

      {/* Account Deactivated Modal */}
      <Modal
        isOpen={isDeactivatedModalOpen}
        onClose={handleLoginAnother}
        title="Account Deactivated"
        size="sm"
      >
        <div className="flex flex-col gap-4 text-center select-none py-2">
          <div className="flex justify-center">
            <div className="p-3.5 bg-amber-50 rounded-full border border-amber-100 flex items-center justify-center animate-bounce">
              <ShieldAlert className="h-7 w-7 text-amber-600 animate-pulse" />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
              Profile Deactivated
            </h3>
            <p className="text-[11px] font-semibold text-slate-400 leading-relaxed max-w-xs mx-auto mt-1">
              Your profile account for <strong className="font-bold text-indigo-600">{deactivatedEmail}</strong> is currently deactivated.
            </p>
          </div>
          <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-slate-50">
            <Button
              type="button"
              variant="primary"
              className="w-full text-xs py-2.5 font-bold"
              onClick={handleRecover}
              isLoading={isRecoveringAccount}
            >
              Recover Account
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full text-xs py-2.5 font-semibold text-slate-500 hover:text-slate-700"
              onClick={handleLoginAnother}
              disabled={isRecoveringAccount}
            >
              Login with Another Account
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default LoginPage;
