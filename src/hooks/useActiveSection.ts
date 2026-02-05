"use client";

import { useEffect, useState } from "react";

/**
 * Active section tracking hook using IntersectionObserver
 * 
 * Features:
 * - Tracks which section is currently in viewport
 * - Updates based on 50% visibility threshold
 * - Syncs with URL hash on mount
 * - Production-ready (no scroll listeners)
 */
export function useActiveSection(sectionIds: string[]) {
    const [activeSection, setActiveSection] = useState<string>(sectionIds[0] || "home");

    useEffect(() => {
        // Sync with URL hash on mount
        const hash = window.location.hash.slice(1);
        if (hash && sectionIds.includes(hash)) {
            setActiveSection(hash);
        }

        const observerOptions: IntersectionObserverInit = {
            root: null,
            rootMargin: "-20% 0px -60% 0px", // Section active when centered in viewport
            threshold: 0,
        };

        const observerCallback = (entries: IntersectionObserverEntry[]) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const id = entry.target.id;
                    setActiveSection(id);

                    // Optionally update URL hash (uncomment if desired)
                    // if (window.location.hash !== `#${id}`) {
                    //   history.replaceState(null, "", `#${id}`);
                    // }
                }
            });
        };

        const observer = new IntersectionObserver(observerCallback, observerOptions);

        // Observe all sections
        sectionIds.forEach((id) => {
            const section = document.getElementById(id);
            if (section) {
                observer.observe(section);
            }
        });

        return () => observer.disconnect();
    }, [sectionIds]);

    return activeSection;
}
