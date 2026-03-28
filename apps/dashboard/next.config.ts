import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@yashrajn-cipathon/common"],
  serverExternalPackages: ["canvas", "tesseract.js"],
};

export default nextConfig;
