import React from 'react';
import useAnalytics from '../../hooks/useAnalytics';
import PageHeader from '../../components/shared/PageHeader';
import KPIGrid from '../../components/dashboard/KPIGrid';
import BarChart from '../../components/charts/BarChart';
import LineChart from '../../components/charts/LineChart';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../../components/ui/Table';
import { formatCurrency, formatNumber, formatPercentage } from '../../utils/formatters';

export const CampaignAnalyticsPage = () => {
  const { fetchCampaignAnalytics } = useAnalytics();
  const { data, isLoading } = fetchCampaignAnalytics();

  if (isLoading) {
    return <LoadingSpinner fullPage />;
  }

  const kpis = data?.kpis || [];
  const campaigns = data?.campaigns || [];
  const conversionTrends = data?.conversionTrends || [];

  return (
    <div className="flex flex-col gap-6 w-full" id="campaign-analytics-panel">
      {/* Top Header */}
      <PageHeader
        title="Campaign Analytics"
        subtitle="Detailed reporting on marketing campaign acquisitions and ROI"
      />

      {/* KPI Stats Grid */}
      <KPIGrid kpis={kpis} />

      {/* Charts Split layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
        <BarChart
          data={campaigns}
          xKey="name"
          yKey="revenue"
          title="Revenue by Campaign"
        />
        <LineChart
          data={conversionTrends}
          xKey="date"
          yKey="conversions"
          title="Conversion Trends"
        />
      </div>

      {/* Campaigns performance Breakdown Table */}
      <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4 select-none">
          Campaign Performance Breakdown
        </h3>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Campaign Name</TableHead>
              <TableHead>Ad Spend</TableHead>
              <TableHead>Conversions</TableHead>
              <TableHead>Revenue Generated</TableHead>
              <TableHead>CTR</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {campaigns.map((camp) => (
              <TableRow key={camp.id}>
                <TableCell className="font-bold text-slate-800">{camp.name}</TableCell>
                <TableCell>{formatCurrency(camp.spend)}</TableCell>
                <TableCell>{formatNumber(camp.conversions)}</TableCell>
                <TableCell className="text-indigo-600 font-extrabold">{formatCurrency(camp.revenue)}</TableCell>
                <TableCell>{formatPercentage(camp.ctr)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default CampaignAnalyticsPage;
