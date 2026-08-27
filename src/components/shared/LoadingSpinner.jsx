import React from 'react';
import PropTypes from 'prop-types';
import { Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const LoadingSpinner = ({
  fullPage = false,
  className,
  size = 'md',
}) => {
  const sizes = {
    sm: 'h-6 w-6',
    md: 'h-10 w-10',
    lg: 'h-16 w-16',
  };

  const spinner = (
    <Loader2 className={twMerge(clsx('animate-spin text-indigo-600', sizes[size]), className)} />
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-50/80 backdrop-blur-sm">
        <div className="flex flex-col items-center gap-3">
          {spinner}
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest animate-pulse">
            Loading Platform...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-48 w-full items-center justify-center">
      {spinner}
    </div>
  );
};

LoadingSpinner.propTypes = {
  fullPage: PropTypes.bool,
  className: PropTypes.string,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
};

export default LoadingSpinner;
