/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/v1/api/:path*',
        destination: 'http://localhost:7000/v1/api/:path*',
      },
      {
        source: '/api/:path*',
        destination: 'http://localhost:7000/api/:path*',
      },
      {
        source: '/contact/:path*',
        destination: 'http://localhost:7000/contact/:path*',
      },
      {
        source: '/enquiry/:path*',
        destination: 'http://localhost:7000/enquiry/:path*',
      },
    ];
  },
};

export default nextConfig;
