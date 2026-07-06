/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Practice tests are user-uploaded HTML rendered inside a sandboxed <iframe srcDoc>.
  // The srcDoc is sandboxed (no same-origin), so it cannot touch the parent app.
};

export default nextConfig;
