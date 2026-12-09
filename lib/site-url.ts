/**
 * Public base URL of this Spidy instance, for robots, sitemap, metadata and example snippets.
 * Vercel sets VERCEL_PROJECT_PRODUCTION_URL to the production domain (the *.vercel.app one until a
 * custom domain is added, then that domain), without the protocol.
 */
export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";
