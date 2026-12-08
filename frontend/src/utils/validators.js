/**
 * Form Validators - Client-side validation
 */

export const validators = {
  /**
   * Validate positive number
   */
  isPositiveNumber(value) {
    const num = parseFloat(value);
    return !isNaN(num) && num > 0;
  },

  /**
   * Validate non-negative number
   */
  isNonNegativeNumber(value) {
    const num = parseFloat(value);
    return !isNaN(num) && num >= 0;
  },

  /**
   * Validate string length
   */
  isValidString(value, minLength = 1, maxLength = 255) {
    if (typeof value !== 'string') return false;
    return value.trim().length >= minLength && value.length <= maxLength;
  },

  /**
   * Validate date (not in future)
   */
  isValidDate(value) {
    const date = new Date(value);
    return !isNaN(date.getTime()) && date <= new Date();
  },

  /**
   * Validate billing period (YYYY-MM format, not future)
   */
  isValidBillingPeriod(value) {
    if (!/^\d{4}-\d{2}$/.test(value)) return false;
    const [year, month] = value.split('-');
    const monthNum = parseInt(month);
    if (monthNum < 1 || monthNum > 12) return false;

    const [currentYear, currentMonth] = new Date().toISOString().split('-');
    return !(parseInt(year) > parseInt(currentYear) ||
             (parseInt(year) === parseInt(currentYear) && monthNum > parseInt(currentMonth)));
  },

  /**
   * Validate occupant count (1-10)
   */
  isValidOccupantCount(value) {
    const num = parseInt(value);
    return !isNaN(num) && num >= 1 && num <= 10;
  },

  /**
   * Validate room name (1-50 chars)
   */
  isValidRoomName(value) {
    return this.isValidString(value, 1, 50);
  },
};

/**
 * Form Formatters
 */
export const formatters = {
  /**
   * Format amount as VND
   */
  formatVND(amount) {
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
    return date.toLocaleDateString('vi-VN');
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
    const [year, month] = period.split('-');
    return `Tháng ${parseInt(month)}/${year}`;
  },
};

export default { validators, formatters };
