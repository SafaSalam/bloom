import type { NextConfig } from "next";

// Static export so the same build runs on the web (Vercel / any host)
// and inside the Android app (Capacitor serves the `out/` folder).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
