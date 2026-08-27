import React from 'react';
import PropTypes from 'prop-types';
import { Calendar, Trash2, ExternalLink, Download } from 'lucide-react';
import Button from '../ui/Button';
import { formatDate } from '../../utils/dateHelpers';
import useAuthStore from '../../store/authStore';

export const DashboardCard = ({
  id,
  title,
  created,
  onOpen,
  onDelete,
  onExport,
}) => {
  const role = useAuthStore((state) => state.user?.role || 'Viewer');
  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden group">
      <div className="h-32 bg-slate-50 border-b border-slate-100 p-4 flex items-center justify-center relative select-none">
        <div className="flex gap-1.5 items-end h-16 w-24">
          <div className="bg-indigo-200/50 w-4 h-[30%] rounded-t-sm group-hover:h-[45%] transition-all duration-300" />
          <div className="bg-indigo-300/60 w-4 h-[60%] rounded-t-sm group-hover:h-[75%] transition-all duration-300" />
          <div className="bg-indigo-400 w-4 h-[40%] rounded-t-sm group-hover:h-[55%] transition-all duration-300" />
          <div className="bg-indigo-200 w-4 h-[80%] rounded-t-sm group-hover:h-[95%] transition-all duration-300" />
        </div>
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="bg-indigo-600 text-[10px] text-white font-bold px-2 py-1 rounded-md shadow-sm">
            AI Generated
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h4 className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">
            {title}
          </h4>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
            <Calendar className="h-3.5 w-3.5" />
            <span>{formatDate(created)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-slate-50 pt-4 mt-1">
          <Button
            variant="primary"
            size="sm"
            className="flex-1 text-xs gap-1.5"
            onClick={() => onOpen(id)}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open</span>
          </Button>
          {role !== 'Viewer' && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 hover:bg-rose-50 hover:text-rose-600"
              onClick={() => onDelete(id)}
              title="Delete Dashboard"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

DashboardCard.propTypes = {
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  created: PropTypes.string.isRequired,
  onOpen: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default DashboardCard;
