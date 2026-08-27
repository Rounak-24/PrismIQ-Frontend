export const analyticsApi = {
  getCampaignAnalytics: async () => {
    return {
      kpis: [
        { label: 'Revenue', value: 245000, unit: 'currency', change: 15.2 },
        { label: 'Total Spend', value: 82000, unit: 'currency', change: 2.1 },
        { label: 'ROI', value: 298, unit: 'percentage', change: 12.8 },
        { label: 'CTR', value: 4.8, unit: 'percentage', change: 0.6 },
        { label: 'CPC', value: 1.45, unit: 'currency', change: -3.5 },
        { label: 'CPA', value: 12.5, unit: 'currency', change: -5.1 },
      ],
      campaigns: [
        { id: '1', name: 'Google Ads Search', spend: 32000, conversions: 2400, revenue: 105000, ctr: 4.2 },
        { id: '2', name: 'Facebook Brand Video', spend: 25000, conversions: 1800, revenue: 78000, ctr: 5.6 },
        { id: '3', name: 'LinkedIn Professional Target', spend: 18000, conversions: 900, revenue: 42000, ctr: 3.1 },
        { id: '4', name: 'Instagram Influencer Spark', spend: 7000, conversions: 650, revenue: 20000, ctr: 6.2 },
      ],
      conversionTrends: [
        { date: 'June 01', conversions: 450 },
        { date: 'June 04', conversions: 520 },
        { date: 'June 07', conversions: 480 },
        { date: 'June 10', conversions: 610 },
        { date: 'June 13', conversions: 590 },
        { date: 'June 16', conversions: 720 },
      ],
    };
  },

  getChannelAnalytics: async () => {
    return {
      kpis: [
        { label: 'Google Ads', value: 105000, unit: 'currency', change: 14.5 },
        { label: 'Facebook Ads', value: 78000, unit: 'currency', change: 9.8 },
        { label: 'LinkedIn', value: 42000, unit: 'currency', change: -1.2 },
        { label: 'Instagram', value: 20000, unit: 'currency', change: 25.0 },
      ],
      spendDistribution: [
        { name: 'Google Ads', value: 32000 },
        { name: 'Facebook Ads', value: 25000 },
        { name: 'LinkedIn', value: 18000 },
        { name: 'Instagram', value: 7000 },
      ],
      roiByChannel: [
        { channel: 'Google Ads', roi: 328 },
        { channel: 'Facebook Ads', roi: 312 },
        { channel: 'LinkedIn', roi: 233 },
        { channel: 'Instagram', roi: 285 },
      ],
      revenueTrends: [
        { date: 'Wk 1', 'Google Ads': 22000, 'Facebook Ads': 18000, LinkedIn: 9000, Instagram: 3000 },
        { date: 'Wk 2', 'Google Ads': 25000, 'Facebook Ads': 19000, LinkedIn: 11000, Instagram: 4500 },
        { date: 'Wk 3', 'Google Ads': 28000, 'Facebook Ads': 20000, LinkedIn: 10000, Instagram: 5500 },
        { date: 'Wk 4', 'Google Ads': 30000, 'Facebook Ads': 21000, LinkedIn: 12000, Instagram: 7000 },
      ],
    };
  },

  getCustomerAnalytics: async () => {
    return {
      kpis: [
        { label: 'Total Customers', value: 12450, unit: 'number', change: 18.2 },
        { label: 'Avg Revenue per Customer', value: 196, unit: 'currency', change: 4.8 },
        { label: 'Top Segment', value: 0, unit: 'string', change: null, displayValue: 'Millennials' },
      ],
      ageGroups: [
        { group: '18-25', revenue: 32000 },
        { group: '26-35', revenue: 112000 },
        { group: '36-45', revenue: 76000 },
        { group: '46-60', revenue: 45000 },
        { group: '60+', revenue: 18000 },
      ],
      segments: [
        { name: 'VIP Spenders', value: 2450 },
        { name: 'Frequent Buyers', value: 5400 },
        { name: 'Occasional', value: 3100 },
        { name: 'One-time', value: 1500 },
      ],
      locations: [
        { city: 'New York', revenue: 84000 },
        { city: 'San Francisco', revenue: 62000 },
        { city: 'Chicago', revenue: 41000 },
        { city: 'Los Angeles', revenue: 38000 },
        { city: 'Miami', revenue: 20000 },
      ],
    };
  },
};
export default analyticsApi;
