import React from 'react';
import PropTypes from 'prop-types';
import {
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { CHART_COLORS } from '../../constants/chartColors';
import { formatNumber } from '../../utils/formatters';

const X_ALIASES = {
  campaign: ['campaign', 'name', 'campaign_name', 'campaignName', 'Campaign', 'Name'],
  channel: ['channel', 'platform', 'channel_name', 'platformName', 'Channel', 'Platform'],
  date: ['date', 'week', 'month', 'timestamp', 'sentAt', 'Date', 'Week', 'Month'],
};

const ALIASES = {
  total_revenue: ['revenue', 'total_revenue', 'totalRevenue', 'Revenue'],
  revenue: ['revenue', 'total_revenue', 'totalRevenue', 'Revenue'],
  total_cost: ['spend', 'cost', 'total_cost', 'totalCost', 'Spend', 'Cost'],
  cost: ['spend', 'cost', 'total_cost', 'totalCost', 'Spend', 'Cost'],
  spend: ['spend', 'cost', 'total_cost', 'totalCost', 'Spend', 'Cost'],
  conversions: ['conversions', 'conversion', 'Conversions', 'Conversion'],
  conversion: ['conversions', 'conversion', 'Conversions', 'Conversion'],
  clicks: ['clicks', 'click', 'Clicks', 'Click'],
  impressions: ['impressions', 'impression', 'Impressions', 'Impression'],
  total_profit: ['profit', 'total_profit', 'net_profit', 'totalProfit', 'netProfit', 'Profit'],
  profit: ['profit', 'total_profit', 'net_profit', 'totalProfit', 'netProfit', 'Profit'],
};

const cleanNumericValue = (val) => {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number') return val;
  if (typeof val === 'bigint') return Number(val);
  
  let strVal = '';
  if (typeof val === 'object') {
    if (typeof val.toNumber === 'function') {
      return val.toNumber();
    }
    strVal = String(val);
  } else {
    strVal = String(val);
  }

  const cleaned = strVal.replace(/[$,%]/g, '').trim();
  const num = Number(cleaned);
  return isNaN(num) ? 0 : num;
};

const normalizeChartData = (data, xKey, yKey) => {
  if (!data || data.length === 0) return [];
  
  const sample = data[0];
  const dataKeys = Object.keys(sample);

  // Find X-axis key alias
  let activeXKey = xKey;
  if (!(xKey in sample)) {
    const xAliases = X_ALIASES[xKey] || [];
    const foundXAlias = xAliases.find((alias) => alias in sample);
    if (foundXAlias) {
      activeXKey = foundXAlias;
    }
  }

  return data.map((item) => {
    const newItem = { ...item };
    
    // Bind resolved X-axis category
    if (activeXKey !== xKey) {
      newItem[xKey] = item[activeXKey];
    }

    if (yKey in newItem) {
      newItem[yKey] = cleanNumericValue(newItem[yKey]);
    } else {
      const aliases = ALIASES[yKey] || [yKey];
      const foundAlias = aliases.find((alias) => alias in newItem);
      
      if (foundAlias) {
        newItem[yKey] = cleanNumericValue(newItem[foundAlias]);
      } else {
        const lowerKey = yKey.toLowerCase();
        const fallback = dataKeys.find((dk) => {
          const lowerDk = dk.toLowerCase();
          return lowerDk.includes(lowerKey) || lowerKey.includes(lowerDk);
        });
        if (fallback) {
          newItem[yKey] = cleanNumericValue(newItem[fallback]);
        } else {
          newItem[yKey] = 0;
        }
      }
    }
    return newItem;
  });
};

export const PieChart = ({
  data,
  xKey, // label field name e.g. "name"
  yKey, // value field name e.g. "value"
  height = 300,
  title,
}) => {
  const activeYKey = Array.isArray(yKey) ? yKey[0] : yKey;
  const normalizedData = normalizeChartData(data, xKey, activeYKey);

  return (
    <div className="w-full flex flex-col gap-2 bg-white p-4 rounded-xl border border-slate-50 shadow-sm">
      {title && <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">{title}</h4>}
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height={height} minWidth={0}>
          <RechartsPieChart>
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.96)',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              }}
              formatter={(value, name) => [formatNumber(value), name ? name.replace(/_/g, ' ') : '']}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '11px', color: '#64748b' }}
            />
            <Pie
              data={normalizedData}
              cx="50%"
              cy="45%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={4}
              dataKey={activeYKey}
              nameKey={xKey}
            >
              {normalizedData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
              ))}
            </Pie>
          </RechartsPieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

PieChart.propTypes = {
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  xKey: PropTypes.string.isRequired,
  yKey: PropTypes.oneOfType([PropTypes.string, PropTypes.arrayOf(PropTypes.string)]).isRequired,
  height: PropTypes.number,
  title: PropTypes.string,
};

export default PieChart;
