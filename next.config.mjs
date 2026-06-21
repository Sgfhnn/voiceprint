/** @type {import('next').NextConfig} */
const nextConfig = {
  // Hardened security headers for a small, script-free internal tool.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Don't allow this site to be framed (clickjacking).
          { key: "X-Frame-Options", value: "DENY" },
          // Block MIME-type sniffing.
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Referrer policy: send origin only on same-origin, nothing cross-origin.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Force HTTPS for 2 years (incl. subdomains). Safe for a Vercel app (always HTTPS).
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          // Permissions policy: deny everything we don't use.
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          // Content Security Policy.
          // - default-src 'self': only our own origin by default.
          // - script/style/img/font/connect: 'self' + inline (Next needs a little).
          // - connect-src 'self' https://api.groq.com: the OpenAI SDK calls Groq server-side
          //   only, but we allowlist it here in case any client-side fetch is ever added.
          // - frame-ancestors 'none': nobody may embed us.
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data:",
              "font-src 'self'",
              "connect-src 'self' https://api.groq.com",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
