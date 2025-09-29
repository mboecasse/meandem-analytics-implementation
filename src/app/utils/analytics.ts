/**
 * Check if user has given consent for analytics tracking
 * @returns {boolean} true if user has accepted analytics cookies, false otherwise
 */
export function hasAnalyticsConsent(): boolean {
  if (typeof window === 'undefined') return false;

  const consent = document.cookie.match(/(^|;)\s*analytics_consent=([^;]+)/);
  return consent?.[2] === 'true';
}

/**
 * Hash PII data for analytics
 * @param {string} data - The data to hash
 * @returns {string} Base64 encoded string
 */
export function hashPII(data: string): string {
  return btoa(data);
}