import type { NextConfig } from "next";

export function resolveBackendOrigin(
  proxyTarget = process.env.API_PROXY_TARGET,
  legacyApiBase = process.env.NEXT_PUBLIC_API_BASE_URL,
): string {
  const candidates = [proxyTarget, legacyApiBase, "http://localhost:5000"];
  for (const candidate of candidates) {
    if (!candidate) continue;
    const trimmed = candidate.trim();
    if (!/^https?:\/\//i.test(trimmed)) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.origin;
      }
    } catch {
      // Try next fallback candidate.
    }
  }
  return "http://localhost:5000";
}

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  async rewrites() {
    const backendOrigin = resolveBackendOrigin();
    return [
      {
        source: "/api/auth/:path*",
        destination: `${backendOrigin}/api/auth/:path*`,
      },
      {
        source: "/api/v1/:path*",
        destination: `${backendOrigin}/api/v1/:path*`,
      },
      {
        source: "/api/health/:path*",
        destination: `${backendOrigin}/api/health/:path*`,
      },
      {
        source: "/api/health",
        destination: `${backendOrigin}/api/health`,
      },
    ];
  },
};

export default nextConfig;
