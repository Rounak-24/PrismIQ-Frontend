import React from 'react';
import PropTypes from 'prop-types';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const Table = React.forwardRef(({ className, ...props }, ref) => (
  <div className="relative w-full overflow-auto border border-slate-100 rounded-lg">
    <table
      ref={ref}
      className={twMerge('w-full caption-bottom text-sm border-collapse', className)}
      {...props}
    />
  </div>
));
Table.displayName = 'Table';
Table.propTypes = { className: PropTypes.string };

export const TableHeader = React.forwardRef(({ className, ...props }, ref) => (
  <thead ref={ref} className={twMerge('bg-slate-50 border-b border-slate-100', className)} {...props} />
));
TableHeader.displayName = 'TableHeader';
TableHeader.propTypes = { className: PropTypes.string };

export const TableBody = React.forwardRef(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={twMerge('[&_tr:last-child]:border-0 bg-white', className)}
    {...props}
  />
));
TableBody.displayName = 'TableBody';
TableBody.propTypes = { className: PropTypes.string };

export const TableRow = React.forwardRef(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={twMerge(
      'border-b border-slate-100 transition-colors hover:bg-slate-50/50 data-[state=selected]:bg-slate-100',
      className
    )}
    {...props}
  />
));
TableRow.displayName = 'TableRow';
TableRow.propTypes = { className: PropTypes.string };

export const TableHead = React.forwardRef(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={twMerge(
      'h-12 px-4 text-left align-middle font-semibold text-slate-500 uppercase tracking-wider text-xs select-none [&:has([role=checkbox])]:pr-0',
      className
    )}
    {...props}
  />
));
TableHead.displayName = 'TableHead';
TableHead.propTypes = { className: PropTypes.string };

export const TableCell = React.forwardRef(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={twMerge('p-4 align-middle [&:has([role=checkbox])]:pr-0 text-slate-700 font-medium', className)}
    {...props}
  />
));
TableCell.displayName = 'TableCell';
TableCell.propTypes = { className: PropTypes.string };
