"use client";

import {
    motion,
    useScroll,
    useSpring,
    useTransform,
    useMotionValueEvent,
    AnimatePresence,
    useReducedMotion,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import SectionAccent from "./ui/SectionAccent";

// --- CONTENT ---
const steps = [
    {
        id: "01",
        title: "Discovery",
        description: "Understand goals, users, and what's blocking conversion.",
        output: "Output: funnel map + top friction list.",
        label: "CONTEXT",
    },
    {
        id: "02",
        title: "UX Flows",
        description: "Map the path to the 'aha' moment. Remove friction.",
        output: "Output: wireflows to 'aha' moment.",
        label: "STRATEGY",
    },
    {
        id: "03",
        title: "Build",
        description: "Implement fast, clean, scalable full-stack code.",
        output: "Output: production-ready full-stack delivery.",
        label: "EXECUTION",
    },
    {
        id: "04",
        title: "Ship",
        description: "Launch with confidence, analytics-ready.",
        output: "Output: launch + tracking + QA.",
        label: "DELIVERY",
    },
    {
        id: "05",
        title: "Iterate",
        description: "Improve onboarding and checkout with real feedback.",
        output: "Output: conversion experiments + refinements.",
        label: "OPTIMIZATION",
    },
];

// --- TUNING CONSTANTS ---
const STEP_HEIGHT_VH = 75;   // Scroll distance per step (reduced from 80)
const PUSH_ZONE_VH = 0;      // No extra buffer - immediate handoff to Skills
const STAGE_VH = (steps.length * STEP_HEIGHT_VH);  // 375svh total

const SPRING_STIFFNESS = 140;
const SPRING_DAMPING = 30;
const CARD_PADDING = "p-10 md:p-12";

// EXIT_START is where the narrative completes
const EXIT_START = 1.0;      // Narrative uses full scroll range
const POINTER_DISABLE_AT = 0.95;

const last = steps.length - 1;

export default function ProcessStepperSticky() {
    const containerRef = useRef<HTMLDivElement>(null);
    const prefersReducedMotion = useReducedMotion();

    const [isMobile, setIsMobile] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

    // Mobile check
    useEffect(() => {
        const checkMobile = () =>
            setIsMobile(window.matchMedia("(max-width: 1023px)").matches);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    // Scroll progress for the whole section:
    // 0 when section top hits viewport top
    // 1 when section bottom hits viewport bottom (sticky ends exactly when section ends)
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    });
    // Direct mapping - no push zone, no exit fade
    const heldProgress = scrollYProgress;

    // segment = 0..last, distributed evenly across full scroll range
    // No artificial hold zone - steps flow continuously
    const rawSegment = useTransform(heldProgress, [0, 1], [0, last]);

    // Spring is cosmetic smoothing only (rail fill, etc.)
    const segment = useSpring(rawSegment, {
        stiffness: SPRING_STIFFNESS,
        damping: SPRING_DAMPING,
        mass: 0.8,
    });

    const railFill = useTransform(segment, [0, last], [0, 1]);

    // Update active index from RAW (unsprung) segment so last step is reachable
    useMotionValueEvent(rawSegment, "change", (v) => {
        const idx = Math.min(last, Math.max(0, Math.round(v)));
        setActiveIndex((prev) => (prev === idx ? prev : idx));
    });

    // Click-to-Jump (respects END_HOLD and new offset math)
    const scrollToStep = (index: number) => {
        if (!containerRef.current) return;

        const rect = containerRef.current.getBoundingClientRect();
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const startPos = rect.top + scrollTop;
        const scrollRange = rect.height;

        // target is the center of the step segment within the [0, EXIT_START] narrative range
        const segmentCenter = (index + 0.5) / steps.length;
        const targetProgress = segmentCenter * EXIT_START;
        const targetPos = startPos + targetProgress * scrollRange;

        window.scrollTo({ top: targetPos, behavior: "smooth" });
    };

    // --- MOBILE / REDUCED MOTION ---
    if (isMobile || prefersReducedMotion) {
        return (
            <SectionAccent
                id="process"
                className="py-24 border-t border-[color:var(--border0)]"
            >
                <div className="px-6 md:px-12 max-w-7xl mx-auto">
                    <div className="mb-16">
                        <span className="text-xs font-bold text-[color:var(--muted1)] uppercase tracking-[0.2em] mb-2 block">
                            (Process)
                        </span>
                        <h2 className="text-4xl md:text-5xl font-bold text-[color:var(--text0)] tracking-tighter uppercase">
                            How I Work
                        </h2>
                    </div>

                    <div className="flex flex-col gap-4">
                        {steps.map((step, idx) => {
                            const isExpanded = expandedIndex === idx;
                            return (
                                <div
                                    key={step.id}
                                    className={`group rounded-3xl border transition-all duration-300 ${isExpanded
                                        ? "border-[color:var(--accent-30)] bg-[color:var(--surface1)]"
                                        : "border-[color:var(--border0)] bg-[color:var(--surface0)]"
                                        }`}
                                >
                                    <button
                                        onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                                        className="w-full text-left p-6 md:p-8 flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-4">
                                            <span
                                                className={`text-sm font-bold tabular-nums ${isExpanded
                                                    ? "text-[color:var(--accent)]"
                                                    : "text-[color:var(--muted1)]"
                                                    }`}
                                            >
                                                {step.id}
                                            </span>
                                            <h3 className="text-xl font-bold text-[color:var(--text0)]">
                                                {step.title}
                                            </h3>
                                        </div>
                                        <motion.div
                                            animate={{ rotate: isExpanded ? 180 : 0 }}
                                            transition={{ duration: 0.3 }}
                                        >
                                            <ChevronDown
                                                size={20}
                                                className={
                                                    isExpanded
                                                        ? "text-[color:var(--accent)]"
                                                        : "text-[color:var(--muted1)]"
                                                }
                                            />
                                        </motion.div>
                                    </button>

                                    <AnimatePresence initial={false}>
                                        {isExpanded && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.3, ease: "easeInOut" }}
                                                className="overflow-hidden"
                                            >
                                                <div className="px-6 pb-8 md:px-8 md:pb-10 pt-0">
                                                    <p className="text-[color:var(--muted0)] font-light leading-relaxed mb-6">
                                                        {step.description}
                                                    </p>
                                                    <div className="p-4 rounded-xl bg-[color:var(--accent-5)] border border-[color:var(--accent-10)]">
                                                        <span className="text-xs font-bold text-[color:var(--accent-80)] uppercase tracking-widest block mb-1">
                                                            DELIVERABLE
                                                        </span>
                                                        <p className="text-sm text-[color:var(--text1)] italic">
                                                            {step.output}
                                                        </p>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </SectionAccent>
        );
    }

    // Shared content (so absolute/fixed modes render the exact same markup)
    const PinnedContent = (
        <div className="h-[100svh] w-full flex items-center overflow-hidden">
            {/* Shifting Ambient Background Glow */}
            <div className="absolute inset-0 pointer-events-none">
                <motion.div
                    animate={{
                        x: activeIndex % 2 === 0 ? "15%" : "-15%",
                        y: activeIndex % 3 === 0 ? "10%" : "-10%",
                    }}
                    transition={{ duration: 2, ease: "easeInOut" }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-900/10 blur-[130px] rounded-full opacity-40"
                />
            </div>

            <div className="max-w-7xl mx-auto w-full px-12 h-full grid grid-cols-12 gap-12 items-center relative z-10">
                {/* LEFT COLUMN */}
                <div className="col-span-4 flex flex-col justify-center h-full">
                    <div className="mb-8">
                        <span className="text-label-sm mb-4 block">
                            Process
                        </span>
                        <h2 className="text-7xl font-bold text-[color:var(--text0)] tracking-tighter uppercase leading-[0.85]">
                            How
                            <br />I Work
                        </h2>
                    </div>
                </div>

                {/* RIGHT COLUMN */}
                <div className="col-span-8 flex items-center justify-end gap-16 relative">
                    {/* Hero Card */}
                    <div className="relative w-full max-w-xl aspect-[16/10]">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeIndex}
                                initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                exit={{ opacity: 0, y: -15, filter: "blur(4px)" }}
                                transition={{ duration: 0.5, ease: [0.2, 0, 0, 1] }}
                                className={`absolute inset-0 ${CARD_PADDING} rounded-[var(--r-card)] border border-[color:var(--border0)] bg-[color:var(--surface0)] backdrop-blur shadow-2xl flex flex-col justify-center overflow-hidden`}
                            >
                                {/* Inner highlight */}
                                <div className="absolute inset-0 bg-gradient-to-br from-[color:var(--text0-6)] via-transparent to-transparent pointer-events-none" />

                                <motion.div
                                    initial={{ clipPath: "inset(0 100% 0 0)" }}
                                    animate={{ clipPath: "inset(0 0% 0 0)" }}
                                    transition={{
                                        duration: 0.8,
                                        delay: 0.1,
                                        ease: [0.16, 1, 0.3, 1],
                                    }}
                                    className="relative z-10"
                                >
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-8 h-[1px] bg-[color:var(--accent-50)]" />
                                        <span className="text-label-sm !text-[color:var(--accent)]">
                                            STEP {steps[activeIndex].id} — {steps[activeIndex].label}
                                        </span>
                                    </div>

                                    <h3 className="text-5xl md:text-6xl font-bold text-[color:var(--text0)] mb-6 tracking-tighter leading-tight">
                                        {steps[activeIndex].title}
                                    </h3>

                                    <p className="text-xl text-[color:var(--muted0)] font-light leading-relaxed mb-8 max-w-md">
                                        {steps[activeIndex].description}
                                    </p>

                                    <div className="flex items-center gap-3 py-3 px-4 rounded-xl bg-[color:var(--surface1)] border border-[color:var(--border0)] w-fit">
                                        <div className="w-1.5 h-1.5 rounded-full bg-[color:var(--accent)]" />
                                        <span className="text-sm font-medium text-[color:var(--text1)] italic">
                                            {steps[activeIndex].output}
                                        </span>
                                    </div>
                                </motion.div>

                                {/* Micro Progress Bar */}
                                <div className="absolute bottom-0 left-0 right-0 h-1 bg-[color:var(--border0)] overflow-hidden">
                                    <motion.div
                                        className="h-full bg-[color:var(--accent)] shadow-[0_0_8px_var(--glowFrom)]"
                                        style={{ scaleX: railFill, transformOrigin: "left" }}
                                    />
                                </div>

                                {/* Scroll hint (step 01 only) */}
                                <AnimatePresence>
                                    {activeIndex === 0 && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ delay: 2, duration: 1 }}
                                            className="absolute bottom-10 right-10 flex items-center gap-2"
                                        >
                                            <span className="text-[10px] font-bold text-[color:var(--muted1)] uppercase tracking-widest animate-pulse">
                                                Scroll to continue
                                            </span>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Rail */}
                    <div className="flex flex-col items-center relative h-[450px] justify-between w-16 group/rail">
                        <div className="absolute top-0 bottom-0 w-[1px] bg-[color:var(--border0)]" />

                        <motion.div
                            className="absolute top-0 w-[1px] bg-[color:var(--accent)] origin-top"
                            style={{
                                height: "100%",
                                scaleY: railFill,
                                boxShadow: `0 0 10px var(--glowFrom)`,
                            }}
                        />

                        {steps.map((step, index) => {
                            const isActive = index === activeIndex;
                            const isPassed = index < activeIndex;

                            return (
                                <button
                                    key={step.id}
                                    onClick={() => scrollToStep(index)}
                                    className="relative z-10 flex items-center justify-center w-full py-2 outline-none group/step"
                                >
                                    <motion.div
                                        className="absolute right-10 whitespace-nowrap pointer-events-none"
                                        initial={false}
                                        animate={{
                                            opacity: isActive ? 1 : 0.2,
                                            x: isActive ? 0 : 5,
                                            filter: isActive ? "blur(0px)" : "blur(1px)",
                                        }}
                                        transition={{ duration: 0.4 }}
                                    >
                                        <span
                                            className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${isActive
                                                ? "text-[color:var(--text0)]"
                                                : "text-[color:var(--muted0)]"
                                                }`}
                                        >
                                            {step.title}
                                        </span>
                                    </motion.div>

                                    <motion.div
                                        animate={{
                                            scale: isActive ? 1.4 : 1,
                                            backgroundColor:
                                                isActive || isPassed
                                                    ? "var(--accent)"
                                                    : "var(--surface2)",
                                            borderColor: isActive ? "var(--glowFrom)" : "transparent",
                                        }}
                                        className="w-3 h-3 rounded-full border-2 transition-all duration-300 flex items-center justify-center"
                                    >
                                        {isActive && (
                                            <motion.div
                                                layoutId="activeGlow"
                                                className="absolute inset-0 rounded-full bg-[color:var(--glowFrom)] blur-[4px] opacity-60"
                                            />
                                        )}
                                    </motion.div>

                                    <motion.span
                                        animate={{
                                            opacity: isActive ? 1 : 0.2,
                                            x: isActive ? 4 : 0,
                                        }}
                                        className="absolute left-10 text-[10px] font-bold tabular-nums text-[color:var(--muted1)] tracking-widest"
                                    >
                                        {step.id}
                                    </motion.span>
                                </button>
                            );
                        })}

                        {/* Floating Counter */}
                        <div className="absolute -top-16 left-1/2 -translate-x-1/2 flex flex-col items-center">
                            <span className="text-2xl font-black text-[color:var(--text0)] opacity-10 uppercase tracking-tighter leading-none select-none">
                                PHASE
                            </span>
                            <div className="flex items-baseline gap-1 mt-1">
                                <span className="text-xl font-bold text-[color:var(--text0)] tabular-nums">
                                    {String(activeIndex + 1).padStart(2, "0")}
                                </span>
                                <span className="text-xs font-bold text-[color:var(--muted1)]">
                                    /05
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    // --- DESKTOP ---

    return (
        <section
            ref={containerRef}
            className="relative"
            style={{ height: `${STAGE_VH}svh` }}
        >
            <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
                <SectionAccent
                    id="process"
                    className="h-full"
                >
                    <div className="h-full w-full">
                        {PinnedContent}
                    </div>
                </SectionAccent>
            </div>
        </section>
    );
}
