"use client";

import { useMotionValue, useSpring, useReducedMotion, MotionValue } from "framer-motion";
import { useEffect, useState } from "react";

interface ParallaxResult {
    x: MotionValue<number> | number;
    y: MotionValue<number> | number;
}

export function usePointerParallax(strength: number = 12): ParallaxResult {
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const prefersReducedMotion = useReducedMotion();
    const [isTouchDevice, setIsTouchDevice] = useState(false);

    // Smoother spring config for premium feel
    const springConfig = { damping: 30, stiffness: 120, mass: 0.8 };
    const springX = useSpring(x, springConfig);
    const springY = useSpring(y, springConfig);

    useEffect(() => {
        // Detect touch device
        setIsTouchDevice("ontouchstart" in window || navigator.maxTouchPoints > 0);
    }, []);

    useEffect(() => {
        if (prefersReducedMotion || isTouchDevice) return;

        const handleMouseMove = (e: MouseEvent) => {
            const { clientX, clientY } = e;
            const { innerWidth, innerHeight } = window;

            // Normalize to -0.5 to 0.5
            const xVal = (clientX / innerWidth) - 0.5;
            const yVal = (clientY / innerHeight) - 0.5;

            // Apply strength (capped for subtle effect)
            x.set(xVal * strength);
            y.set(yVal * strength);
        };

        window.addEventListener("mousemove", handleMouseMove, { passive: true });
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, [x, y, strength, prefersReducedMotion, isTouchDevice]);

    if (prefersReducedMotion || isTouchDevice) {
        return { x: 0, y: 0 };
    }

    return { x: springX, y: springY };
}
