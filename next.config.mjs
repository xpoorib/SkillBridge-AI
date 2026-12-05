/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // SkillBridge AI is a client-heavy tool; keep the build lean and avoid
  // bundling server-only assumptions.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
