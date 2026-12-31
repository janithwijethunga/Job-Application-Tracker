import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Only the Docker image needs this; local and Vercel builds stay as they were.
  output: process.env.DOCKER_BUILD ? "standalone" : undefined,
  cacheComponents: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
