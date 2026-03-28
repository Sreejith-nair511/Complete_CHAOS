/** @type {import('next').NextConfig} */
const nextConfig = {
  typedRoutes: false,
  /** Chart.js ESM + webpack chunk maps are more stable when these are transpiled (avoids odd runtime chunk errors). */
  transpilePackages: ["chart.js", "react-chartjs-2"],
  // Fix for webpack __webpack_modules__ error in Next.js 15 + React 19
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          chunks: 'all',
          cacheGroups: {
            default: false,
            vendors: false,
            commons: {
              name: 'commons',
              chunks: 'all',
              minChunks: 2,
            },
            chartjs: {
              name: 'chartjs',
              test: /[\\/]node_modules[\\/](chart\.js|react-chartjs-2)[\\/]/,
              priority: 10,
              reuseExistingChunk: true,
            },
          },
        },
      };
    }
    return config;
  },
};

export default nextConfig;
