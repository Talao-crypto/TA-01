import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Verificação isolada quando o desenvolvedor já está usando o servidor local.
  distDir: process.env.NOPIQUE_VERIFY_BUILD === "1" ? ".next-verify" : process.env.NOPIQUE_AUTH_TEST_MODE === "1" ? ".next-auth-test" : ".next",
  turbopack: { root: process.cwd() },
  devIndicators: false,
};

export default nextConfig;
