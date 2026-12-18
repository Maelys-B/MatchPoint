import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
  remotePatterns: [
    {
      protocol: 'https',
      hostname: 'a.espncdn.com',
      port: '',
      pathname: '/i/headshots/tennis/players/full/**',
    },
    {
      protocol: 'https',
      hostname: 'a.espncdn.com',
      port: '',
      pathname: '/i/teamlogos/countries/500/**',
    },
    {
      protocol: 'https',
      hostname: 'a.espncdn.com',
      port: '',
      pathname: '/photo/**',
    },
    {
      protocol: 'https',
      hostname: 'espnmedia-cdn.akamaized.net',
      port: '',
      pathname: '/espn/media/**',
    },
  ],

},
};

export default nextConfig;
