import React from 'react';
import PropTypes from 'prop-types';
import { AreaChart, BrainCircuit } from 'lucide-react';

export const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md flex flex-col gap-6 bg-white border border-slate-100 p-8 rounded-2xl shadow-xl">
        {/* Platform Branding Logo */}
        <div className="flex flex-col items-center text-center gap-2 mb-2 select-none">
          <div className="h-12 w-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/20 border border-indigo-500/30">
            <BrainCircuit className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-1.5">
            Prism<span className="text-indigo-600">.IQ</span>
          </h1>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-widest">
            Marketing Intelligence Platform
          </p>
        </div>

        {/* Child Form Pages */}
        {children}
      </div>
    </div>
  );
};

AuthLayout.propTypes = {
  children: PropTypes.node.isRequired,
};

export default AuthLayout;
