"use client";

import { useEffect } from "react";

/**
 * Deep link restoration hook
 * 
 * Handles URL hash on page load:
 * - Scrolls to hash section after hydration
 * - One-time execution to avoid scroll conflicts
 * - Respects prefers-reduced-motion
 */
export function useDeepLinkScroll() {
    useEffect(() => {
        const hash = window.location.hash.slice(1);

        if (!hash) return;

        const prefersReducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        // Wait for layout to settle after hydration
        const scrollToHash = () => {
            const section = document.getElementById(hash);

            if (section) {
                // Use setTimeout to ensure Framer Motion doesn't fight the scroll
                setTimeout(() => {
                    section.scrollIntoView({
                        behavior: prefersReducedMotion ? "auto" : "smooth",
                        block: "start",
                    });

                    // Focus for accessibility
                    section.focus({ preventScroll: true });
                }, 100);
            }
        };

        // Execute after hydration and initial animations
        requestAnimationFrame(scrollToHash);
    }, []); // Run once on mount
}
