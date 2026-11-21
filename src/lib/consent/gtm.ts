/** Standardowy snippet GTM bez <noscript>: wpis startowy w dataLayer i asynchroniczny gtm.js. */
export function loadGtm(containerId: string): void {
  const dataLayer = window.dataLayer ?? [];
  window.dataLayer = dataLayer;
  dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(containerId)}`;
  document.head.append(script);
}
