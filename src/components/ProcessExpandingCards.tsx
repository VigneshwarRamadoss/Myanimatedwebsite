"use client";

import {
    motion,
    useScroll,
    useSpring,
    useTransform,
    useMotionValueEvent,
    useReducedMotion,
} from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";

const steps = [
    { id: "01", title: "Discovery", description: "Understand goals, users, and what's blocking conversion." },
    { id: "02", title: "UX Flows", description: "Map the path to the 'aha' moment. Remove friction." },
    { id: "03", title: "Build", description: "Implement fast, clean, scalable full-stack code." },
    { id: "04", title: "Ship", description: "Launch with confidence, analytics-ready." },
    { id: "05", title: "Iterate", description: "Improve onboarding and checkout with real feedback." },
];

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export default function ProcessExpandingCards() {
    const containerRef = useRef<HTMLDivElement>(null);
    const prefersReducedMotion = useReducedMotion();

    const [isMobile, setIsMobile] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);

    // --- tune ---
    const STAGE_VH = 260;
    const CARD_W = 360; // base card width
    const GAP = 22;
    const FOCUS_SCALE_X = 1.85; // "expansion" feel
    const FOCUS_SCALE = 1.03; // subtle overall scale
    const HERO_OFFSET = 120; // keeps focus card in left-center (px)

    useEffect(() => {
        const mq = window.matchMedia("(max-width: 1023px)");
        const update = () => setIsMobile(mq.matches);
        update();
        mq.addEventListener?.("change", update);
        return () => mq.removeEventListener?.("change", update);
    }, []);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        // IMPORTANT: end/start gives a nicer "timeline" feel in sticky sections
        offset: ["start start", "end start"],
    });

    // smooth the scroll → segment progression
    const segment = useSpring(
        useTransform(scrollYProgress, [0, 1], [0, steps.length - 1]),
        { stiffness: 140, damping: 30, mass: 0.8 }
    );

    // Update active index ONLY when integer changes
    useMotionValueEvent(segment, "change", (v) => {
        const idx = clamp(Math.round(v), 0, steps.length - 1);
        setActiveIndex((prev) => (prev === idx ? prev : idx));
    });

    // Track camera: translate so focused card stays in a consistent hero zone
    const stepSize = CARD_W + GAP;
    const trackX = useTransform(segment, (v) => {
        // move left as we progress
        return -(v * stepSize) + HERO_OFFSET;
    });

    // Mobile + reduced motion fallback (stable)
    if (isMobile || prefersReducedMotion) {
        return (
            <div className="py-24 px-6 md:px-12 max-w-7xl mx-auto border-t border-white/5">
                <div className="mb-16">
                    <span className="text-xs font-bold text-white/30 uppercase tracking-[0.2em] mb-2 block">(Process)</span>
                    <h2 className="text-5xl md:text-7xl font-bold text-white tracking-tighter uppercase">How I Work</h2>
                </div>

                <div className="flex flex-col gap-8">
                    {steps.map((step) => (
                        <div
                            key={step.id}
                            className="p-10 rounded-[2.5rem] border border-white/10 bg-white/[0.03]"
                        >
                            <span className="inline-block px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-[10px] font-bold text-white/40 uppercase tracking-widest mb-6">
                                STEP {step.id}
                            </span>
                            <h3 className="text-3xl font-bold text-white mb-4 tracking-tight">{step.title}</h3>
                            <p className="text-xl text-gray-400 font-light leading-relaxed">{step.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <section ref={containerRef} className={`relative bg-[#121212] h-[${STAGE_VH}vh]`}>
            <div className="sticky top-0 h-screen w-full flex flex-col justify-center overflow-hidden">
                {/* Stage grounding (cheap) */}
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.04)_0%,transparent_70%)]" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,transparent_15%,#121212_75%)] opacity-70" />
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(18,18,18,0.9)_0%,rgba(18,18,18,0.45)_35%,rgba(18,18,18,0.9)_100%)] opacity-70" />
                </div>

                {/* Header */}
                <div className="absolute top-16 left-12 md:left-24 z-20">
                    <span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.3em] mb-3 block">
                        (Process)
                    </span>
                    <h2 className="text-6xl md:text-8xl font-bold text-white tracking-tighter uppercase leading-none">
                        How I Work
                    </h2>
                </div>

                {/* Counter */}
                <div className="absolute top-20 right-12 md:right-24 z-20 flex flex-col items-end">
                    <div className="flex items-baseline gap-2">
                        <span className="text-5xl font-black text-white">
                            {String(activeIndex + 1).padStart(2, "0")}
                        </span>
                        <span className="text-xl font-bold text-white/10">/</span>
                        <span className="text-xl font-bold text-white/20">05</span>
                    </div>
                    <div className="flex gap-1.5 mt-4">
                        {steps.map((_, i) => (
                            <div
                                key={i}
                                className={`h-1 rounded-full transition-all duration-500 ${i === activeIndex ? "w-6 bg-white" : "w-1.5 bg-white/10"
                                    }`}
                            />
                        ))}
                    </div>
                </div>

                {/* Cards Track */}
                <div className="relative w-full px-12 md:px-24">
                    <motion.div
                        style={{ x: trackX, willChange: "transform" }}
                        className="flex items-center gap-[22px]"
                    >
                        {steps.map((step, i) => (
                            <ProcessCard
                                key={step.id}
                                step={step}
                                index={i}
                                segment={segment}
                                cardW={CARD_W}
                                focusScaleX={FOCUS_SCALE_X}
                                focusScale={FOCUS_SCALE}
                            />
                        ))}
                    </motion.div>
                </div>

                {/* Hint */}
                <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-[10px] font-bold text-white/20 uppercase tracking-[0.2em] pointer-events-none">
                    {activeIndex === 0 ? <span className="animate-pulse">Scroll to Advance</span> : null}
                </div>
            </div>
        </section>
    );
}

