import type { NextConfig } from "next";

// Runs as a normal Next.js server app (Vercel). The photo upload, the
// thank-you emails, the poll and the admin page all need server code.
const nextConfig: NextConfig = {
  images: { unoptimized: true },
  async redirects() {
    // The campaign-video page was replaced by the 2027 poll — keep old links alive.
    return [{ source: "/video", destination: "/poll", permanent: true }];
  },
};

export default nextConfig;
