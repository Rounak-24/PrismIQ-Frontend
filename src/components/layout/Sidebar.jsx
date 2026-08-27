import React from 'react';
import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  MessageSquare,
  TrendingUp,
  Globe2,
  Users2,
  UploadCloud,
  Settings,
  ShieldCheck,
  BrainCircuit,
  X,
  Mail,
} from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import useAuthStore from '../../store/authStore';
import useWorkspaceStore from '../../store/workspaceStore';

export const Sidebar = ({ isOpen, onClose }) => {
  const user = useAuthStore((state) => state.user);
  const activeWorkspace = useWorkspaceStore((state) => state.activeWorkspace);
  const role = user?.role || 'Viewer';

  const navigationItems = [
    {
      label: 'Dashboards',
      path: ROUTES.DASHBOARD_HOME,
      icon: BarChart3,
      roles: ['Admin', 'Analyst', 'Viewer'],
    },
    {
      label: 'AI Chat Panel',
      path: ROUTES.CHAT,
      icon: MessageSquare,
      roles: ['Admin', 'Analyst'],
    },
    {
      label: 'Campaign Analytics',
      path: ROUTES.CAMPAIGN_ANALYTICS,
      icon: TrendingUp,
      roles: ['Admin', 'Analyst', 'Viewer'],
    },
    {
      label: 'Channel Analytics',
      path: ROUTES.CHANNEL_ANALYTICS,
      icon: Globe2,
      roles: ['Admin', 'Analyst', 'Viewer'],
    },
    {
      label: 'Customer Analytics',
      path: ROUTES.CUSTOMER_ANALYTICS,
      icon: Users2,
      roles: ['Admin', 'Analyst', 'Viewer'],
    },
    {
      label: 'Upload Datasets',
      path: ROUTES.DATA_UPLOAD,
      icon: UploadCloud,
      roles: ['Admin', 'Analyst'],
    },
    {
      label: 'Workspace Settings',
      path: ROUTES.WORKSPACE_SETTINGS,
      icon: Settings,
      roles: ['Admin'],
    },
    {
      label: 'User Management',
      path: ROUTES.USER_MANAGEMENT,
      icon: ShieldCheck,
      roles: ['Admin'],
    },
    {
      label: 'Sent Invites',
      path: ROUTES.SENT_INVITES,
      icon: Mail,
      roles: ['Admin'],
    },
  ];

  const visibleItems = activeWorkspace
    ? navigationItems.filter((item) => item.roles.includes(role))
    : [];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-60 bg-slate-950/40 backdrop-blur-sm md:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-60 flex w-64 flex-col bg-[#0f172a] text-slate-400 border-r border-slate-800 transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 select-none">
            <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white border border-indigo-500/20 shadow-md shadow-indigo-600/10">
              <BrainCircuit className="h-4 w-4" />
            </div>
            <span className="font-black text-white tracking-tight text-base">
              Prism<span className="text-indigo-400">.IQ</span>
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 py-4 border-b border-slate-800 bg-slate-950/20 select-none">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-bold text-slate-200 line-clamp-1">{user?.name}</span>
            <span className="text-[10px] font-medium text-slate-500 line-clamp-1">{user?.email}</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all select-none ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/10'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

Sidebar.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default Sidebar;
