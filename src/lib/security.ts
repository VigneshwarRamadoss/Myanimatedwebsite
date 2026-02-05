import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

// ============================================================================
// IP DERIVATION (Proxy-Safe, IPv6 Normalized)
// ============================================================================

/**
 * Normalizes an IPv6 address to a consistent format.
 * - Strips ::ffff: prefix (IPv4-mapped IPv6)
 * - Handles localhost variants
 */
function normalizeIP(ip: string): string {
    if (!ip) return "unknown";

    let normalized = ip.trim();

    // Strip IPv4-mapped IPv6 prefix (::ffff:192.168.1.1 → 192.168.1.1)
    if (normalized.startsWith("::ffff:")) {
        normalized = normalized.slice(7);
    }

    // Normalize localhost variants
    if (normalized === "::1" || normalized === "127.0.0.1" || normalized === "localhost") {
        return "127.0.0.1";
    }

    return normalized.toLowerCase();
}

/**
 * Derives the client's IP address safely from headers.
 * Priority: cf-connecting-ip → x-real-ip → x-forwarded-for → fallback
 * 
 * @param req - The Next.js request object
 * @returns Normalized IP address string
 */
export function deriveIP(req: NextRequest): string {
    // 1. Cloudflare's original client IP (most reliable when behind CF)
    const cfIP = req.headers.get("cf-connecting-ip");
    if (cfIP) return normalizeIP(cfIP);

    // 2. Nginx / reverse proxy real IP header
    const realIP = req.headers.get("x-real-ip");
    if (realIP) return normalizeIP(realIP);

    // 3. Standard forwarded header (take first = original client)
    const forwarded = req.headers.get("x-forwarded-for");
    if (forwarded) {
        const firstIP = forwarded.split(",")[0].trim();
        return normalizeIP(firstIP);
    }

    // 4. Fallback for local development
    return "unknown";
}

/**
 * Checks if the request is from localhost (development mode).
 * Used to optionally skip rate limiting during local development.
 */
export function isLocalRequest(req: NextRequest): boolean {
    const ip = deriveIP(req);
    const host = req.headers.get("host") || "";

    // Check for localhost IPs
    const localIPs = ["127.0.0.1", "::1", "localhost", "unknown"];
    if (localIPs.includes(ip)) return true;

    // Check for localhost in host header
    if (host.includes("localhost") || host.includes("127.0.0.1")) return true;

    return false;
}

// ============================================================================
// FINGERPRINTING (Privacy-Safe)
// ============================================================================

/**
 * Generates a privacy-safe fingerprint (SHA-256 hash) 
 * of the IP address and a truncated user-agent.
 * Does not store raw IP—only hashed.
 */
export async function getFingerprint(req: NextRequest): Promise<string> {
    const ip = deriveIP(req);
    const ua = req.headers.get("user-agent") || "";
    // Truncate UA to avoid over-collecting but keep it useful for fingerprinting
    const truncatedUA = ua.slice(0, 100);

    const data = `${ip}-${truncatedUA}`;
    return crypto.createHash("sha256").update(data).digest("hex");
}

// ============================================================================
// RATE LIMITING
// ============================================================================

const IN_MEMORY_CACHE = new Map<string, { count: number; expires: number }>();
let inMemoryWarningLogged = false;

export interface RateLimitResult {
    success: boolean;
    limit: number;
    remaining: number;
    resetMs: number; // Unix timestamp in ms when the window resets
}

/**
 * Sliding window rate limit using Upstash Redis (fetch-based for serverless safety).
 * Fallback to best-effort in-memory if no Redis config is found.
 * 
 * @param key - Unique identifier for the rate limit (usually fingerprint)
 * @param limit - Maximum requests allowed in the window
 * @param windowMs - Time window in milliseconds (default: 10 minutes)
 */
