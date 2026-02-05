"use client";

import { useRef, useEffect, useCallback } from "react";
import { useReducedMotion } from "framer-motion";

interface ParallaxOffset {
    x: number;
    y: number;
}

interface UsePointerParallaxOptions {
    sensitivity?: number; // How much the element moves (default: 20)
    smoothing?: number;   // Smoothing factor 0-1 (default: 0.1)
}

export function usePointerParallax(options: UsePointerParallaxOptions = {}) {
    const { sensitivity = 20, smoothing = 0.1 } = options;
    const prefersReducedMotion = useReducedMotion();
    const containerRef = useRef<HTMLDivElement>(null);
    const offsetRef = useRef<ParallaxOffset>({ x: 0, y: 0 });
    const targetRef = useRef<ParallaxOffset>({ x: 0, y: 0 });
    const rafRef = useRef<number | null>(null);

    const animate = useCallback(() => {
        // Lerp toward target
        offsetRef.current.x += (targetRef.current.x - offsetRef.current.x) * smoothing;
        offsetRef.current.y += (targetRef.current.y - offsetRef.current.y) * smoothing;

        // Apply transform
        if (containerRef.current) {
            containerRef.current.style.transform = `translate3d(${offsetRef.current.x}px, ${offsetRef.current.y}px, 0)`;
        }

        rafRef.current = requestAnimationFrame(animate);
    }, [smoothing]);

    useEffect(() => {
        if (prefersReducedMotion) return;

        const handleMouseMove = (e: MouseEvent) => {
            if (!containerRef.current) return;

            const rect = containerRef.current.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            // Normalize mouse position to -1 to 1
            const normalizedX = (e.clientX - centerX) / (rect.width / 2);
            const normalizedY = (e.clientY - centerY) / (rect.height / 2);

            // Set target offset
            targetRef.current.x = normalizedX * sensitivity;
            targetRef.current.y = normalizedY * sensitivity;
        };

        const handleMouseLeave = () => {
            targetRef.current.x = 0;
            targetRef.current.y = 0;
        };

        // Start animation loop
        rafRef.current = requestAnimationFrame(animate);

        // Add listeners
        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseleave", handleMouseLeave);

        return () => {
            if (rafRef.current) {
                cancelAnimationFrame(rafRef.current);
            }
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseleave", handleMouseLeave);
        };
    }, [prefersReducedMotion, sensitivity, animate]);

    return { containerRef, isDisabled: prefersReducedMotion };
}
