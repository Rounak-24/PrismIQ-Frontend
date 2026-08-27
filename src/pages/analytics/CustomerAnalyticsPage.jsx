import React from 'react';
import useAnalytics from '../../hooks/useAnalytics';
import PageHeader from '../../components/shared/PageHeader';
import KPIGrid from '../../components/dashboard/KPIGrid';
import BarChart from '../../components/charts/BarChart';
import PieChart from '../../components/charts/PieChart';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

export const CustomerAnalyticsPage = () => {
  const { fetchCustomerAnalytics } = useAnalytics();
  const { data, isLoading } = fetchCustomerAnalytics();

  if (isLoading) {
    return <LoadingSpinner fullPage />;
  }

  const kpis = data?.kpis || [];
  const ageGroups = data?.ageGroups || [];
  const segments = data?.segments || [];
  const locations = data?.locations || [];

  return (
    <div className="flex flex-col gap-6 w-full" id="customer-analytics-panel">
      {/* Top Header */}
      <PageHeader
        title="Customer Analytics"
        subtitle="Understand demographic segments, customer lifetime value, and geolocations"
      />

      {/* Primary Customer KPIs */}
      <KPIGrid kpis={kpis} />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
        <PieChart
          data={segments}
          xKey="name"
          yKey="value"
          title="Customer Segment Distribution"
        />
        <BarChart
          data={ageGroups}
          xKey="group"
          yKey="revenue"
          title="Revenue by Age Group"
        />
      </div>

      {/* Regional Locations distribution chart */}
      <div className="w-full">
        <BarChart
          data={locations}
          xKey="city"
          yKey="revenue"
          title="Revenue Share by City / Location"
        />
      </div>
    </div>
  );
};

export default CustomerAnalyticsPage;
