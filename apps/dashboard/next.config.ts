import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@yashrajn-cipathon/common"],
  serverExternalPackages: ["canvas", "tesseract.js", "pdfjs-dist", "@napi-rs/canvas"],
};

export default nextConfig;