export async function rateLimit(
    key: string,
    limit: number = 5,
    windowMs: number = 600000 // 10 minutes default
): Promise<RateLimitResult> {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;
    const now = Date.now();

    if (url && token) {
        try {
            const redisKey = `rl:${key}`;

            // Upstash MULTI: INCR + PTTL
            const res = await fetch(`${url}/multi`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body: JSON.stringify([
                    ["INCR", redisKey],
                    ["PTTL", redisKey]
                ])
            });

            const [incrRes, pttlRes] = await res.json();
            const count = incrRes.result as number;
            const pttl = pttlRes.result as number;

            // Set expiry on first request or if TTL is missing
            if (count === 1 || pttl < 0) {
                await fetch(`${url}/PEXPIRE/${redisKey}/${windowMs}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }

            const resetMs = now + (pttl > 0 ? pttl : windowMs);

            return {
                success: count <= limit,
                limit,
                remaining: Math.max(0, limit - count),
                resetMs
            };
        } catch (err) {
            console.error("[Security] Rate limit error (Redis):", err);
            // Fallback to in-memory on failure
        }
    }

    // ========================================================================
    // Fallback In-Memory (Dev mode / Redis failure)
    // ========================================================================
    if (!inMemoryWarningLogged) {
        console.warn(
            "[Security] ⚠️ Using in-memory rate limiting. " +
            "Configure UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN for production."
        );
        inMemoryWarningLogged = true;
    }

    const record = IN_MEMORY_CACHE.get(key);

    if (!record || now > record.expires) {
        const expires = now + windowMs;
        IN_MEMORY_CACHE.set(key, { count: 1, expires });
        return { success: true, limit, remaining: limit - 1, resetMs: expires };
    }

    record.count += 1;
    return {
        success: record.count <= limit,
        limit,
        remaining: Math.max(0, limit - record.count),
        resetMs: record.expires
    };
}

// ============================================================================
// CONSISTENT 429 RESPONSE BUILDER
// ============================================================================

/**
 * Builds a consistent 429 Too Many Requests response with proper headers.
 * 
 * Response format:
 * { "ok": false, "error": "Too many requests. Please try again later." }
 * 
 * Headers included:
 * - Retry-After: seconds until reset
 * - RateLimit-Limit: max requests allowed
 * - RateLimit-Remaining: requests remaining (0)
 * - RateLimit-Reset: Unix timestamp when window resets
 * - Cache-Control: no-store
 */
export function build429Response(
    rlResult: RateLimitResult,
    message: string = "Too many requests. Please try again later."
): NextResponse {
    const retryAfterSeconds = Math.ceil((rlResult.resetMs - Date.now()) / 1000);

    return NextResponse.json(
        { ok: false, error: message },
        {
            status: 429,
            headers: {
                "Retry-After": Math.max(1, retryAfterSeconds).toString(),
                "RateLimit-Limit": rlResult.limit.toString(),
                "RateLimit-Remaining": "0",
                "RateLimit-Reset": Math.ceil(rlResult.resetMs / 1000).toString(),
                "Cache-Control": "no-store, no-cache, must-revalidate",
            },
        }
    );
}

// ============================================================================
// SAFE LOGGING (Minimal metadata, no raw IP)
// ============================================================================

/**
 * Creates a safe log entry with minimal metadata.
 * Does not include raw IP—only hashed fingerprint.
 */
export function createLogEntry(
    event: string,
    req: NextRequest,
    fingerprint: string,
    extra: Record<string, unknown> = {}
): string {
    const ua = req.headers.get("user-agent") || "unknown";
    const referer = req.headers.get("referer") || "direct";

    // Truncate UA for privacy
    const uaType = /Mobile|Android|iPhone|iPad/i.test(ua) ? "mobile" : "desktop";

    // Extract domain from referer safely
    let refererDomain = "direct";
    if (referer !== "direct") {
        try {
            refererDomain = new URL(referer).hostname;
        } catch {
            refererDomain = "invalid";
        }
    }

    return JSON.stringify({
        event,
        timestamp: new Date().toISOString(),
        fingerprint,
        uaType,
        refererDomain,
        ...extra
    });
}
