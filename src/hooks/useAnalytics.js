import { useQuery } from '@tanstack/react-query';
import analyticsApi from '../api/analytics.api';

export const useAnalytics = () => {
  const useCampaignAnalyticsQuery = () =>
    useQuery({
      queryKey: ['analytics', 'campaigns'],
      queryFn: analyticsApi.getCampaignAnalytics,
    });

  const useChannelAnalyticsQuery = () =>
    useQuery({
      queryKey: ['analytics', 'channels'],
      queryFn: analyticsApi.getChannelAnalytics,
    });

  const useCustomerAnalyticsQuery = () =>
    useQuery({
      queryKey: ['analytics', 'customers'],
      queryFn: analyticsApi.getCustomerAnalytics,
    });

  return {
    fetchCampaignAnalytics: useCampaignAnalyticsQuery,
    fetchChannelAnalytics: useChannelAnalyticsQuery,
    fetchCustomerAnalytics: useCustomerAnalyticsQuery,
  };
};

export default useAnalytics;
