/* Google Consent Mode v2 defaults, before Google Tag Manager loads: nothing is stored until the visitor
   allows analytics on the cookie banner (then src/components/site/AnalyticsLoader.jsx updates consent). */
window.dataLayer = window.dataLayer || [];
function gtag() {
  window.dataLayer.push(arguments);
}
window.gtag = gtag;
gtag("consent", "default", {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "denied",
  wait_for_update: 500,
});
gtag("js", new Date());
window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
