import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page is a plain file in `out/`: Vercel serves it from the CDN, without a proxy, a function or the ISR store.
  // Redirects therefore live in vercel.json.
  output: "export",
  // Two root layouts ((en) and [locale]) need one 404 page of their own: src/app/global-not-found.tsx.
  experimental: { globalNotFound: true },
};

export default nextConfig;
