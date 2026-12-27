import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Sem isto, o "next dev" cria um AGENTS.md no projeto.
  agentRules: false,
  experimental: { agentUpgrade: false },
  compiler: {
    reactRemoveProperties: true,
  },
};

export default nextConfig;
