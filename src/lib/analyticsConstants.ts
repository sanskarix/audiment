/**
 * Server-safe analytics identifiers and storage keys.
 * Keep this module free of `"use client"` so Server Components (e.g. GoogleAnalyticsTag)
 * can inline literal strings instead of receiving RSC client reference proxies.
 */

export const GA_MEASUREMENT_ID = "G-NQQHZHFNKZ";
export const GTM_ID = "GTM-TGWKM9RM";
export const PENDING_ONBOARDING_ANALYTICS_KEY = "audiment_pending_onboarding_complete";
