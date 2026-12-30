import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@yashrajn-cipathon/common"],
  serverExternalPackages: ["canvas", "tesseract.js", "onnxruntime-node", "@huggingface/transformers"],
};

export default nextConfig;
