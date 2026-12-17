import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sin la insignia de desarrollo: se vería en el proyector.
  devIndicators: false,
  // Los avisos de actualización detienen el primer comando de un agente. Después del evento, quitar.
  experimental: { agentUpgrade: false },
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
};

export default nextConfig;
