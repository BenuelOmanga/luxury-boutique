import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

// When running against a local Supabase on your own computer (npx supabase start),
// allow its photos too. Only in development, never in the live site.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const localSupabase =
  process.env.NODE_ENV === "development" && supabaseUrl && !supabaseUrl.includes(".supabase.co")
    ? new URL(supabaseUrl)
    : null;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    // Product photos are served from your Supabase project's storage.
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      ...(localSupabase
        ? [
            {
              protocol: localSupabase.protocol.replace(":", "") as "http" | "https",
              hostname: localSupabase.hostname,
              port: localSupabase.port,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
    ],
    dangerouslyAllowLocalIP: Boolean(localSupabase),
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
