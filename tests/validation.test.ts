/**
 * Validation Schema Unit Tests
 * 
 * Tests for:
 * - Valid contact form payloads
 * - Missing required fields
 * - Email format validation
 * - Message length bounds
 * - Unknown field rejection (.strict())
 * - CRLF injection prevention
 * - Null byte injection prevention
 * 
 * Run with: npx vitest run tests/validation.spec.ts
 */

import { describe, it, expect } from 'vitest';
import {
    contactSchema,
    sanitizeString,
    stripCRLF,
    formatValidationError
} from '../src/lib/validation';

describe('sanitizeString', () => {
    it('should trim whitespace', () => {
        expect(sanitizeString('  hello world  ')).toBe('hello world');
    });

    it('should remove null bytes', () => {
        expect(sanitizeString('hello\0world')).toBe('helloworld');
    });

    it('should strip carriage returns', () => {
        expect(sanitizeString('hello\r\nworld')).toBe('hello\nworld');
    });

    it('should normalize multiple newlines', () => {
        expect(sanitizeString('hello\n\n\n\nworld')).toBe('hello\n\nworld');
    });
});

describe('stripCRLF', () => {
    it('should remove all newlines and carriage returns', () => {
        expect(stripCRLF('hello\r\nworld\ntest')).toBe('helloworldtest');
    });

    it('should remove null bytes', () => {
        expect(stripCRLF('test\0value')).toBe('testvalue');
    });

    it('should trim whitespace', () => {
        expect(stripCRLF('  email@test.com  ')).toBe('email@test.com');
    });
});

describe('contactSchema', () => {
    const validPayload = {
        name: 'John Doe',
        email: 'john@example.com',
        projectType: 'Web Development',
        message: 'I would like to discuss a project with you.',
    };

    describe('valid payloads', () => {
        it('should accept valid minimal payload', () => {
            const result = contactSchema.safeParse(validPayload);
            expect(result.success).toBe(true);
        });

        it('should accept payload with optional fields', () => {
            const result = contactSchema.safeParse({
                ...validPayload,
                budget: '$5000-$10000',
                website: '',
                startedAt: Date.now() - 5000,
            });
            expect(result.success).toBe(true);
        });

        it('should sanitize CRLF in message field', () => {
            const result = contactSchema.safeParse({
                ...validPayload,
                message: 'Hello\r\nWorld\r\nThis is a test message.',
            });
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.message).not.toContain('\r');
            }
        });
    });

    describe('missing required fields', () => {
        it('should reject missing name', () => {
            const { name, ...payload } = validPayload;
            const result = contactSchema.safeParse(payload);
            expect(result.success).toBe(false);
        });

        it('should reject missing email', () => {
            const { email, ...payload } = validPayload;
            const result = contactSchema.safeParse(payload);
            expect(result.success).toBe(false);
        });

        it('should reject missing projectType', () => {
            const { projectType, ...payload } = validPayload;
            const result = contactSchema.safeParse(payload);
            expect(result.success).toBe(false);
        });

        it('should reject missing message', () => {
            const { message, ...payload } = validPayload;
            const result = contactSchema.safeParse(payload);
            expect(result.success).toBe(false);
        });
    });

    describe('field validation', () => {
        it('should reject name too short (< 2 chars)', () => {
            const result = contactSchema.safeParse({
                ...validPayload,
                name: 'A',
            });
            expect(result.success).toBe(false);
        });

        it('should reject name too long (> 60 chars)', () => {
            const result = contactSchema.safeParse({
                ...validPayload,
                name: 'A'.repeat(61),
            });
            expect(result.success).toBe(false);
        });

        it('should reject invalid email format', () => {
            const result = contactSchema.safeParse({
                ...validPayload,
                email: 'not-an-email',
            });
            expect(result.success).toBe(false);
        });

        it('should reject message too short (< 10 chars)', () => {
            const result = contactSchema.safeParse({
                ...validPayload,
                message: 'Short',
            });
            expect(result.success).toBe(false);
        });

        it('should reject message too long (> 2000 chars)', () => {
            const result = contactSchema.safeParse({
                ...validPayload,
                message: 'A'.repeat(2001),
            });
            expect(result.success).toBe(false);
        });
    });

    describe('unknown field rejection (.strict())', () => {
        it('should reject unknown fields', () => {
            const result = contactSchema.safeParse({
                ...validPayload,
                unknownField: 'malicious value',
            });
            expect(result.success).toBe(false);
        });

        it('should reject multiple unknown fields', () => {
            const result = contactSchema.safeParse({
                ...validPayload,
                hack: 'attempt',
                inject: '<script>alert(1)</script>',
            });
            expect(result.success).toBe(false);
        });
    });

    describe('injection prevention', () => {
        it('should strip CRLF from name (header injection)', () => {
            const result = contactSchema.safeParse({
                ...validPayload,
                name: 'John\r\nBcc: hacker@evil.com',
            });
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.name).not.toContain('\r');
                expect(result.data.name).not.toContain('\n');
            }
        });

        it('should strip CRLF from email (header injection)', () => {
            const result = contactSchema.safeParse({
                ...validPayload,
                email: 'test@example.com\r\nBcc: hacker@evil.com',
            });
            // This should fail validation because the sanitized email won't be valid
            expect(result.success).toBe(false);
        });

        it('should strip null bytes', () => {
            const result = contactSchema.safeParse({
                ...validPayload,
                name: 'John\0Doe',
                message: 'Hello\0World, this is a test message.',
            });
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.name).not.toContain('\0');
                expect(result.data.message).not.toContain('\0');
            }
        });
    });
});

describe('formatValidationError', () => {
    it('should format Zod errors into field map', () => {
        const result = contactSchema.safeParse({
            name: 'A',
            email: 'invalid',
            projectType: '',
            message: 'short',
        });

        expect(result.success).toBe(false);
        if (!result.success) {
            const formatted = formatValidationError(result.error);
            expect(formatted.ok).toBe(false);
            expect(formatted.error).toBe('Validation error');
            expect(typeof formatted.fields).toBe('object');
        }
    });
});
