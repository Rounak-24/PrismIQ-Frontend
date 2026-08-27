import React from 'react';
import PropTypes from 'prop-types';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const Card = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={twMerge(
      'rounded-xl border border-slate-100 bg-white text-slate-950 shadow-sm transition-all',
      className
    )}
    {...props}
  />
));
Card.displayName = 'Card';
Card.propTypes = { className: PropTypes.string };

export const CardHeader = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={twMerge('flex flex-col space-y-1.5 p-6 border-b border-slate-50', className)}
    {...props}
  />
));
CardHeader.displayName = 'CardHeader';
CardHeader.propTypes = { className: PropTypes.string };

export const CardTitle = React.forwardRef(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={twMerge('text-lg font-semibold leading-none tracking-tight text-slate-900', className)}
    {...props}
  />
));
CardTitle.displayName = 'CardTitle';
CardTitle.propTypes = { className: PropTypes.string };

export const CardDescription = React.forwardRef(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={twMerge('text-xs text-slate-400 font-medium', className)}
    {...props}
  />
));
CardDescription.displayName = 'CardDescription';
CardDescription.propTypes = { className: PropTypes.string };

export const CardContent = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={twMerge('p-6 text-sm text-slate-600', className)} {...props} />
));
CardContent.displayName = 'CardContent';
CardContent.propTypes = { className: PropTypes.string };

export const CardFooter = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={twMerge('flex items-center p-6 pt-0 border-t border-slate-50 mt-6', className)}
    {...props}
  />
));
CardFooter.displayName = 'CardFooter';
CardFooter.propTypes = { className: PropTypes.string };
