"use client";

import { useEffect, useCallback } from "react";

/**
 * Enhanced section navigation hook
 * 
 * Features:
 * - Intercepts anchor clicks for smooth scroll
 * - Respects prefers-reduced-motion (instant scroll)
 * - Updates URL hash without page jump
 * - Closes mobile menu via callback
 * - Falls back gracefully if section not found
 * 
 * Strategy: CSS scroll-margin-top (defined on sections)
 * No JS offset calculation needed - browser handles it
 */
export function useSectionNav(onNavigate?: () => void) {
    const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const navigateToSection = useCallback(
        (sectionId: string, pushState = true) => {
            const section = document.getElementById(sectionId);

            if (!section) {
                console.warn(`Section #${sectionId} not found`);
                return false;
            }

            // Close menu if provided
            if (onNavigate) {
                onNavigate();
            }

            // Small delay to ensure menu close animation doesn't block scroll
            requestAnimationFrame(() => {
                // Scroll behavior respects prefers-reduced-motion
                section.scrollIntoView({
                    behavior: prefersReducedMotion ? "auto" : "smooth",
                    block: "start",
                });

                // Update URL hash without triggering scroll
                if (pushState && window.location.hash !== `#${sectionId}`) {
                    history.pushState(null, "", `#${sectionId}`);
                }

                // Focus section for accessibility (without causing scroll jump)
                section.focus({ preventScroll: true });
            });

            return true;
        },
        [onNavigate, prefersReducedMotion]
    );

    // Intercept anchor clicks
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const anchor = target.closest("a[href^='#']") as HTMLAnchorElement;

            if (!anchor) return;

            const href = anchor.getAttribute("href");
            if (!href || href === "#") return;

            const sectionId = href.slice(1);

            // Prevent default and handle navigation
            e.preventDefault();
            navigateToSection(sectionId);
        };

        document.addEventListener("click", handleClick);
        return () => document.removeEventListener("click", handleClick);
    }, [navigateToSection]);

    return { navigateToSection };
}
