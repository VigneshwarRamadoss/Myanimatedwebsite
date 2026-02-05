import { NextRequest, NextResponse } from "next/server";
import {
    getFingerprint,
    rateLimit,
    build429Response,
    isLocalRequest,
    createLogEntry
} from "@/lib/security";

// ============================================================================
// CONFIGURATION (Hardcoded - No open redirects)
// ============================================================================

const EMAIL = "cyneura25@gmail.com";
const SUBJECT = "Project inquiry from your portfolio";
const BODY = `Hi Vicky,

I found your portfolio and would like to discuss a project.

Thanks,`;

// Gmail web compose URL (desktop-optimized)
const GMAIL_COMPOSE_URL =
    `https://mail.google.com/mail/?view=cm&fs=1` +
    `&to=${encodeURIComponent(EMAIL)}` +
    `&su=${encodeURIComponent(SUBJECT)}` +
    `&body=${encodeURIComponent(BODY)}`;

// Fallback mailto (works everywhere)
const MAILTO_FALLBACK =
    `mailto:${EMAIL}` +
    `?subject=${encodeURIComponent(SUBJECT)}` +
    `&body=${encodeURIComponent(BODY)}`;

const RATE_LIMIT = 10;       // Max 10 requests
const RATE_WINDOW_MS = 600000; // Per 10 minutes

// ============================================================================
// GET /go/email
// ============================================================================

export async function GET(req: NextRequest) {
    try {
        // Get privacy-safe fingerprint
        const fingerprint = await getFingerprint(req);

        // Rate limiting (skip for localhost in development)
        if (!isLocalRequest(req)) {
            const rl = await rateLimit(fingerprint, RATE_LIMIT, RATE_WINDOW_MS);

            if (!rl.success) {
                console.warn(createLogEntry("email_rate_limit_exceeded", req, fingerprint));
                return build429Response(rl);
            }
        }

        // Detect mobile for smart redirect
        const userAgent = req.headers.get("user-agent") || "unknown";
        const isMobile = /Android|iPhone|iPad|iPod/i.test(userAgent);

        // Log the click event
        console.log(createLogEntry("email_click", req, fingerprint, {
            path: "/go/email",
            deviceType: isMobile ? "mobile" : "desktop",
        }));

        // Smart redirect: mobile -> mailto, desktop -> Gmail web
        const redirectUrl = isMobile ? MAILTO_FALLBACK : GMAIL_COMPOSE_URL;
        const res = NextResponse.redirect(redirectUrl, 302);

        // Security & Cache Headers
        res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
        res.headers.set("Pragma", "no-cache");
        res.headers.set("Expires", "0");
        res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
        res.headers.set("X-Content-Type-Options", "nosniff");
        res.headers.set("X-Frame-Options", "DENY");

        return res;
    } catch (error) {
        // Fallback: redirect to mailto if anything fails
        console.error("[Email Redirect] Error:", error instanceof Error ? error.message : error);
        return NextResponse.redirect(MAILTO_FALLBACK, 302);
    }
}

// ============================================================================
// OTHER METHODS (405 Method Not Allowed)
// ============================================================================

export async function HEAD() {
    return new NextResponse(null, { status: 405 });
}

export async function POST() {
    return new NextResponse(null, { status: 405 });
}

export async function PUT() {
    return new NextResponse(null, { status: 405 });
}

export async function PATCH() {
    return new NextResponse(null, { status: 405 });
}

export async function DELETE() {
    return new NextResponse(null, { status: 405 });
}
