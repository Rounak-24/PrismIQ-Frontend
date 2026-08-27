import React from 'react';
import PropTypes from 'prop-types';
import KPICard from './KPICard';

export const KPIGrid = ({ kpis = [] }) => {
  if (!kpis || kpis.length === 0) return null;

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4 w-full mb-6">
      {kpis.map((kpi, idx) => (
        <KPICard
          key={kpi.label || idx}
          label={kpi.label}
          value={kpi.value}
          unit={kpi.unit}
          change={kpi.change}
          displayValue={kpi.displayValue}
        />
      ))}
    </div>
  );
};

KPIGrid.propTypes = {
  kpis: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
      unit: PropTypes.string,
      change: PropTypes.number,
      displayValue: PropTypes.string,
    })
  ),
};

export default KPIGrid;
