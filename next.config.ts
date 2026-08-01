import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The dev sandbox has a parent pnpm-lock.yaml; tell Turbopack this repo is the root.
  turbopack: { root: __dirname },
};

export default nextConfig;
