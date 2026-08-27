import React from 'react';
import PropTypes from 'prop-types';
import {
  ResponsiveContainer,
  FunnelChart as RechartsFunnelChart,
  Funnel,
  Tooltip,
  Cell,
  LabelList,
} from 'recharts';
import { CHART_COLORS } from '../../constants/chartColors';
import { formatNumber } from '../../utils/formatters';

export const FunnelChart = ({
  data,
  xKey = 'name',
  yKey = 'value',
  height = 300,
  title,
}) => {
  return (
    <div className="w-full flex flex-col gap-2 bg-white p-4 rounded-xl border border-slate-50">
      {title && <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">{title}</h4>}
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height={height} minWidth={0}>
          <RechartsFunnelChart margin={{ top: 10, right: 80, left: 10, bottom: 10 }}>
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.96)',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              }}
              formatter={(value) => [formatNumber(value), '']}
            />
            <Funnel data={data} dataKey={yKey} nameKey={xKey}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
              ))}
              <LabelList
                position="right"
                fill="#475569"
                stroke="none"
                dataKey={xKey}
                style={{ fontSize: '11px', fontWeight: 'bold' }}
              />
            </Funnel>
          </RechartsFunnelChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

FunnelChart.propTypes = {
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  xKey: PropTypes.string,
  yKey: PropTypes.string,
  height: PropTypes.number,
  title: PropTypes.string,
};

export default FunnelChart;
