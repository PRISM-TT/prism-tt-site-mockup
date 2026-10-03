import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Hide the bottom-left dev indicator overlay (dev only; never in prod). */
  devIndicators: false,
  async redirects() {
    return [
      { source: "/games", destination: "/", permanent: false },
      { source: "/games/bluff", destination: "/bluff", permanent: false },
      { source: "/games/uno", destination: "/uno", permanent: false },
      { source: "/games/chess", destination: "/chess", permanent: false },
    ];
  },
};

export default nextConfig;