function ProcessCard({
    step,
    index,
    segment,
    cardW,
    focusScaleX,
    focusScale,
}: {
    step: typeof steps[number];
    index: number;
    segment: any;
    cardW: number;
    focusScaleX: number;
    focusScale: number;
}) {
    // distance-based focus weight (0..1)
    const distance = useTransform(segment, (v: number) => Math.abs(v - index));
    const focus = useTransform(distance, (d: number) => clamp(1 - d, 0, 1));

    // "fake expand" via transforms (GPU friendly)
    const scaleX = useTransform(focus, (f: number) => 1 + (focusScaleX - 1) * f);
    const scale = useTransform(focus, (f: number) => 1 + (focusScale - 1) * f);
    const opacity = useTransform(focus, (f: number) => 0.22 + 0.78 * f);
    const y = useTransform(focus, (f: number) => (1 - f) * 10);

    // subtle styling intensity
    const borderAlpha = useTransform(focus, (f: number) => 0.06 + 0.18 * f);
    const glowAlpha = useTransform(focus, (f: number) => 0.0 + 0.16 * f);

    const zIndex = useTransform(focus, (f: number) => 10 + Math.round(f * 20));

    // Keep description always mounted (no AnimatePresence churn)
    const descOpacity = useTransform(focus, (f: number) => clamp((f - 0.15) / 0.85, 0, 1));
    const descY = useTransform(focus, (f: number) => 10 * (1 - f));

    return (
        <motion.div
            style={{
                width: cardW,
                opacity,
                y,
                scaleX,
                scale,
                zIndex,
                transformOrigin: "left center",
                willChange: "transform, opacity",
            }}
            className="relative h-[55vh] rounded-[2.5rem] border overflow-hidden"
        >
            {/* border + glow as overlays (cheap) */}
            <motion.div
                style={{ opacity: borderAlpha }}
                className="absolute inset-0 rounded-[2.5rem] border border-white pointer-events-none"
            />
            <motion.div
                style={{ opacity: glowAlpha }}
                className="absolute -inset-8 rounded-[3rem] bg-[radial-gradient(circle_at_30%_25%,rgba(139,92,246,0.28)_0%,transparent_60%)] pointer-events-none"
            />

            {/* card surface (avoid heavy backdrop-blur on moving element) */}
            <div className="absolute inset-0 rounded-[2.5rem] bg-white/[0.03]" />
            <div className="absolute inset-0 rounded-[2.5rem] bg-[linear-gradient(to_bottom,rgba(255,255,255,0.06),rgba(255,255,255,0.01))] opacity-60" />

            <div className="relative p-10 h-full flex flex-col">
                {/* pill */}
                <div className="mb-auto">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5">
                        <span className="text-[10px] font-black text-white/70 uppercase tracking-widest">STEP {step.id}</span>
                    </div>
                </div>

                <div className="mt-auto">
                    {/* Keep title size stable; use opacity/weight instead of font-size jumps */}
                    <h3 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-4">
                        {step.title}
                    </h3>

                    <motion.p
                        style={{ opacity: descOpacity, y: descY }}
                        className="text-lg md:text-xl text-gray-400 font-light leading-relaxed max-w-sm"
                    >
                        {step.description}
                    </motion.p>
                </div>

                {/* accent */}
                <motion.div
                    style={{ opacity: glowAlpha }}
                    className="absolute bottom-10 right-10 w-2 h-2 rounded-full bg-purple-400"
                />
            </div>
        </motion.div>
    );
}
