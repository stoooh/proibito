import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sito statico: la build produce la cartella out/, adatta a GitHub Pages.
  output: "export",
  // Su GitHub Pages il sito vive sotto /nome-repo: il valore arriva da BASE_PATH.
  basePath: process.env.BASE_PATH || undefined,
  // Senza server Next non può ridimensionare le foto: in src/foto sono già ottimizzate.
  images: { unoptimized: true },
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
