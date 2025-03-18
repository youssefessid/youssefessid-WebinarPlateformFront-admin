import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  output: "standalone", 
  experimental: {
   
    outputFileTracingRoot: process.cwd(),
  },
}

export default nextConfig
