/**
 * croncrunch.dev — central site configuration.
 *
 * Single source of truth for canonical origin, social defaults, and search
 * verification. Imported by SEOHead, BaseLayout, and the sitemap endpoint so
 * the production domain is never hard-coded in more than one place.
 */

/** Canonical production origin — no trailing slash. */
export const SITE_URL = 'https://croncrunch.dev';

/** Human-readable site / brand name. */
export const SITE_NAME = 'croncrunch.dev';

/** Default social share image (served from /public). */
export const OG_IMAGE_PATH = '/og-default.png';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_ALT =
  'croncrunch.dev — free visual cron expression builder & automation sandbox';

/** UA theme color — matches bg-zinc-950 for a seamless mobile chrome. */
export const THEME_COLOR = '#09090b';

/**
 * Google Search Console verification token.
 * Set GSC_VERIFICATION_ID in the deployment environment (.env / Vercel env).
 * Falls back to an empty string, in which case the verification <meta> is
 * omitted cleanly rather than emitted empty.
 */
export const GSC_VERIFICATION_ID: string =
  import.meta.env.GSC_VERIFICATION_ID ?? '';

/** Meta-description hard ceiling for snippet optimization. */
export const MAX_DESCRIPTION_LENGTH = 155;
