"use client";

import { motion, useTransform, useReducedMotion, MotionValue } from "framer-motion";
import Image from "next/image";
import { usePointerParallax } from "@/lib/usePointerParallax";

interface ContactCinematicBgProps {
    progress: MotionValue<number>;
}

/**
 * ContactCinematicBg
 * Refined background with scroll-synchronized parallax, breathing scale, 
 * and dynamic scrimming. Support for pointer-parallax is maintained for desktop.
 */
export default function ContactCinematicBg({ progress }: ContactCinematicBgProps) {
    const prefersReducedMotion = useReducedMotion();

    // 1. Scroll-linked Parallax & Scale (Damped via spring in parent)
    const scale = useTransform(progress, [0, 1], [1, 1.05]);
    const yTranslation = useTransform(progress, [0, 1], [0, -40]);

    // Dynamic darkening as we scroll towards exit
    const exitScrim = useTransform(progress, [0.85, 1], [0, 1]);

    // 2. Pointer Parallax (Desktop only)
    const { x: pointerX, y: pointerY } = usePointerParallax(15);

    return (
        <div className="absolute inset-0 z-0 overflow-hidden select-none pointer-events-none">
            {/* Main Image Layer */}
            <motion.div
                style={{
                    scale: prefersReducedMotion ? 1 : scale,
                    x: prefersReducedMotion ? 0 : pointerX,
                    y: prefersReducedMotion ? 0 : yTranslation,
                    willChange: "transform",
                }}
                className="relative w-full h-full"
            >
                <Image
                    src="/contact/contact-hand-4096.webp"
                    alt=""
                    fill
                    sizes="100vw"
                    quality={92}
                    priority
                    className="object-cover object-center"
                />
            </motion.div>

            {/* Light & Atmosphere (Purely CSS/Animated) */}
            {!prefersReducedMotion && (
                <>
                    {/* Breathing Glow */}
                    <motion.div
                        animate={{
                            opacity: [0.15, 0.25, 0.15],
                            scale: [1, 1.05, 1],
                        }}
                        transition={{
                            duration: 12,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_30%,rgba(139,92,246,0.1)_0%,transparent_60%)]"
                    />

                    {/* Dust / Film Grain */}
                    <div className="absolute inset-0 opacity-[0.04] mix-blend-screen overflow-hidden">
                        <div
                            className="absolute inset-[-100%] bg-repeat animate-dust"
                            style={{
                                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
                                backgroundSize: "256px 256px",
                            }}
                        />
                    </div>
                </>
            )}

            {/* --- ADAPTIVE SCRIM SYSTEM --- */}

            {/* Left protect (Headline) */}
            <div className="absolute inset-x-0 inset-y-0 z-[1] bg-gradient-to-r from-[color:var(--bg1)] via-[color:var(--bg1)]/60 to-transparent" />

            {/* Bottom transition (to next section) */}
            <div className="absolute inset-x-0 bottom-0 h-1/2 z-[1] bg-gradient-to-t from-[color:var(--bg1)] to-transparent" />

            {/* Dynamic Exit Scrim: Darkens to black at 1.0 progress to prevent gaps */}
            <motion.div
                style={{ opacity: exitScrim }}
                className="absolute inset-0 z-[2] bg-[color:var(--bg1)] pointer-events-none"
            />

            {/* Overall Vignette */}
            <div className="absolute inset-0 z-[3] shadow-[inset_0_0_200px_rgba(0,0,0,0.6)]" />
        </div>
    );
}
