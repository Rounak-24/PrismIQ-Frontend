import React from 'react';
import PropTypes from 'prop-types';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const Badge = ({
  className,
  variant = 'primary',
  children,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 select-none';
  
  const variants = {
    primary: 'border-transparent bg-indigo-50 text-indigo-700 hover:bg-indigo-100',
    secondary: 'border-transparent bg-slate-100 text-slate-700 hover:bg-slate-200',
    success: 'border-transparent bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
    warning: 'border-transparent bg-amber-50 text-amber-700 hover:bg-amber-100',
    danger: 'border-transparent bg-rose-50 text-rose-700 hover:bg-rose-100',
    info: 'border-transparent bg-blue-50 text-blue-700 hover:bg-blue-100',
  };

  return (
    <span
      className={twMerge(clsx(baseStyles, variants[variant], className))}
      {...props}
    >
      {children}
    </span>
  );
};

Badge.propTypes = {
  className: PropTypes.string,
  variant: PropTypes.oneOf(['primary', 'secondary', 'success', 'warning', 'danger', 'info']),
  children: PropTypes.node.isRequired,
};

export default Badge;
