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
  ],
},
};

export default nextConfig;
