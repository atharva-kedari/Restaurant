const headers = Object.entries({
  "Content-Security-Policy": "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Strict-Transport-Security": "max-age=31536000",
}).map(([key, value]) => ({ key, value }));

const config = {
  poweredByHeader: false,
  images: { remotePatterns: [new URL("https://res.cloudinary.com/**")] },
  headers: async () => [{ source: "/:path*", headers }],
};

export default config;
