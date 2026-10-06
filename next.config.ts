import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Browser tests can run alongside the normal development server.
  distDir:
    process.env.TRIAD_BROWSER_TEST === "1" ? ".next-browser-test" : ".next",
  /* Hide the bottom-left dev indicator overlay (dev only; never in prod). */
  devIndicators: false,
  async redirects() {
    return [
      { source: "/games/bluff", destination: "/bluff", permanent: false },
      { source: "/games/uno", destination: "/uno", permanent: false },
      { source: "/games/chess", destination: "/chess", permanent: false },
    ];
  },
};

export default nextConfig;
