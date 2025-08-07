/** @type {import('next').NextConfig} */
const nextConfig = {
  // Simple configuration for POC
  experimental: {
    serverComponentsExternalPackages: ['otplib'],
  },
}

module.exports = nextConfig
