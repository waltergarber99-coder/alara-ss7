const Joi = require('joi');

/**
 * Validates MSISDN format
 * MSISDN format: Country Code (1-3 digits) + National Number (up to 15 digits total)
 * Example: +1234567890, 1234567890, +442071234567
 */
const msisdnSchema = Joi.string()
  .pattern(/^\+?[1-9]\d{6,14}$/)
  .required()
  .messages({
    'string.pattern.base': 'MSISDN must be a valid international phone number (6-15 digits, optional + prefix)',
    'any.required': 'MSISDN is required',
  });

/**
 * Validates and normalizes MSISDN
 * @param {string} msisdn - The MSISDN to validate
 * @returns {object} - Validation result with normalized MSISDN
 */
function validateMSISDN(msisdn) {
  const { error, value } = msisdnSchema.validate(msisdn);

  if (error) {
    return {
      valid: false,
      error: error.details[0].message,
    };
  }

  // Normalize by removing + prefix if present
  const normalized = value.startsWith('+') ? value.substring(1) : value;

  return {
    valid: true,
    normalized,
    original: value,
  };
}

/**
 * Extract country code from MSISDN
 * @param {string} msisdn - Normalized MSISDN
 * @returns {object} - Country code info
 */
function extractCountryCode(msisdn) {
  // Common country code patterns (1-3 digits)
  const countryCodePatterns = [
    { length: 3, countries: ['234', '254', '255', '256', '260', '263'] }, // African countries
    { length: 2, countries: ['91', '92', '93', '94', '95', '98'] }, // Asian countries
    { length: 2, countries: ['44', '49', '33', '39', '34', '41'] }, // European countries
    { length: 1, countries: ['1'] }, // North America
  ];

  for (const pattern of countryCodePatterns) {
    const code = msisdn.substring(0, pattern.length);
    if (pattern.countries.includes(code)) {
      return {
        code,
        nationalNumber: msisdn.substring(pattern.length),
      };
    }
  }

  // Default: assume first 2-3 digits
  const code = msisdn.substring(0, 3);
  return {
    code,
    nationalNumber: msisdn.substring(3),
  };
}

module.exports = {
  validateMSISDN,
  extractCountryCode,
};
