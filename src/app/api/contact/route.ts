import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import {
    getFingerprint,
    rateLimit,
    build429Response,
    isLocalRequest,
    createLogEntry
} from "@/lib/security";
import {
    contactSchema,
    formatValidationError,
    formatSimpleError,
    sanitizeString,
    stripCRLF,
    MAX_PAYLOAD_SIZE
} from "@/lib/validation";

// ============================================================================
// HTML ESCAPE (XSS Prevention for Email)
// ============================================================================

/**
 * Escapes HTML special characters to prevent XSS in email clients.
 */
function escapeHtml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ============================================================================
// CONFIGURATION
// ============================================================================

const DEST_EMAIL = "cyneura25@gmail.com";
const RATE_LIMIT = 5;        // Max 5 requests
const RATE_WINDOW_MS = 600000; // Per 10 minutes

// ============================================================================
// ENVIRONMENT VALIDATION (Fail-fast)
// ============================================================================

function validateEnvVars(): { valid: boolean; missing: string[] } {
    const required = ["CONTACT_GMAIL_USER", "CONTACT_GMAIL_APP_PASSWORD"];
    const missing = required.filter((key) => !process.env[key]);
    return { valid: missing.length === 0, missing };
}

// ============================================================================
// POST /api/contact
// ============================================================================

export async function POST(req: NextRequest) {
    try {
        // 1. Check required environment variables (fail-fast)
        const envCheck = validateEnvVars();
        if (!envCheck.valid) {
            console.error(
                `[Contact API] Missing required env vars: ${envCheck.missing.join(", ")}`
            );
            return NextResponse.json(
                formatSimpleError("Server configuration error. Please try again later."),
                { status: 500 }
            );
        }

        // 2. Get fingerprint for rate limiting
        const fingerprint = await getFingerprint(req);

        // 3. Rate Limiting (skip for localhost in development)
        if (!isLocalRequest(req)) {
            const rl = await rateLimit(fingerprint, RATE_LIMIT, RATE_WINDOW_MS);
            if (!rl.success) {
                console.log(createLogEntry("contact_rate_limited", req, fingerprint));
                return build429Response(rl, "Too many requests. Please try again in 10 minutes.");
            }
        }

        // 4. Payload size guard (prevent large body DoS)
        const rawBody = await req.text();
        if (rawBody.length > MAX_PAYLOAD_SIZE) {
            return NextResponse.json(
                formatSimpleError("Request payload too large."),
                { status: 413 }
            );
        }

        // 5. Parse JSON
        let body: unknown;
        try {
            body = JSON.parse(rawBody);
        } catch {
            return NextResponse.json(
                formatSimpleError("Invalid JSON payload."),
                { status: 400 }
            );
        }

        // 6. Schema Validation (Zod)
        const parseResult = contactSchema.safeParse(body);
        if (!parseResult.success) {
            return NextResponse.json(
                formatValidationError(parseResult.error),
                { status: 400 }
            );
        }

        const { name, email, projectType, budget, message, website, startedAt } = parseResult.data;

        // 7. Honeypot Check (silent fail for bots)
        if (website && website.trim() !== "") {
            console.log(createLogEntry("contact_honeypot_triggered", req, fingerprint));
            // Return success to not reveal detection
            return NextResponse.json({ ok: true });
        }

        // 8. Time-to-submit check (bot detection)
        const now = Date.now();
        const duration = now - (startedAt || 0);
        if (duration < 2000) {
            console.log(createLogEntry("contact_too_fast", req, fingerprint));
            return NextResponse.json(
                formatSimpleError("Submission too fast. Please try again."),
                { status: 400 }
            );
        }
        if (duration > 7200000) { // 2 hours
            return NextResponse.json(
                formatSimpleError("Form session expired. Please refresh."),
                { status: 400 }
            );
        }

        // 9. Cloudflare Turnstile verification (optional)
        const cfToken = req.headers.get("cf-turnstile-response");
        if (process.env.TURNSTILE_SECRET && cfToken) {
            try {
                const verifyRes = await fetch(
                    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
                    {
                        method: "POST",
                        body: JSON.stringify({
                            secret: process.env.TURNSTILE_SECRET,
                            response: cfToken,
                        }),
                        headers: { "Content-Type": "application/json" },
                    }
                );
                const verifyData = await verifyRes.json();
                if (!verifyData.success) {
                    return NextResponse.json(
                        formatSimpleError("Captcha verification failed."),
                        { status: 400 }
                    );
                }
            } catch (err) {
                console.error("[Contact API] Turnstile verification error:", err);
                // Allow through if Turnstile is down
            }
        }

        // 10. Send Email
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.CONTACT_GMAIL_USER,
                pass: process.env.CONTACT_GMAIL_APP_PASSWORD,
            },
        });

        // Sanitize values for email content (extra safety)
        const safeName = stripCRLF(name);
        const safeEmail = stripCRLF(email);
        const safeProjectType = stripCRLF(projectType);
        const safeBudget = stripCRLF(budget || "Not specified");
        const safeMessage = sanitizeString(message);

        const info = await transporter.sendMail({
            from: `"Vigneshwar Portfolio" <${process.env.CONTACT_GMAIL_USER}>`,
            to: DEST_EMAIL,
            replyTo: safeEmail,
            subject: `[Portfolio Contact] ${safeProjectType} — ${safeName}`,
            text: `
Name: ${safeName}
Email: ${safeEmail}
Project Type: ${safeProjectType}
Budget: ${safeBudget}

Message:
${safeMessage}

---
Metadata:
Timestamp: ${new Date().toISOString()}
Fingerprint: ${fingerprint}
            `.trim(),
            html: `
        <div style="font-family: sans-serif; line-height: 1.6; color: #333;">
          <h2>New Message from ${escapeHtml(safeName)}</h2>
          <p><strong>Email:</strong> ${escapeHtml(safeEmail)}</p>
          <p><strong>Project Type:</strong> ${escapeHtml(safeProjectType)}</p>
          <p><strong>Budget:</strong> ${escapeHtml(safeBudget)}</p>
          <hr />
          <p><strong>Message:</strong></p>
          <p style="white-space: pre-wrap;">${escapeHtml(safeMessage)}</p>
          <hr />
          <p style="font-size: 12px; color: #999;">
            Sent at ${new Date().toISOString()}<br />
            Fingerprint: ${fingerprint}
          </p>
        </div>
            `,
        });

        console.log(
            createLogEntry("contact_email_sent", req, fingerprint, {
                messageId: info.messageId
            })
        );

        return NextResponse.json({ ok: true });
    } catch (err) {
        // Log error but don't expose stack trace
        console.error("[Contact API] Error:", err instanceof Error ? err.message : err);

        return NextResponse.json(
            formatSimpleError("Server error. Please try again later."),
            { status: 500 }
        );
    }
}

// ============================================================================
// OTHER METHODS (405 Method Not Allowed)
// ============================================================================

export async function GET() {
    return new Response(null, { status: 405 });
}

export async function PUT() {
    return new Response(null, { status: 405 });
}

export async function DELETE() {
    return new Response(null, { status: 405 });
}
