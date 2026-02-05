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

const WHATSAPP_PHONE = "916374779057";
const WHATSAPP_MESSAGE = "Hi Vicky, I found your portfolio and want to discuss a project.";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
const WHATSAPP_FALLBACK = `https://wa.me/${WHATSAPP_PHONE}`;

const RATE_LIMIT = 10;       // Max 10 requests
const RATE_WINDOW_MS = 600000; // Per 10 minutes

// ============================================================================
// GET /go/whatsapp
// ============================================================================

export async function GET(req: NextRequest) {
    try {
        // Get privacy-safe fingerprint
        const fingerprint = await getFingerprint(req);

        // Rate limiting (skip for localhost in development)
        if (!isLocalRequest(req)) {
            const rl = await rateLimit(fingerprint, RATE_LIMIT, RATE_WINDOW_MS);

            if (!rl.success) {
                console.warn(createLogEntry("whatsapp_rate_limit_exceeded", req, fingerprint));
                return build429Response(rl);
            }
        }

        // Detect device type for logging
        const userAgent = req.headers.get("user-agent") || "unknown";
        const isMobile = /Mobile|Android|iPhone|iPad/i.test(userAgent);

        // Log the click event
        console.log(createLogEntry("whatsapp_click", req, fingerprint, {
            path: "/go/whatsapp",
            deviceType: isMobile ? "mobile" : "desktop",
        }));

        // Redirect to WhatsApp with security headers
        const res = NextResponse.redirect(WHATSAPP_URL, 302);

        // Security & Cache Headers
        res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
        res.headers.set("Pragma", "no-cache");
        res.headers.set("Expires", "0");
        res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
        res.headers.set("X-Content-Type-Options", "nosniff");
        res.headers.set("X-Frame-Options", "DENY");

        return res;
    } catch (error) {
        // Fallback: redirect without message if anything fails
        console.error("[WhatsApp Redirect] Error:", error instanceof Error ? error.message : error);
        return NextResponse.redirect(WHATSAPP_FALLBACK, 302);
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
