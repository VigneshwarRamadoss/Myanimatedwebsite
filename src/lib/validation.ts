import { z, ZodError } from "zod";

// ============================================================================
// STRING SANITIZATION UTILITIES
// ============================================================================

/**
 * Sanitizes a string by:
 * - Trimming whitespace
 * - Stripping CRLF characters (prevents header injection)
 * - Removing null bytes
 * - Normalizing line breaks to \n
 */
export function sanitizeString(input: string): string {
    if (typeof input !== "string") return "";

    return input
        .trim()
        // Remove null bytes
        .replace(/\0/g, "")
        // Strip carriage returns (header injection prevention)
        .replace(/\r/g, "")
        // Normalize multiple newlines to single
        .replace(/\n{3,}/g, "\n\n");
}

/**
 * Strips all CRLF characters from a string.
 * Use for single-line fields like email, name where newlines are never valid.
 */
export function stripCRLF(input: string): string {
    if (typeof input !== "string") return "";
    return input.trim().replace(/[\r\n]/g, "").replace(/\0/g, "");
}

// ============================================================================
// ZOD SCHEMAS
// ============================================================================

/**
 * Zod transformer that sanitizes single-line strings.
 * Strips CRLF, null bytes, and trims whitespace.
 */
const singleLineString = z.string().transform(stripCRLF);

/**
 * Zod transformer that sanitizes multi-line strings.
 * Allows newlines but strips CRLF and null bytes.
 */
const multiLineString = z.string().transform(sanitizeString);

/**
 * Contact form validation schema.
 * Uses .strict() to reject any unknown fields.
 */
export const contactSchema = z.object({
    // Required fields
    name: singleLineString
        .pipe(z.string().min(2, "Name must be at least 2 characters").max(60, "Name must be at most 60 characters")),

    email: singleLineString
        .pipe(z.string().email("Invalid email address").min(5, "Email too short").max(120, "Email too long")),

    projectType: singleLineString
        .pipe(z.string().min(2, "Project type required").max(40, "Project type too long")),

    message: multiLineString
        .pipe(z.string().min(10, "Message must be at least 10 characters").max(2000, "Message must be at most 2000 characters")),

    // Optional fields
    budget: singleLineString
        .pipe(z.string().max(40, "Budget description too long"))
        .optional()
        .or(z.literal("")),

    // Honeypot field (should be empty)
    website: z.string().max(100).optional(),

    // Timestamp for bot detection
    startedAt: z.number().optional(),
}).strict(); // Reject unknown fields

export type ContactFormData = z.infer<typeof contactSchema>;

// ============================================================================
// ERROR FORMATTING
// ============================================================================

interface ValidationErrorResponse {
    ok: false;
    error: string;
    fields: Record<string, string>;
}

/**
 * Formats a Zod error into a consistent API response format.
 * 
 * Returns:
 * {
 *   "ok": false,
 *   "error": "Validation error",
 *   "fields": { "email": "Invalid email address", "name": "Name required" }
 * }
 */
export function formatValidationError(error: ZodError): ValidationErrorResponse {
    const fields: Record<string, string> = {};

    for (const issue of error.issues) {
        const path = issue.path.join(".");
        // Only take the first error for each field
        if (!fields[path]) {
            fields[path] = issue.message;
        }
    }

    return {
        ok: false,
        error: "Validation error",
        fields,
    };
}

/**
 * Creates a simple error response for non-validation errors.
 */
export function formatSimpleError(message: string): { ok: false; error: string } {
    return { ok: false, error: message };
}

// ============================================================================
// PAYLOAD SIZE GUARD
// ============================================================================

/**
 * Maximum allowed request body size (10KB).
 * Helps prevent DoS attacks with large payloads.
 */
export const MAX_PAYLOAD_SIZE = 10 * 1024; // 10KB

/**
 * Checks if a string payload exceeds the maximum size.
 */
export function isPayloadTooLarge(body: string): boolean {
    // Use TextEncoder to get accurate byte length (handles UTF-8)
    const encoder = new TextEncoder();
    return encoder.encode(body).length > MAX_PAYLOAD_SIZE;
}
