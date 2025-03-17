import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  output: "standalone",
  // This is important for Docker deployments
  experimental: {
    // This allows Next.js to correctly resolve routes in Docker
    outputFileTracingRoot: process.cwd(),
  },
}

export default nextConfig
