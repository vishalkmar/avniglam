/** Google Tag Manager container for avniglam.in; an ID typed in Settings > Analytics replaces it. */
export const GTM_CONTAINER = "GTM-K66FRCQK";

/** The analytics IDs in use: the saved settings, with the site's Tag Manager container as the default. */
export function analyticsIds(analytics) {
  return { gtmId: analytics?.gtmId || GTM_CONTAINER, ga4Id: analytics?.ga4Id || "", clarityId: analytics?.clarityId || "" };
}
