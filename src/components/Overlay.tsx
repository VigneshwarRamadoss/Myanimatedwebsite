"use client";

import { motion, MotionValue, useTransform, useReducedMotion, AnimatePresence } from "framer-motion";
import { portfolioData } from "@/data/portfolio";
import { useState, useEffect } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// MOTION CONSTANTS (Premium Feel)
// ─────────────────────────────────────────────────────────────────────────────
const EASE_CINEMATIC = [0.16, 1, 0.3, 1] as const;
const EASE_OUT_EXPO = [0.19, 1, 0.22, 1] as const;
const DURATION_FADE = 0.8;
const DURATION_REVEAL = 0.9;
const DELAY_HEADLINE = 0.3;
const DELAY_SUBLINE = 0.8;
const DELAY_SCROLL_CUE = 1.2;

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT: Hero H1 Structure
// ─────────────────────────────────────────────────────────────────────────────
// Explicitly forces the 3-line layout requested by the user while keeping DOM structure clean.
function HeroHeading({ headline, subline, prefersReducedMotion }: { headline: string, subline?: string, prefersReducedMotion: boolean | null }) {
    const [showScrollCue, setShowScrollCue] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setShowScrollCue(true), DELAY_SCROLL_CUE * 1000);
        return () => clearTimeout(timer);
    }, []);

    // Structure the headline into specific lines for visual stack
    // Input: "VICKY. Full-Stack Developer & Product Designer."
    const lines = [
        "VICKY",
        "Full-Stack Developer",
        "& Product Designer."
    ];

    // Variants for staggered line reveal
    const containerVariants = {
        hidden: {},
        visible: {
            transition: {
                staggerChildren: 0.08,
                delayChildren: DELAY_HEADLINE,
            }
        }
    };

    const lineVariants = {
        hidden: { opacity: 0, y: 10, filter: "blur(2px)" },
        visible: {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            transition: {
                duration: DURATION_REVEAL,
                ease: EASE_CINEMATIC
            }
        }
    };

    const reducedMotionVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: DURATION_FADE } }
    };

    return (
        <div className="relative w-full h-full flex items-center overflow-hidden">
            {/* 11/10 Custom Readability Scrim: Above background, below content */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.75)_0%,rgba(0,0,0,0.35)_45%,rgba(0,0,0,0)_70%)]" />
            </div>

            <div className="container-px w-full max-w-[1440px] mx-auto relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

                    {/* Editorial Text Block: Left 6 columns on desktop, full on mobile */}
                    <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left max-w-2xl mx-auto lg:mx-0">

                        <h1 className="flex flex-col tracking-tight mb-8 md:mb-10 text-white font-black uppercase">
                            <motion.div
                                initial="hidden"
                                animate="visible"
                                variants={prefersReducedMotion ? reducedMotionVariants : containerVariants}
                                className="flex flex-col items-center lg:items-start"
                            >
                                {/* Name Line: H1 Scale */}
                                <motion.span
                                    variants={prefersReducedMotion ? reducedMotionVariants : lineVariants}
                                    className="text-[clamp(3.2rem,7vw,6.2rem)] leading-[0.9] block will-change-transform mb-4"
                                >
                                    VICKY
                                </motion.span>

                                {/* Role Stack: H2 Scale with inline accent highlighting */}
                                <motion.div
                                    variants={prefersReducedMotion ? reducedMotionVariants : lineVariants}
                                    className="text-[clamp(2.0rem,4.5vw,4.2rem)] leading-[0.95] block will-change-transform"
                                >
                                    <span className="block opacity-95">Full-Stack</span>
                                    <span className="block text-[color:var(--accent)]">Developer</span>
                                    <span className="block opacity-80">& Product Designer</span>
                                </motion.div>
                            </motion.div>
                        </h1>

                        <div className="max-w-md">
                            {subline && (
                                <motion.p
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: DURATION_FADE,
                                        delay: DELAY_SUBLINE,
                                        ease: EASE_CINEMATIC,
                                    }}
                                    className="text-[clamp(1rem,1.2vw,1.15rem)] text-[color:var(--text1)] font-medium leading-[1.5] tracking-tight text-balance mb-12 lg:mb-16"
                                >
                                    {subline}
                                </motion.p>
                            )}

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: DELAY_SUBLINE + 0.2, duration: 0.8 }}
                                className="w-full sm:w-auto"
                            >
                                <button
                                    onClick={() => {
                                        const work = document.getElementById("work");
                                        if (work) work.scrollIntoView({ behavior: "smooth" });
                                    }}
                                    className="group relative flex items-center justify-center lg:justify-start gap-6 px-14 py-7 bg-white text-black font-black uppercase tracking-[0.3em] text-[10px] rounded-full hover:bg-[color:var(--accent)] hover:text-white hover:-translate-y-1 transition-all duration-500 pointer-events-auto shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] w-full sm:w-auto"
                                >
                                    <span className="relative z-10">Explore Work</span>
                                    <motion.div
                                        className="relative w-2 h-2 z-10 hidden sm:block"
                                        animate={{ x: [0, 5, 0] }}
                                        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                                    >
                                        <div className="absolute inset-0 rounded-full bg-black group-hover:bg-white" />
                                    </motion.div>
                                </button>
                            </motion.div>
                        </div>
                    </div>

                    {/* Subject Safe Zone: Strictly reserved for portrait focal point */}
                    <div className="hidden lg:block lg:col-span-6" />
                </div>
            </div>

            {/* Scroll Cue */}
            <AnimatePresence>
                {showScrollCue && (
                    <motion.div
                        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
                        animate={{ opacity: 0.4, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
                        className="absolute bottom-10 left-6 lg:left-12 flex flex-col items-start gap-3"
                    >
                        <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[color:var(--muted1)]">
                            EXPLORE
                        </span>
                        {!prefersReducedMotion && (
                            <motion.div
                                animate={{ y: [0, 4, 0] }}
                                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                className="w-4 h-7 rounded-full border border-white/20 flex items-start justify-center pt-1"
                            >
                                <motion.div
                                    animate={{ opacity: [0.3, 1, 0.3] }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                    className="w-0.5 h-1.5 rounded-full bg-white/40"
                                />
                            </motion.div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN OVERLAY COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function Overlay({ scrollYProgress }: { scrollYProgress: MotionValue<number> }) {
    const overlays = portfolioData.scrollyOverlays;
    const prefersReducedMotion = useReducedMotion();

    // Moment 1 (Center - Hero) - Micro-parallax reactive
    const y1 = useTransform(scrollYProgress, [0, 0.1], [0, -40]);
    const opacity1 = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

    // Moment 2 (Left)
    const y2 = useTransform(scrollYProgress, [0.18, 0.28, 0.45], [100, 0, -100]);
    const opacity2 = useTransform(scrollYProgress, [0.18, 0.28, 0.4, 0.45], [0, 1, 0.8, 0]);

    // Moment 3 (Right)
    const y3 = useTransform(scrollYProgress, [0.45, 0.55, 0.7], [100, 0, -100]);
    const opacity3 = useTransform(scrollYProgress, [0.45, 0.55, 0.65, 0.7], [0, 1, 0.8, 0]);

    return (
        <div className="absolute inset-0 pointer-events-none z-10 w-full h-full">
            {/* Moment 1 - Hero with Premium Minimal Motion */}
            <motion.div
                style={{ y: prefersReducedMotion ? 0 : y1, opacity: opacity1 }}
                className="absolute inset-0 flex items-center justify-center px-6"
            >
                <HeroHeading
                    headline={overlays[0].text}
                    subline={(overlays[0] as any).subline}
                    prefersReducedMotion={prefersReducedMotion}
                />
            </motion.div>

            {/* Moment 2 */}
            <motion.div
                style={{ y: prefersReducedMotion ? 0 : y2, opacity: opacity2 }}
                className="absolute inset-0 flex items-center justify-start px-6 sm:px-12 md:px-24"
            >
                <h2 className="text-3xl sm:text-5xl md:text-7xl font-bold text-white max-w-4xl leading-[0.9] text-balance">
                    {overlays[1].text}
                </h2>
            </motion.div>

            {/* Moment 3 */}
            <motion.div
                style={{ y: prefersReducedMotion ? 0 : y3, opacity: opacity3 }}
                className="absolute inset-0 flex items-center justify-end px-6 sm:px-12 md:px-24 text-right"
            >
                <h2 className="text-3xl sm:text-5xl md:text-7xl font-bold text-white max-w-4xl leading-[0.9] text-balance">
                    {overlays[2].text}
                </h2>
            </motion.div>
        </div>
    );
}
