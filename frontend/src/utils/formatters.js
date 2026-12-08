/**
 * Frontend Formatting Utilities
 * Format data for display
 */

export const formatters = {
  /**
   * Format amount as VND currency
   */
  formatCurrency(amount) {
    if (amount === null || amount === undefined) return '0 ₫';
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(amount);
  },

  /**
   * Format date as DD/MM/YYYY
   */
  formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  },

  /**
   * Format date for input (YYYY-MM-DD)
   */
  formatDateForInput(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  },

  /**
   * Format number with decimals
   */
  formatNumber(num, decimals = 2) {
    if (num === null || num === undefined) return '0';
    return parseFloat(num).toLocaleString('vi-VN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  },

  /**
   * Format billing period "2026-12" → "Tháng 12/2026"
   */
  formatBillingPeriod(period) {
    if (!period) return '';
    const [year, month] = period.split('-');
    return `Tháng ${parseInt(month)}/${year}`;
  },

  /**
   * Format percentage
   */
  formatPercentage(value, decimals = 1) {
    if (value === null || value === undefined) return '0%';
    return (parseFloat(value) * 100).toLocaleString('vi-VN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }) + '%';
  },

  /**
   * Format kWh reading
   */
  formatKwh(value) {
    return this.formatNumber(value, 2) + ' kWh';
  },
};

export default formatters;
