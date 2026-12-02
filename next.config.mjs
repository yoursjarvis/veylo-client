/** @type {import('next').NextConfig} */
const backendOrigin =
  process.env.API_BACKEND_URL ?? "https://api.veylo.com:4000"

const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.veylo.com",
        port: "4000",
      },
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
  allowedDevOrigins: [
    "veylo.com",
    "*.veylo.com",
    "**.veylo.com",
    "*.pm.veylo.com",
    "*.hrms.veylo.com",
    "*.hiring.veylo.com",
    "veylo.local",
    "*.veylo.local",
    "**.veylo.local",
    "*.pm.veylo.local",
    "*.hrms.veylo.local",
    "*.hiring.veylo.local",
    "veylo.test",
    "*.veylo.test",
    "**.veylo.test",
    "*.pm.veylo.test",
    "*.hrms.veylo.test",
    "*.hiring.veylo.test",
    "localhost",
    "*.localhost",
    "**.localhost",
  ],
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendOrigin}/api/v1/:path*`,
      },
    ]
  },
}

export default nextConfig
