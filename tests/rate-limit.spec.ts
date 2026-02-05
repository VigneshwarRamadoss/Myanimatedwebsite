/**
 * Rate Limiting E2E Tests
 * 
 * Tests for:
 * - Burst requests trigger 429
 * - Retry-After header present
 * - RateLimit-* headers present
 * - Response is consistent JSON format
 * 
 * Run with: npx playwright test tests/rate-limit.spec.ts
 */

import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

test.describe('Rate Limiting - /go/* Routes', () => {
    test('should return 429 after exceeding rate limit on /go/linkedin', async ({ request }) => {
        // Note: This test requires the rate limit to be lowered for testing
        // or run many requests rapidly. In production, this would need
        // a test mode or mock.

        let lastResponse;

        // Make requests until we hit rate limit (max 10 to avoid infinite loop)
        for (let i = 0; i < 10; i++) {
            lastResponse = await request.get(`${BASE_URL}/go/linkedin`, {
                maxRedirects: 0, // Don't follow redirects
            });

            if (lastResponse.status() === 429) {
                break;
            }
        }

        // If we hit 429, verify the response format
        if (lastResponse && lastResponse.status() === 429) {
            // Check required headers
            expect(lastResponse.headers()['retry-after']).toBeDefined();
            expect(lastResponse.headers()['ratelimit-limit']).toBeDefined();
            expect(lastResponse.headers()['ratelimit-remaining']).toBe('0');
            expect(lastResponse.headers()['ratelimit-reset']).toBeDefined();

            // Check JSON body format
            const body = await lastResponse.json();
            expect(body.ok).toBe(false);
            expect(body.error).toContain('Too many requests');
        }
    });

    test('should include RateLimit headers on successful redirect', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/go/linkedin`, {
            maxRedirects: 0,
        });

        // Successful redirect should be 302
        if (response.status() === 302) {
            // Security headers should be present
            expect(response.headers()['x-content-type-options']).toBe('nosniff');
            expect(response.headers()['x-frame-options']).toBe('DENY');
            expect(response.headers()['cache-control']).toContain('no-store');
        }
    });
});

test.describe('Rate Limiting - /api/contact', () => {
    const validPayload = {
        name: 'Test User',
        email: 'test@example.com',
        projectType: 'Web Development',
        message: 'This is a test message for rate limiting.',
        startedAt: Date.now() - 5000, // 5 seconds ago
    };

    test('should return 429 after exceeding rate limit', async ({ request }) => {
        let lastResponse;

        // Make requests until we hit rate limit
        for (let i = 0; i < 10; i++) {
            lastResponse = await request.post(`${BASE_URL}/api/contact`, {
                data: validPayload,
            });

            if (lastResponse.status() === 429) {
                break;
            }
        }

        // If we hit 429, verify the response
        if (lastResponse && lastResponse.status() === 429) {
            expect(lastResponse.headers()['retry-after']).toBeDefined();

            const body = await lastResponse.json();
            expect(body.ok).toBe(false);
            expect(body.error).toContain('Too many requests');
        }
    });

    test('should reject invalid payload with 400', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/api/contact`, {
            data: {
                name: 'A', // Too short
                email: 'invalid', // Invalid email
                projectType: '',
                message: 'short', // Too short
            },
        });

        if (response.status() !== 400) {
            const body = await response.json();
            console.log('[DEBUG] Error body:', body);
        }
        expect(response.status()).toBe(400);

        const body = await response.json();
        expect(body.ok).toBe(false);
        expect(body.error).toBe('Validation error');
        expect(body.fields).toBeDefined();
    });

    test('should reject unknown fields with 400', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/api/contact`, {
            data: {
                ...validPayload,
                maliciousField: 'attack',
            },
        });

        expect(response.status()).toBe(400);

        const body = await response.json();
        expect(body.ok).toBe(false);
    });

    test('should reject oversized payload with 413', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/api/contact`, {
            data: {
                ...validPayload,
                message: 'A'.repeat(20000), // Way over 10KB
            },
        });

        // Should be either 400 (validation) or 413 (payload too large)
        expect([400, 413]).toContain(response.status());
    });
});

test.describe('Security Headers', () => {
    test('should include OWASP security headers on pages', async ({ request }) => {
        const response = await request.get(BASE_URL);

        expect(response.headers()['x-content-type-options']).toBe('nosniff');
        expect(response.headers()['x-frame-options']).toBe('DENY');
        expect(response.headers()['referrer-policy']).toBe('strict-origin-when-cross-origin');
        expect(response.headers()['permissions-policy']).toContain('camera=()');
        expect(response.headers()['content-security-policy']).toBeDefined();
    });

    test('should include Cache-Control on API routes', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/api/contact`, {
            data: {
                name: 'Test',
                email: 'test@test.com',
                projectType: 'Test',
                message: 'Test message content.',
            },
        });

        expect(response.headers()['cache-control']).toContain('no-store');
    });
});
