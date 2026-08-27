import React from 'react';
import PropTypes from 'prop-types';
import * as LucideIcons from 'lucide-react';
import { KPI_CONFIGS } from '../../constants/kpiConfig';
import { formatCurrency, formatPercentage, formatNumber } from '../../utils/formatters';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const KPICard = ({ label, value, unit, change, displayValue }) => {
  // Find config metadata
  const config = KPI_CONFIGS[label] || {
    label,
    unit: unit || 'number',
    color: 'indigo',
    icon: 'Activity',
  };

  const IconComponent = LucideIcons[config.icon] || LucideIcons.Activity;

  // Format value
  let formattedValue = value;
  if (displayValue) {
    formattedValue = displayValue;
  } else if (config.unit === 'currency') {
    formattedValue = formatCurrency(value);
  } else if (config.unit === 'percentage') {
    formattedValue = formatPercentage(value);
  } else if (config.unit === 'number') {
    formattedValue = formatNumber(value);
  } else if (config.unit === 'multiplier') {
    formattedValue = `${formatNumber(value)}x`;
  } else if (config.unit === 'ratio') {
    formattedValue = typeof value === 'number' ? `${value.toFixed(2)}x` : `${value}x`;
  }

  // Color mappings for icons
  const iconColors = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100/50',
    amber: 'bg-amber-50 text-amber-600 border-amber-100/50',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100/50',
    teal: 'bg-teal-50 text-teal-600 border-teal-100/50',
    blue: 'bg-blue-50 text-blue-600 border-blue-100/50',
    purple: 'bg-purple-50 text-purple-600 border-purple-100/50',
    rose: 'bg-rose-50 text-rose-600 border-rose-100/50',
    green: 'bg-green-50 text-green-600 border-green-100/50',
    cyan: 'bg-cyan-50 text-cyan-600 border-cyan-100/50',
    violet: 'bg-violet-50 text-violet-600 border-violet-100/50',
    pink: 'bg-pink-50 text-pink-600 border-pink-100/50',
  };

  const selectedColor = iconColors[config.color] || iconColors.indigo;

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex items-start justify-between gap-4">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase select-none">
          {config.label}
        </span>
        <span className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
          {formattedValue}
        </span>
        {change !== undefined && change !== null && (
          <div className="flex items-center gap-1.5 mt-1.5">
            <span
              className={`inline-flex items-center gap-0.5 text-[11px] font-bold px-1.5 py-0.5 rounded-full border ${
                change >= 0
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                  : 'bg-rose-50 text-rose-700 border-rose-100'
              }`}
            >
              {change >= 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5 shrink-0" />
              )}
              {Math.abs(change)}%
            </span>
            <span className="text-[10px] text-slate-400 font-semibold uppercase">vs last month</span>
          </div>
        )}
      </div>

      <div className={`p-2.5 rounded-lg border shrink-0 ${selectedColor}`}>
        <IconComponent className="h-5 w-5" />
      </div>
    </div>
  );
};

KPICard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  unit: PropTypes.string,
  change: PropTypes.number,
  displayValue: PropTypes.string,
};

export default KPICard;
