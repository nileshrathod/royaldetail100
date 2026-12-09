/**
 * Deployment & Environment Configuration
 * --------------------------------------
 * Separates the client-review demo domain (royaldetail100.krusone.com)
 * from the intended canonical production domain (www.royaldetail100.co.za).
 */

export type SiteEnvironment = 'demo' | 'staging' | 'production';

export const PRODUCTION_CANONICAL_ORIGIN = 'https://www.royaldetail100.co.za';
export const PRODUCTION_CANONICAL_HOST = 'www.royaldetail100.co.za';
export const DEMO_CANONICAL_ORIGIN = 'https://royaldetail100.krusone.com';
export const DEMO_SUBDOMAIN_HOST = 'royaldetail100.krusone.com';
export const LEGACY_DEMO_SUBDOMAIN_HOST = 'royaldetail100-demo.krusone.com';

const viteEnv =
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env ?? {};

const rawEnv = (viteEnv.VITE_SITE_ENV || 'demo').toLowerCase();

export const SITE_ENV: SiteEnvironment =
  rawEnv === 'production' || rawEnv === 'staging' ? rawEnv : 'demo';

export const CANONICAL_ORIGIN: string = (
  viteEnv.VITE_CANONICAL_ORIGIN || PRODUCTION_CANONICAL_ORIGIN
).replace(/\/+$/, '');

export const CANONICAL_HOST: string = (() => {
  try {
    return new URL(CANONICAL_ORIGIN).hostname;
  } catch {
    return PRODUCTION_CANONICAL_HOST;
  }
})();

export function isProductionIndexableHost(hostname: string): boolean {
  return SITE_ENV === 'production' && hostname === PRODUCTION_CANONICAL_HOST;
}

export function isDemoHostname(hostname: string): boolean {
  return (
    SITE_ENV === 'demo' ||
    hostname === DEMO_SUBDOMAIN_HOST ||
    hostname === LEGACY_DEMO_SUBDOMAIN_HOST ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.endsWith('.run.app')
  );
}
