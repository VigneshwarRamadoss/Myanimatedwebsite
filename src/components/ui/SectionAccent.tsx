"use client";

import { motion, useReducedMotion, MotionStyle, useInView } from "framer-motion";
import { ReactNode, forwardRef, useRef } from "react";

interface SectionAccentProps {
    id: "work" | "about" | "services" | "process" | "skills" | "toolbox" | "contact";
    children: ReactNode;
    className?: string;
    style?: MotionStyle;
}

const SectionAccent = forwardRef<HTMLElement, SectionAccentProps>(({ id, children, className = "", style }, ref) => {
    const prefersReducedMotion = useReducedMotion();
    const internalRef = useRef<HTMLElement>(null);
    const isInView = useInView(internalRef, { margin: "100px 0px", once: false });

    // Combine external ref with internal ref for useInView
    const combinedRef = (node: HTMLElement | null) => {
        (internalRef as React.MutableRefObject<HTMLElement | null>).current = node;
        if (typeof ref === 'function') {
            ref(node);
        } else if (ref) {
            (ref as React.MutableRefObject<HTMLElement | null>).current = node;
        }
    };

    return (
        <motion.section
            id={id}
            ref={combinedRef}
            data-accent={id}
            tabIndex={-1}
            className={`relative overflow-x-clip bg-[color:var(--bg1)] mt-[-1px] transform-gpu scroll-mt-24 md:scroll-mt-32 ${className}`}
            style={{ ...style, isolation: "isolate" }}
        >
            {/* --- CINEMATIC BACKGROUND LAYERS --- */}
            <div className="absolute inset-0 pointer-events-none z-0">

                {/* 1. Grain / Noise Overlay (CSS) */}
                <div
                    className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
                    }}
                />

                {/* 2. Aurora Drift (Slow Gradient Blob) - Only animate when in view */}
                {!prefersReducedMotion && isInView ? (
                    <motion.div
                        animate={{
                            x: [0, 50, -30, 0],
                            y: [0, -40, 20, 0],
                            opacity: [0.3, 0.5, 0.3],
                        }}
                        transition={{
                            duration: 25,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className="absolute -top-[20%] -right-[10%] w-[80%] h-[80%] rounded-full blur-[140px]"
                        style={{
                            background: `radial-gradient(circle at center, var(--glowFrom) 0%, var(--glowTo) 70%)`,
                            willChange: "transform, opacity"
                        }}
                    />
                ) : (
                    <div
                        className="absolute -top-[20%] -right-[10%] w-[80%] h-[80%] rounded-full blur-[140px] opacity-40"
                        style={{
                            background: `radial-gradient(circle at center, var(--glowFrom) 0%, var(--glowTo) 70%)`
                        }}
                    />
                )}

                {/* 3. Vignette (Radial dark edges) */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,var(--bg0)_100%)] opacity-80" />
            </div>

            {/* Content Container */}
            <div className="relative z-10 w-full">
                {children}
            </div>
        </motion.section>
    );
});

SectionAccent.displayName = "SectionAccent";

export default SectionAccent;
