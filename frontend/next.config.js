/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone output bundles everything needed to run with `node server.js`
  // This is what the Electron wrapper uses in production.
  output: 'standalone',

  // Allow the app to run when served from Electron (file:// or localhost)
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options',         value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options',   value: 'nosniff' },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
