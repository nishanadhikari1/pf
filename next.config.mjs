import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  // Pin the workspace root to this project (a stray lockfile lives in $HOME).
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
