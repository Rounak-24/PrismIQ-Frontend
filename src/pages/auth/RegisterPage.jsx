import React, { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { ROUTES } from '../../constants/routes';

// Validation Schema
const schema = yup.object().shape({
  name: yup.string().required('Name is required').min(2, 'Name must be at least 2 characters'),
  email: yup.string().email('Please enter a valid email').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
  organization: yup.string().required('Organization name is required').min(2, 'Organization must be at least 2 characters'),
});

export const RegisterPage = () => {
  const { register: registerUser, isRegistering } = useAuth();
  const submittingRef = useRef(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { name: '', email: '', password: '', organization: '' },
  });

  const onSubmit = (data) => {
    if (isRegistering || submittingRef.current) return;
    submittingRef.current = true;
    
    registerUser(
      {
        name: data.name,
        email: data.email,
        password: data.password,
        organization: data.organization,
      },
      {
        onSettled: () => {
          submittingRef.current = false;
        },
      }
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1 border-b border-slate-50 pb-4">
        <h2 className="text-base font-black text-slate-800">Create Account</h2>
        <p className="text-xs font-semibold text-slate-400">Set up your brand analytics organization</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input
          type="text"
          label="Full Name"
          placeholder="e.g. John Doe"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          type="email"
          label="Email Address"
          placeholder="e.g. admin@yourcompany.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          type="text"
          label="Organization Name"
          placeholder="e.g. Acme Agency"
          error={errors.organization?.message}
          {...register('organization')}
        />

        <Input
          type="password"
          label="Password"
          placeholder="••••••••"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full mt-2"
          isLoading={isRegistering}
        >
          <UserPlus className="h-4 w-4" />
          <span>Register</span>
        </Button>
      </form>

      <div className="text-center mt-3 border-t border-slate-50 pt-4 text-xs font-semibold text-slate-400">
        Already have an account?{' '}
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

export default RegisterPage;
