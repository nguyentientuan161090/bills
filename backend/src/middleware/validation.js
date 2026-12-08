/**
 * Validation middleware for common inputs
 */

export const validatePositiveNumber = (value, fieldName) => {
  if (value === undefined || value === null) {
    throw new Error(`${fieldName} is required`);
  }
  const num = parseFloat(value);
  if (isNaN(num) || num <= 0) {
    throw new Error(`${fieldName} must be a positive number`);
  }
  return num;
};

export const validateNonNegativeNumber = (value, fieldName) => {
  if (value === undefined || value === null) {
    throw new Error(`${fieldName} is required`);
  }
  const num = parseFloat(value);
  if (isNaN(num) || num < 0) {
    throw new Error(`${fieldName} must be a non-negative number`);
  }
  return num;
};

export const validateString = (value, fieldName, minLength = 1, maxLength = 255) => {
  if (typeof value !== 'string' || value.trim().length < minLength) {
    throw new Error(`${fieldName} must be at least ${minLength} characters`);
  }
  if (value.length > maxLength) {
    throw new Error(`${fieldName} must not exceed ${maxLength} characters`);
  }
  return value.trim();
};

export const validateDate = (value, fieldName) => {
  const date = new Date(value);
  if (isNaN(date.getTime())) {
    throw new Error(`${fieldName} must be a valid date`);
  }
  if (date > new Date()) {
    throw new Error(`${fieldName} cannot be in the future`);
  }
  return date.toISOString().split('T')[0]; // YYYY-MM-DD
};

export const validateBillingPeriod = (value) => {
  if (!/^\d{4}-\d{2}$/.test(value)) {
    throw new Error('Billing period must be in YYYY-MM format');
  }
  const [year, month] = value.split('-');
  const monthNum = parseInt(month);
  if (monthNum < 1 || monthNum > 12) {
    throw new Error('Invalid month in billing period');
  }

  // Check not in future
  const [currentYear, currentMonth] = new Date().toISOString().split('-');
  const currentMonthNum = parseInt(currentMonth);
  if (parseInt(year) > parseInt(currentYear) ||
      (parseInt(year) === parseInt(currentYear) && monthNum > currentMonthNum)) {
    throw new Error('Billing period cannot be in the future');
  }

  return value;
};

export default {
  validatePositiveNumber,
  validateNonNegativeNumber,
  validateString,
  validateDate,
  validateBillingPeriod
};
