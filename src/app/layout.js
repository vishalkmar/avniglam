import "./globals.css";

import { AnalyticsLoader } from "@/components/site/AnalyticsLoader";
import { ToastProvider } from "@/components/ui/Feedback";
import { analyticsIds, GA_CONSENT_DEFAULTS } from "@/lib/analytics";
import { getGroupColorsCss } from "@/lib/catalogue/groups-server";
import { siteUrl } from "@/lib/env";
import { fontVariables } from "@/lib/fonts";
import { getActiveTheme, getMedia, getSetting } from "@/lib/site-data";
import { isHexColor } from "@/lib/theme/contrast";
import { themeMode, themeToCss } from "@/lib/theme/css";

/** Google Search Console ownership tag for avniglam.in; a code typed in Settings > SEO replaces it. */
const GOOGLE_SITE_VERIFICATION = "2F5EDju-GoJ4NV1q0uE-iMgwzqQZTK2SqTN8ST-nM14";

/**
 * Site-wide metadata from Admin > Settings > SEO (Phase 8 todo 16-17): title template, default
 * description, favicon, default share image, search-console verification tags.
 */
export async function generateMetadata() {
  const seo = await getSetting("seo");
  const [favicon, og] = await Promise.all([getMedia(seo.faviconId), getMedia(seo.ogImageId)]);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: seo.defaultTitle, template: seo.titleTemplate },
    description: seo.defaultDescription,
    applicationName: seo.siteName,
    icons: favicon ? { icon: [{ url: favicon.url }], apple: [{ url: favicon.url }] } : undefined,
    openGraph: {
      siteName: seo.siteName,
      type: "website",
      locale: "en_IN",
      images: og
        ? [{ url: og.url, width: og.width ?? undefined, height: og.height ?? undefined, alt: og.alt }]
        : undefined,
    },
    twitter: { card: og ? "summary_large_image" : "summary" },
    verification: {
      google: seo.googleVerification || GOOGLE_SITE_VERIFICATION,
      other: seo.bingVerification ? { "msvalidate.01": seo.bingVerification } : undefined,
    },
  };
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

/**
 * Root layout. The active Theme (Admin > Theme) is printed as CSS variables, so activating another
 * theme changes the whole site on the next request — no redeploy (Phase 8 todo 14, 20).
 */
export default async function RootLayout({ children }) {
  const [theme, analytics, groupCss] = await Promise.all([getActiveTheme(), getSetting("analytics"), getGroupColorsCss()]);
  const ids = analyticsIds(analytics);
  return (
    <html lang="en-IN" className={fontVariables} data-theme={themeMode(theme)} suppressHydrationWarning>
      <head>
        {/* Safe: themeToCss only emits validated hex colours, whitelisted font variables and clamped numbers. */}
        <style id="gi-theme" dangerouslySetInnerHTML={{ __html: themeToCss(theme.tokens) }} />
        {/* Safe: only validated #rrggbb values for the six fixed group slugs. */}
        {groupCss ? <style id="gi-groups" dangerouslySetInnerHTML={{ __html: groupCss }} /> : null}
        {/* Google Tag Manager, as Google asks (in the head of every page). Consent Mode starts "denied" (GA_CONSENT_DEFAULTS);
            the cookie banner grants analytics only when the visitor allows it. Admin pages block both by their CSP. */}
        {ids.gtmId ? (
          <>
            {/* Inline so it runs before Tag Manager (React moves the async tag to the top of the head). */}
            <script dangerouslySetInnerHTML={{ __html: GA_CONSENT_DEFAULTS }} />
            <script async src={`https://www.googletagmanager.com/gtm.js?id=${ids.gtmId}`} />
          </>
        ) : null}
        <meta
          name="theme-color"
          content={
            isHexColor(theme.tokens?.colors?.light?.primary) ? theme.tokens.colors.light.primary : "#0F3B3A"
          }
        />
      </head>
      <body>
        <ToastProvider>{children}</ToastProvider>
        <AnalyticsLoader {...ids} />
      </body>
    </html>
  );
}
