import {withSentryConfig} from '@sentry/nextjs';
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-hosted on Oracle (deploy/origin): the Docker build sets
  // NEXT_OUTPUT=standalone. Vercel builds leave it unset and are unchanged.
  ...(process.env.NEXT_OUTPUT === "standalone" ? { output: "standalone" as const } : {}),
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'jaalyantra.com',
      },
      {
        protocol: 'https',
        hostname: 'kindhealth.com',
      },
      {
        protocol: 'https',
        hostname: 'automatic.jaalyantra.com',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '9000',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      // Partner-hosted assets (Lisio + Antico Setificio + similar). Swap to
      // self-hosted copies in your S3 bucket before broad launch.
      {
        protocol: 'https',
        hostname: 'www.datocms-assets.com',
      },
      {
        protocol: 'https',
        hostname: 'anticosetificiofiorentino.com',
      },
    ],
  },
  turbopack: {},
  // #2722 — /docs reads content/docs at request time (the root layout is
  // dynamic); make sure the markdown ships with the server bundle.
  outputFileTracingIncludes: {
    "/docs": ["./content/docs/**/*"],
    "/docs/[...slug]": ["./content/docs/**/*"],
    "/sitemap.xml": ["./content/docs/**/*"],
  },
  // Global Sourcing Expo Melbourne 2026 booklet. A redirect, not a rewrite: the static
  // page loads its images and PDF by relative path, so the address must be /booklet/.
  async redirects() {
    return [
      // Self-hosted (Melbourne box): the apex reaches us through the tunnel, so
      // the apex → www redirect Vercel used to do lives here now.
      {
        source: "/:path*",
        has: [{ type: "host", value: "jaalyantra.com" }],
        destination: "https://www.jaalyantra.com/:path*",
        permanent: true,
      },
      { source: "/melbourne", destination: "/booklet/melbourne-2026.html", permanent: false },
      // The three stand posters (A1) are React pages at /melbourne/posters/<slug>, built
      // from data/melbourne-posters.ts. The short links on the printed matter still work.
      { source: "/melbourne/poster-1", destination: "/melbourne/posters/house-of-hands", permanent: false },
      { source: "/melbourne/poster-2", destination: "/melbourne/posters/supply-line", permanent: false },
      { source: "/melbourne/poster-3", destination: "/melbourne/posters/sell-anywhere", permanent: false },
      // #2722 — Docusaurus pages that have no page of their own here
      { source: "/docs/intro", destination: "/docs", permanent: true },
      { source: "/docs/guides/intro", destination: "/docs", permanent: true },
      { source: "/docs/guides", destination: "/docs", permanent: true },
      { source: "/docs/category/:cat", destination: "/docs", permanent: true },
    ]
  },
  // Preserve canonical legal URLs while the routes live under /content/[slug].
  // Rewrites keep the address bar showing /privacy-policy and /terms-of-service
  // (no redirect chain, no SEO change). Adding a new CMS page is now just:
  //   1) seed the page in TipTap with slug "your-slug"
  //   2) optionally add a rewrite here if you want a top-level URL.
  async rewrites() {
    return [
      { source: "/privacy-policy", destination: "/content/privacy-policy" },
      { source: "/terms-of-service", destination: "/content/terms-of-service" },
      { source: "/seller-terms", destination: "/content/seller-terms" },
      { source: "/supply-terms", destination: "/content/supply-terms" },
    ]
  },
};

const sentryNextConfig = withSentryConfig(nextConfig, {
// For all available options, see:
// https://www.npmjs.com/package/@sentry/webpack-plugin#options

org: "jaal-yantra-textiles",
project: "javascript-nextjs",

// Only print logs for uploading source maps in CI
silent: !process.env.CI,

// For all available options, see:
// https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

// Upload a larger set of source maps for prettier stack traces (increases build time)
widenClientFileUpload: true,

// Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
// This can increase your server load as well as your hosting bill.
// Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
// side errors will fail.
tunnelRoute: "/monitoring",

// Automatically tree-shake Sentry logger statements to reduce bundle size
webpack: {
  treeshake: { removeDebugLogging: true },
  automaticVercelMonitors: true,
},
});

export default {
  ...sentryNextConfig,
  turbopack: nextConfig.turbopack,
} satisfies NextConfig;