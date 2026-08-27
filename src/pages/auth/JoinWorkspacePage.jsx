import React from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ShieldCheck, UserCheck, Loader2 } from 'lucide-react';
import workspaceApi from '../../api/workspace.api';
import useAuthStore from '../../store/authStore';
import useWorkspaceStore from '../../store/workspaceStore';
import { ROUTES } from '../../constants/routes';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const joinSchema = yup.object().shape({
  name: yup.string().required('Full name is required').min(2, 'Name must be at least 2 characters'),
  password: yup.string().required('Password is required').min(6, 'Password must be at least 6 characters'),
});

export const JoinWorkspacePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const setAuth = useAuthStore((state) => state.setAuth);
  const { setActiveWorkspace, setWorkspaces } = useWorkspaceStore();

  const token = searchParams.get('token') || 'ws-invite-w1-Viewer';
  const email = searchParams.get('email') || 'colleague@company.com';
  const workspaceName = searchParams.get('workspaceName') || 'Marketing Workspace';

  // Decode role from token format (ws-invite-<wsId>-<role>)
  const tokenParts = token.split('-');
  const role = tokenParts[3] || 'Viewer';

  const joinMutation = useMutation({
    mutationFn: ({ name, password }) => workspaceApi.joinWorkspace(token, email, password, name),
    onSuccess: (data) => {
      // 1. Save user details and tokens
      setAuth(data.user, data.workspaces, data.accessToken, data.refreshToken);
      
      // 2. Set newly joined workspace as active workspace
      setWorkspaces(data.workspaces || []);
      const matchedWs = (data.workspaces || []).find(w => w.name === workspaceName);
      if (matchedWs) {
        setActiveWorkspace(matchedWs);
      } else if (data.workspaces && data.workspaces.length > 0) {
        setActiveWorkspace(data.workspaces[0]);
      }

      toast.success(`Successfully joined ${workspaceName}!`);
      
      if (role === 'Viewer') {
        navigate(ROUTES.DASHBOARD_HOME);
      } else {
        navigate(ROUTES.CHAT);
      }
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to join workspace. The link may be invalid.');
    }
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(joinSchema),
    defaultValues: { name: '', password: '' },
  });

  const onSubmit = (formData) => {
    joinMutation.mutate({ name: formData.name, password: formData.password });
  };

  return (
    <div className="flex flex-col gap-6 text-center items-center py-6 select-none">
      <div className="p-3 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-full shadow-sm">
        <UserCheck className="h-8 w-8" />
      </div>

      <div className="flex flex-col gap-1.5">
        <h2 className="text-lg font-black text-slate-800">Workspace Invitation</h2>
        <p className="text-xs font-semibold text-slate-400 max-w-xs leading-relaxed">
          You have been invited to join <span className="text-slate-700 font-bold">{workspaceName}</span> as a <span className="text-indigo-600 font-bold">{role}</span>.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="w-full flex flex-col gap-4 text-left mt-2">
        <Input
          type="email"
          label="Invited Email Address"
          value={email}
          disabled
          className="bg-slate-50 border-slate-200 text-slate-400 font-medium"
        />

        <Input
          type="text"
          label="Your Full Name"
          placeholder="e.g. Alice Smith"
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          type="password"
          label="Choose Password"
          placeholder="Min. 6 characters"
          error={errors.password?.message}
          {...register('password')}
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full mt-2"
          isLoading={joinMutation.isPending}
        >
          <span>Accept Invitation & Join</span>
        </Button>
      </form>
    </div>
  );
};

export default JoinWorkspacePage;
