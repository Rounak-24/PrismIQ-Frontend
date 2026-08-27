import React from 'react';
import PropTypes from 'prop-types';
import LineChart from './LineChart';
import BarChart from './BarChart';
import PieChart from './PieChart';
import AreaChart from './AreaChart';
import FunnelChart from './FunnelChart';
import { AlertCircle } from 'lucide-react';

export const ChartRenderer = ({
  type = 'line',
  data = [],
  xKey,
  yKey,
  title,
  height = 300,
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="w-full flex items-center justify-center border border-slate-100 rounded-xl bg-slate-50/50 h-[300px]">
        <div className="flex flex-col items-center gap-2 text-slate-400">
          <AlertCircle className="h-5 w-5" />
          <span className="text-xs font-semibold uppercase tracking-wider">No chart data available</span>
        </div>
      </div>
    );
  }

  const normalizedType = type.toLowerCase();

  switch (normalizedType) {
    case 'line':
      return <LineChart data={data} xKey={xKey} yKey={yKey} title={title} height={height} />;
    case 'bar':
      return <BarChart data={data} xKey={xKey} yKey={yKey} title={title} height={height} />;
    case 'pie':
      return <PieChart data={data} xKey={xKey} yKey={yKey} title={title} height={height} />;
    case 'area':
      return <AreaChart data={data} xKey={xKey} yKey={yKey} title={title} height={height} />;
    case 'funnel':
      return <FunnelChart data={data} xKey={xKey} yKey={yKey} title={title} height={height} />;
    default:
      return (
        <div className="w-full flex items-center justify-center border border-rose-100 rounded-xl bg-rose-50/30 h-[300px] text-center p-4">
          <div className="flex flex-col items-center gap-1.5 text-rose-500">
            <AlertCircle className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Unsupported Chart Type</span>
            <span className="text-[10px] font-medium text-rose-400">"{type}" cannot be resolved by the visualizer</span>
          </div>
        </div>
      );
  }
};

ChartRenderer.propTypes = {
  type: PropTypes.string,
  data: PropTypes.arrayOf(PropTypes.object),
  xKey: PropTypes.string.isRequired,
  yKey: PropTypes.oneOfType([PropTypes.string, PropTypes.arrayOf(PropTypes.string)]).isRequired,
  title: PropTypes.string,
  height: PropTypes.number,
};

export default ChartRenderer;
