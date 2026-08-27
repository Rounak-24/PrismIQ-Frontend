import React from 'react';
import useAnalytics from '../../hooks/useAnalytics';
import PageHeader from '../../components/shared/PageHeader';
import KPIGrid from '../../components/dashboard/KPIGrid';
import BarChart from '../../components/charts/BarChart';
import PieChart from '../../components/charts/PieChart';
import AreaChart from '../../components/charts/AreaChart';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

export const ChannelAnalyticsPage = () => {
  const { fetchChannelAnalytics } = useAnalytics();
  const { data, isLoading } = fetchChannelAnalytics();

  if (isLoading) {
    return <LoadingSpinner fullPage />;
  }

  const kpis = data?.kpis || [];
  const spendDistribution = data?.spendDistribution || [];
  const roiByChannel = data?.roiByChannel || [];
  const revenueTrends = data?.revenueTrends || [];

  return (
    <div className="flex flex-col gap-6 w-full" id="channel-analytics-panel">
      {/* Top Header */}
      <PageHeader
        title="Channel Analytics"
        subtitle="Examine marketing conversion yields per medium platform"
      />

      {/* Channel Share KPIs */}
      <div className="flex flex-col gap-2 bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 select-none">
          Active Platform Channels Yield
        </h3>
        <KPIGrid kpis={kpis} />
      </div>

      {/* Share Split charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
        <PieChart
          data={spendDistribution}
          xKey="name"
          yKey="value"
          title="Spend Distribution Share"
        />
        <BarChart
          data={roiByChannel}
          xKey="channel"
          yKey="roi"
          title="ROI by Channel (%)"
        />
      </div>

      {/* Chronological Stack trends */}
      <div className="w-full">
        <AreaChart
          data={revenueTrends}
          xKey="date"
          yKey="Google Ads" // Plotting major channel growth
          title="Weekly Revenue Growth Trend (Google Ads)"
        />
      </div>
    </div>
  );
};

export default ChannelAnalyticsPage;
