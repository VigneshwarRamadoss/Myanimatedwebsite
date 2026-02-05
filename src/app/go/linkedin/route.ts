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

const LINKEDIN_URL = "https://www.linkedin.com/in/vigneshwar-ramadoss-2b39b3267?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app";
const RATE_LIMIT = 5;        // Max 5 requests
const RATE_WINDOW_MS = 600000; // Per 10 minutes

// ============================================================================
// GET /go/linkedin
// ============================================================================

export async function GET(req: NextRequest) {
    // Get privacy-safe fingerprint
    const fingerprint = await getFingerprint(req);

    // Rate limiting (skip for localhost in development)
    if (!isLocalRequest(req)) {
        const rl = await rateLimit(fingerprint, RATE_LIMIT, RATE_WINDOW_MS);

        if (!rl.success) {
            console.warn(createLogEntry("linkedin_rate_limit_exceeded", req, fingerprint));
            return build429Response(rl);
        }

        console.log(createLogEntry("linkedin_redirect", req, fingerprint, {
            path: "/go/linkedin",
            remaining: rl.remaining,
        }));
    }

    // Redirect to LinkedIn with security headers
    const res = NextResponse.redirect(LINKEDIN_URL, 302);

    // Security & Cache Headers
    res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.headers.set("Pragma", "no-cache");
    res.headers.set("Expires", "0");
    res.headers.set("X-Content-Type-Options", "nosniff");
    res.headers.set("X-Frame-Options", "DENY");

    return res;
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
