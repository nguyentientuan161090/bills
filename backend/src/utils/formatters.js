/**
 * Formatting utilities for displaying data
 */

export const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return 'N/A';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  }).format(amount);
};

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN');
};

export const formatNumber = (num, decimals = 2) => {
  if (!num && num !== 0) return 'N/A';
  return parseFloat(num).toLocaleString('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
};

export const formatBillingPeriod = (period) => {
  // Convert "2026-12" to "Tháng 12/2026"
  const [year, month] = period.split('-');
  return `Tháng ${parseInt(month)}/${year}`;
};

export default {
  formatCurrency,
  formatDate,
  formatNumber,
  formatBillingPeriod
};
