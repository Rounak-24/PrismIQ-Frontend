import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Link } from 'react-router-dom';
import { KeyRound, Mail, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { ROUTES } from '../../constants/routes';

// Validation Schemas
const emailSchema = yup.object().shape({
  email: yup.string().email('Please enter a valid email').required('Email is required'),
});

const otpSchema = yup.object().shape({
  otp: yup.string().required('OTP is required').length(6, 'OTP must be exactly 6 digits'),
});

const passwordSchema = yup.object().shape({
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password'), null], 'Passwords must match')
    .required('Please confirm your new password'),
});

export const ForgotPasswordPage = () => {
  const { 
    forgotPassword, 
    isSendingReset,
    verifyOtp,
    isVerifyingOtp,
    resetPassword,
    isResettingPassword
  } = useAuth();

  const [step, setStep] = useState(1);
  const [userEmail, setUserEmail] = useState('');
  const [userOtp, setUserOtp] = useState('');

  // Form 1: Email Form
  const {
    register: registerEmail,
    handleSubmit: handleEmailSubmit,
    formState: { errors: emailErrors },
  } = useForm({
    resolver: yupResolver(emailSchema),
    defaultValues: { email: '' },
  });

  // Form 2: OTP Form
  const {
    register: registerOtp,
    handleSubmit: handleOtpSubmit,
    formState: { errors: otpErrors },
  } = useForm({
    resolver: yupResolver(otpSchema),
    defaultValues: { otp: '' },
  });

  // Form 3: Password Form
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
  } = useForm({
    resolver: yupResolver(passwordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onEmailSubmit = async (data) => {
    try {
      await forgotPassword(data.email);
      setUserEmail(data.email);
      setStep(2);
    } catch (err) {
      // Handled globally
    }
  };

  const onOtpSubmit = async (data) => {
    try {
      await verifyOtp({ email: userEmail, otp: data.otp });
      setUserOtp(data.otp);
      setStep(3);
    } catch (err) {
      // Handled globally
    }
  };

  const onPasswordSubmit = async (data) => {
    try {
      await resetPassword({ 
        email: userEmail, 
        otp: userOtp, 
        password: data.password, 
        confirmPassword: data.confirmPassword 
      });
      setStep(4);
    } catch (err) {
      // Handled globally
    }
  };

  // Step 4: Success View
  if (step === 4) {
    return (
      <div className="flex flex-col gap-5 text-center items-center py-4">
        <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-full mb-2">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-black text-slate-800">Password Changed</h2>
          <p className="text-xs font-semibold text-slate-400 max-w-xs leading-relaxed">
            Your workspace credentials have been successfully updated. You can now log in with your new password.
          </p>
        </div>
        <Link
          to={ROUTES.LOGIN}
          className="w-full mt-4"
        >
          <Button variant="primary" className="w-full">
            Proceed to Sign In
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header titles based on steps */}
      <div className="flex flex-col gap-1 border-b border-slate-50 pb-4">
        <h2 className="text-base font-black text-slate-800">
          {step === 1 && 'Reset Password'}
          {step === 2 && 'Verify Security Code'}
          {step === 3 && 'Choose New Password'}
        </h2>
        <p className="text-xs font-semibold text-slate-400">
          {step === 1 && 'Request a secure verification code to reset credentials'}
          {step === 2 && `Enter the 6-digit OTP code sent to ${userEmail}`}
          {step === 3 && 'Specify and confirm your new account security key'}
        </p>
      </div>

      {/* Step 1: Email Form */}
      {step === 1 && (
        <form onSubmit={handleEmailSubmit(onEmailSubmit)} className="flex flex-col gap-4">
          <Input
            type="email"
            label="Account Email Address"
            placeholder="e.g. user@acme.com"
            autoComplete="email"
            error={emailErrors.email?.message}
            {...registerEmail('email')}
          />

          <Button
            type="submit"
            variant="primary"
            className="w-full mt-2"
            isLoading={isSendingReset}
          >
            <Mail className="h-4 w-4" />
            <span>Send OTP Code</span>
          </Button>
        </form>
      )}

      {/* Step 2: OTP verification form */}
      {step === 2 && (
        <form onSubmit={handleOtpSubmit(onOtpSubmit)} className="flex flex-col gap-4">
          <Input
            type="text"
            label="6-Digit Verification Code"
            placeholder="e.g. 123456"
            maxLength={6}
            error={otpErrors.otp?.message}
            {...registerOtp('otp')}
          />

          <div className="flex flex-col gap-2">
            <Button
              type="submit"
              variant="primary"
              className="w-full mt-2"
              isLoading={isVerifyingOtp}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Verify Code</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full text-xs"
              onClick={() => setStep(1)}
              disabled={isVerifyingOtp}
            >
              Back
            </Button>
          </div>
        </form>
      )}

      {/* Step 3: Password input form */}
      {step === 3 && (
        <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="flex flex-col gap-4">
          <Input
            type="password"
            label="New Password"
            placeholder="••••••••"
            error={passwordErrors.password?.message}
            {...registerPassword('password')}
          />
          <Input
            type="password"
            label="Confirm New Password"
            placeholder="••••••••"
            error={passwordErrors.confirmPassword?.message}
            {...registerPassword('confirmPassword')}
          />

          <div className="flex flex-col gap-2">
            <Button
              type="submit"
              variant="primary"
              className="w-full mt-2"
              isLoading={isResettingPassword}
            >
              <Lock className="h-4 w-4" />
              <span>Reset Password</span>
            </Button>
          </div>
        </form>
      )}

      <div className="text-center mt-3 border-t border-slate-50 pt-4 text-xs font-semibold text-slate-400">
        Remember your password?{' '}
        <Link
          to={ROUTES.LOGIN}
          className="text-indigo-600 hover:text-indigo-800 transition-colors font-bold"
        >
          Sign in here
        </Link>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
