import { NextRequest, NextResponse } from "next/server";
import {
    getFingerprint,
    rateLimit,
    build429Response,
    createLogEntry,
    isLocalRequest
} from "@/lib/security";

// ============================================================================
// CONFIGURATION
// ============================================================================

const RATE_LIMIT = 20;        // Max 20 requests per window
const RATE_WINDOW_MS = 60000;  // Per 1 minute (higher for tracking)

// ============================================================================
// POST /api/track
// ============================================================================

export async function POST(req: NextRequest) {
    try {
        // Get privacy-safe fingerprint
        const fingerprint = await getFingerprint(req);

        // Rate limiting
        if (!isLocalRequest(req)) {
            const rl = await rateLimit(fingerprint, RATE_LIMIT, RATE_WINDOW_MS);
            if (!rl.success) {
                return build429Response(rl, "Tracking rate limit exceeded.");
            }
        }

        // Parse payload
        let body;
        try {
            body = await req.json();
        } catch {
            return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
        }

        const { event, category, label, value, ...metadata } = body;

        if (!event) {
            return NextResponse.json({ ok: false, error: "Event name required" }, { status: 400 });
        }

        // Log the tracking event
        // In a real production app, this would forward to GA4, PostHog, or a DB
        console.log(createLogEntry("track_event", req, fingerprint, {
            eventName: event,
            category,
            label,
            value,
            metadata
        }));

        return NextResponse.json({ ok: true });

    } catch (error) {
        console.error("[Track API] Error:", error instanceof Error ? error.message : error);
        return NextResponse.json({ ok: false, error: "Internal server error" }, { status: 500 });
    }
}

// ============================================================================
// OTHER METHODS (405)
// ============================================================================

export async function GET() { return new NextResponse(null, { status: 405 }); }
export async function PUT() { return new NextResponse(null, { status: 405 }); }
export async function DELETE() { return new NextResponse(null, { status: 405 }); }
