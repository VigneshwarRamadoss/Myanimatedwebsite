"use client";

import { motion, useReducedMotion } from "framer-motion";
import { usePointerParallax } from "@/hooks/usePointerParallax";

export default function SkillsAuroraBg() {
    const prefersReducedMotion = useReducedMotion();
    const { containerRef } = usePointerParallax({ sensitivity: 15, smoothing: 0.08 });

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {/* Grain Overlay (CSS only) */}
            <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' /%3E%3C/svg%3E")`,
                }}
            />

            {/* Aurora Gradient Drift */}
            <div ref={containerRef}>
                {!prefersReducedMotion ? (
                    <>
                        {/* Primary Glow */}
                        <motion.div
                            animate={{
                                x: [0, 50, -30, 0],
                                y: [0, -40, 20, 0],
                                scale: [1, 1.1, 0.95, 1],
                            }}
                            transition={{
                                duration: 20,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-purple-900/20 rounded-full blur-[100px]"
                        />

                        {/* Secondary Glow */}
                        <motion.div
                            animate={{
                                x: [0, -40, 60, 0],
                                y: [0, 30, -50, 0],
                                scale: [1, 0.9, 1.05, 1],
                            }}
                            transition={{
                                duration: 25,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-purple-800/10 rounded-full blur-[80px]"
                        />

                        {/* Edge Accent */}
                        <motion.div
                            animate={{
                                opacity: [0.1, 0.2, 0.1],
                            }}
                            transition={{
                                duration: 8,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-purple-500/5 to-transparent rounded-full blur-[60px]"
                        />
                    </>
                ) : (
                    // Static fallback
                    <>
                        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-purple-900/10 rounded-full blur-[100px]" />
                        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-purple-800/5 rounded-full blur-[80px]" />
                    </>
                )}
            </div>

            {/* Vignette */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,#121212_100%)] opacity-60" />
        </div>
    );
}
