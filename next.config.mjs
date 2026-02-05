/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "images.unsplash.com",
                pathname: "/**",
            },
        ],
    },
    eslint: {
        ignoreDuringBuilds: true,
    },
    typescript: {
        ignoreBuildErrors: true,
    },

    // ========================================================================
    // SECURITY HEADERS (OWASP-aligned)
    // ========================================================================
    async headers() {
        const isProd = process.env.NODE_ENV === 'production';

        return [
            {
                // Apply to all routes
                source: "/:path*",
                headers: [
                    // Prevent MIME type sniffing
                    { key: "X-Content-Type-Options", value: "nosniff" },

                    // Content Security Policy
                    {
                        key: "Content-Security-Policy",
                        value: [
                            "default-src 'self'",
                            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com",
                            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
                            "img-src 'self' data: https://images.unsplash.com",
                            "font-src 'self' https://fonts.gstatic.com",
                            "frame-src https://challenges.cloudflare.com",
                            "connect-src 'self' https://challenges.cloudflare.com",
                        ].join('; ')
                    },

                    // Prevent clickjacking
                    { key: "X-Frame-Options", value: "DENY" },

                    // XSS protection (legacy browsers)
                    { key: "X-XSS-Protection", value: "1; mode=block" },

                    // Referrer policy
                    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },

                    // Permissions policy (disable unused APIs)
                    {
                        key: "Permissions-Policy",
                        value: "camera=(), microphone=(), geolocation=(), interest-cohort=()"
                    },

                    // HSTS: Only in production with HTTPS
                    // max-age=1 year, include subdomains
                    ...(isProd ? [{
                        key: "Strict-Transport-Security",
                        value: "max-age=31536000; includeSubDomains; preload"
                    }] : []),
                ],
            },
            {
                // Stricter headers for API routes
                source: "/api/:path*",
                headers: [
                    // Prevent caching of API responses with sensitive data
                    { key: "Cache-Control", value: "no-store, no-cache, must-revalidate" },
                    { key: "Pragma", value: "no-cache" },
                ],
            },
            {
                // Stricter headers for redirect routes
                source: "/go/:path*",
                headers: [
                    { key: "Cache-Control", value: "no-store, no-cache, must-revalidate" },
                    { key: "Pragma", value: "no-cache" },
                ],
            },
        ];
    },
};

export default nextConfig;
