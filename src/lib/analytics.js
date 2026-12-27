/** Google Tag Manager container for avniglam.in; an ID typed in Settings > Analytics replaces it. */
export const GTM_CONTAINER = "GTM-K66FRCQK";

/** The analytics IDs in use: the saved settings, with the site's Tag Manager container as the default. */
export function analyticsIds(analytics) {
  return { gtmId: analytics?.gtmId || GTM_CONTAINER, ga4Id: analytics?.ga4Id || "", clarityId: analytics?.clarityId || "" };
}

/**
 * Google Consent Mode v2 defaults, run inline in the head before Tag Manager: nothing is stored until the visitor
 * allows analytics on the cookie banner (AnalyticsLoader then grants analytics_storage). Fixed text, no input.
 */
export const GA_CONSENT_DEFAULTS =
  'window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;' +
  'gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied",wait_for_update:500});' +
  'gtag("js",new Date());dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});';
