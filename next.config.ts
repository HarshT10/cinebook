import type { NextConfig } from 'next';

// Stop `next dev` / `next build` from appending its own sections to AGENTS.md.
// AGENTS.md should only contain rules we wrote and reviewed (see PROMPTS.md, mistake C).
const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
