/**
 * Server-safe analytics identifiers and storage keys.
 * Keep this module free of `"use client"` so Server Components (e.g. GoogleAnalyticsTag)
 * can inline literal strings instead of receiving RSC client reference proxies.
 */

export const GA_MEASUREMENT_ID = "G-NQQHZHFNKZ";
export const GTM_ID = "GTM-TGWKM9RM";
export const PENDING_ONBOARDING_ANALYTICS_KEY = "audiment_pending_onboarding_complete";

/** EEA + UK + Switzerland ISO country codes requiring explicit opt-in under GDPR/ePrivacy. */
export const OPT_IN_CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IS", "IE", "IT", "LV", "LI", "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO",
  "SK", "SI", "ES", "SE", "GB", "CH",
] as const;

const EUROPEAN_ATLANTIC_TIMEZONES = new Set([
  "Atlantic/Azores",
  "Atlantic/Canary",
  "Atlantic/Faroe",
  "Atlantic/Madeira",
  "Atlantic/Reykjavik",
]);

/** Fast client-side check for whether the visitor's timezone falls in an EEA/UK/CH opt-in region. */
export function isOptInConsentTimezone(): boolean {
  if (typeof Intl === "undefined") return false;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return Boolean(tz && (tz.startsWith("Europe/") || EUROPEAN_ATLANTIC_TIMEZONES.has(tz)));
  } catch {
    return false;
  }
}
