import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  transpilePackages: ['@productsim/sim', '@productsim/content'],
}

export default nextConfig
