export const DATE_RANGES = {
  LAST_7_DAYS: 'last_7_days',
  LAST_30_DAYS: 'last_30_days',
  LAST_90_DAYS: 'last_90_days',
  THIS_MONTH: 'this_month',
  LAST_MONTH: 'last_month',
  YTD: 'ytd',
};

export const getDateRangeLabel = (range) => {
  switch (range) {
    case DATE_RANGES.LAST_7_DAYS:
      return 'Last 7 Days';
    case DATE_RANGES.LAST_30_DAYS:
      return 'Last 30 Days';
    case DATE_RANGES.LAST_90_DAYS:
      return 'Last 90 Days';
    case DATE_RANGES.THIS_MONTH:
      return 'This Month';
    case DATE_RANGES.LAST_MONTH:
      return 'Last Month';
    case DATE_RANGES.YTD:
      return 'Year to Date';
    default:
      return 'Custom Range';
  }
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
};

export const formatTime = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
};
