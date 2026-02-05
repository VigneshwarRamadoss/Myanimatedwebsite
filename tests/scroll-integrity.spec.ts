import { test, expect } from '@playwright/test';

/**
 * E2E Scroll Integrity Test
 * Verification for:
 * 1. No blank frames during section transitions.
 * 2. Sticky narrative completion (Process section).
 * 3. Correct unpinning (Skills pushing Process).
 */

test('Scroll Integrity: Process Section Pinned Workflow', async ({ page }) => {
    await page.goto('http://localhost:3000');

    // 1. Wait for Hero to load
    await expect(page.locator('h1')).toBeVisible({ timeout: 15000 });

    // 2. Scroll to Process Section
    const processSection = page.locator('#process');
    await processSection.scrollIntoViewIfNeeded();

    // 3. Verify Step 01 is Visible
    await expect(page.locator('text=STEP 01')).toBeVisible({ timeout: 10000 });

    // 4. Perform Slow Scroll through all 5 steps
    const viewportHeight = await page.viewportSize()?.height || 900;

    // We expect STAGE_VH = 375svh.
    // Scroll intentionally further to ensure we hit the end
    for (let i = 0; i < 8; i++) {
        await page.mouse.wheel(0, viewportHeight * 0.6);
        await page.waitForTimeout(500);

        // Check that the section is still active/visible
        const opacity = await page.evaluate(() => {
            const el = document.getElementById('process');
            return el ? window.getComputedStyle(el).opacity : '0';
        });
        expect(parseFloat(opacity)).toBeGreaterThan(0.5);
    }

    // 5. Verify Step 05 is reached (with a generous timeout)
    await expect(page.locator('text=STEP 05')).toBeVisible({ timeout: 15000 });

    // 6. Verify Skills section enters only after Process narrative
    await page.mouse.wheel(0, viewportHeight);
    const skillsHeading = page.locator('h2:has-text("Skills")');
    await expect(skillsHeading).toBeVisible({ timeout: 10000 });
});

test('Scroll Integrity: No Background-Only Gaps', async ({ page }) => {
    await page.goto('http://localhost:3000');

    const sections = ['work', 'about', 'services', 'process', 'skills'];

    for (const id of sections) {
        const section = page.locator(`#${id}`);
        // If the section doesn't exist yet, wait a bit
        try {
            await expect(section).toBeVisible({ timeout: 10000 });
            // Direct selector to avoid nested locator issues
            await expect(page.locator(`#${id} .z-10`).first()).toBeAttached({ timeout: 5000 });
        } catch (err) {
            console.error(`[DEBUG] Failed at section: ${id}`);
            throw err;
        }
    }
});
