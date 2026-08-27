import React from 'react';
import PropTypes from 'prop-types';
import {
  ResponsiveContainer,
  AreaChart as RechartsAreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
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

const normalizeChartData = (data, xKey, yKeys) => {
  console.log('[normalizeChartData] Input:', { data, xKey, yKeys });
  if (!data || data.length === 0) return [];
  
  const yKeyList = Array.isArray(yKeys) ? yKeys : [yKeys];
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

  const result = data.map((item) => {
    const newItem = { ...item };
    
    // Bind resolved X-axis category
    if (activeXKey !== xKey) {
      newItem[xKey] = item[activeXKey];
    }

    yKeyList.forEach((key) => {
      if (key in newItem) {
        newItem[key] = cleanNumericValue(newItem[key]);
        return;
      }
      
      const aliases = ALIASES[key] || [key];
      const foundAlias = aliases.find((alias) => alias in newItem);
      
      if (foundAlias) {
        newItem[key] = cleanNumericValue(newItem[foundAlias]);
      } else {
        const lowerKey = key.toLowerCase();
        const fallback = dataKeys.find((dk) => {
          const lowerDk = dk.toLowerCase();
          return lowerDk.includes(lowerKey) || lowerKey.includes(lowerDk);
        });
        if (fallback) {
          newItem[key] = cleanNumericValue(newItem[fallback]);
        } else {
          newItem[key] = 0;
        }
      }
    });

    return newItem;
  });

  console.log('[normalizeChartData] Output:', result);
  return result;
};

export const AreaChart = ({
  data,
  xKey,
  yKey,
  height = 300,
  title,
}) => {
  const isMulti = Array.isArray(yKey);
  const normalizedData = normalizeChartData(data, xKey, yKey);

  return (
    <div className="w-full flex flex-col gap-2 bg-white p-4 rounded-xl border border-slate-50 shadow-sm">
      {title && <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">{title}</h4>}
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height={height} minWidth={0}>
          <RechartsAreaChart data={normalizedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey={xKey}
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              dy={10}
            />
            <YAxis
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={formatNumber}
            />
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
            {isMulti && <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: 11, fontWeight: 'bold' }} />}
            {isMulti ? (
              yKey.map((key, index) => (
                <React.Fragment key={key}>
                  <defs>
                    <linearGradient id={`colorArea-${key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={CHART_COLORS[index % CHART_COLORS.length]} stopOpacity={0.2} />
                      <stop offset="95%" stopColor={CHART_COLORS[index % CHART_COLORS.length]} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey={key}
                    stroke={CHART_COLORS[index % CHART_COLORS.length]}
                    strokeWidth={3}
                    fillOpacity={1}
                    fill={`url(#colorArea-${key})`}
                    name={key.replace(/_/g, ' ')}
                  />
                </React.Fragment>
              ))
            ) : (
              <>
                <defs>
                  <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS[0]} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={CHART_COLORS[0]} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey={yKey}
                  name={yKey.replace(/_/g, ' ')}
                  stroke={CHART_COLORS[0]}
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorArea)"
                />
              </>
            )}
          </RechartsAreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

AreaChart.propTypes = {
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  xKey: PropTypes.string.isRequired,
  yKey: PropTypes.oneOfType([PropTypes.string, PropTypes.arrayOf(PropTypes.string)]).isRequired,
  height: PropTypes.number,
  title: PropTypes.string,
};

export default AreaChart;
