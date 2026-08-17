import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  turbopack: {
    root: projectRoot,
  },
  transpilePackages: [
    "@nivo/core",
    "@nivo/pie",
    "@nivo/bar",
    "@nivo/treemap",
    "@nivo/line",
    "@nivo/theming",
    "@nivo/tooltip",
    "@nivo/colors",
  ],
};

export default nextConfig;
