import { CHART_COLORS } from '../constants/chartColors';

export const getChartColor = (index) => {
  return CHART_COLORS[index % CHART_COLORS.length];
};

export const transformDataForRecharts = (data, xKey, yKey) => {
  if (!data || !Array.isArray(data)) return [];
  return data.map((item) => ({
    ...item,
    [xKey]: item[xKey],
    [yKey]: Number(item[yKey]),
  }));
};
