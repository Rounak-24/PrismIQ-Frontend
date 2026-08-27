import React from 'react';
import PropTypes from 'prop-types';
import * as LucideIcons from 'lucide-react';

export const EmptyState = ({
  icon = 'FileQuestion',
  title = 'No records found',
  description = 'Try adjusting your search criteria or uploading fresh datasets.',
  action,
}) => {
  const IconComponent = LucideIcons[icon] || LucideIcons.FileQuestion;

  return (
    <div className="flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-200 rounded-xl bg-slate-50/30 min-h-[300px]">
      <div className="p-3.5 bg-slate-100 rounded-full text-slate-400 mb-4 border border-slate-200/50">
        <IconComponent className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-bold text-slate-800 mb-1">{title}</h3>
      <p className="text-xs text-slate-400 max-w-sm font-medium mb-5">{description}</p>
      {action && <div className="flex justify-center">{action}</div>}
    </div>
  );
};

EmptyState.propTypes = {
  icon: PropTypes.string,
  title: PropTypes.string,
  description: PropTypes.string,
  action: PropTypes.node,
};

export default EmptyState;
