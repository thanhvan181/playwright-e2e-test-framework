import type { BrowserContext } from '@playwright/test';

/**
 * Ad / analytics hosts injected by the demo site. They slow pages down, shift
 * layouts and open full-screen "vignette" ads that intercept clicks.
 */
const BLOCKED_HOSTS = [
  'googlesyndication.com',
  'doubleclick.net',
  'googleadservices.com',
  'google-analytics.com',
  'googletagmanager.com',
  'googletagservices.com',
  'adservice.google.com',
  'fundingchoicesmessages.google.com',
  'amazon-adsystem.com',
  'adnxs.com',
  'criteo.com',
];

export async function blockAds(context: BrowserContext): Promise<void> {
  await context.route(
    (url) => BLOCKED_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`)),
    (route) => route.abort('blockedbyclient'),
  );
}
