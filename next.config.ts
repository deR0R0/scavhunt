import { execSync } from "child_process";
import type { NextConfig } from "next";

// determine current commit!
let commitHash = "unknown";
try {
  commitHash = execSync('git rev-parse --short HEAD').toString().trim();
} catch (error) {
  console.warn('Could not determine git commit hash');
}

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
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
  env: {
    NEXT_PUBLIC_GIT_COMMIT: commitHash,
  },
};

export default nextConfig;
