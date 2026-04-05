import type { NextConfig } from "next";
import * as path from "path";
import * as dotenv from "dotenv";

// Load environment variables from the root .env file
dotenv.config({ path: path.join(__dirname, "../../../.env") });

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
