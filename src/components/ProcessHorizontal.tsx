"use client";

import { motion, useScroll, useTransform, useMotionValueEvent, useReducedMotion } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { ArrowRight } from "lucide-react";

const steps = [
    {
        title: "Discovery",
        desc: "Understand goals, users, and what’s blocking conversion.",
        id: "01"
    },
    {
        title: "UX Flows",
        desc: "Map the path to the ‘aha’ moment. Remove friction.",
        id: "02"
    },
    {
        title: "Build",
        desc: "Implement fast, clean, scalable full-stack code.",
        id: "03"
    },
    {
        title: "Ship",
        desc: "Launch with confidence, analytics-ready.",
        id: "04"
    },
    {
        title: "Iterate",
        desc: "Improve onboarding and checkout with real feedback.",
        id: "05"
    }
];

export default function ProcessHorizontal() {
    const containerRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const prefersReducedMotion = useReducedMotion();
    const [activeIndex, setActiveIndex] = useState(0);
    const [isMobile, setIsMobile] = useState(false);

    // Mobile check
    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 1024);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    });

    // Determine active index for wayfinding
    useMotionValueEvent(scrollYProgress, "change", (latest) => {
        const index = Math.round(latest * (steps.length - 1));
        setActiveIndex(Math.min(Math.max(index, 0), steps.length - 1));
    });

    // Horizontal translation
    // We want to move the track so the last card ends up in view
    // A simple approximation: move by -(totalWidth - viewportWidth)
    // But since we want to center focus, we might need fine-tuning.
    // For simplicity and robustness, we'll translate purely by percentage of the track length minus viewport.
    const x = useTransform(scrollYProgress, [0, 1], ["0%", "-85%"]);

    // If mobile or reduced motion, simple stack/grid layout
    if (isMobile || prefersReducedMotion) {
        return (
            <div className="py-24 px-6 md:px-12 max-w-7xl mx-auto border-t border-white/5">
                <div className="mb-16">
                    <span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] mb-2 block">
                        (Process)
                    </span>
                    <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tighter uppercase">
                        How I Work
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-8">
                    {steps.map((step) => (
                        <div
                            key={step.id}
                            className="p-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md"
                        >
                            <div className="flex items-center gap-4 mb-6">
                                <span className="text-xs font-bold text-white/40 uppercase tracking-widest border border-white/10 px-3 py-1 rounded-full">
                                    Step {step.id}
                                </span>
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2">{step.title}</h3>
                            <p className="text-gray-400 leading-relaxed font-light">{step.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <section ref={containerRef} className="relative h-[300vh] bg-[#121212]">
            <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-center">

                {/* Background Visuals */}
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_#121212_100%)] opacity-80" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[120vh] border border-white/[0.02] rounded-[100%] opacity-20 pointer-events-none" />
                </div>

                {/* Header Container */}
                <div className="absolute top-12 left-6 md:left-12 z-20">
                    <span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] mb-2 block">
                        (Process)
                    </span>
                    <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tighter uppercase">
                        How I Work
                    </h2>
                </div>

                {/* Wayfinding Counter */}
                <div className="absolute top-12 right-6 md:right-12 z-20 font-mono text-sm text-white/30">
                    <span className="text-white">{stepId(activeIndex)}</span>
                    <span className="mx-2">/</span>
                    <span>{steps.length.toString().padStart(2, '0')}</span>
                </div>

                {/* Scroll Hint (First Step Only) */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: activeIndex === 0 ? 1 : 0 }}
                    transition={{ duration: 0.5 }}
                    className="absolute bottom-12 left-1/2 -translate-x-1/2 text-[10px] font-bold text-white/20 uppercase tracking-[0.2em] animate-pulse"
                >
                    Scroll to Explore
                </motion.div>

                {/* Horizontal Track */}
                <div ref={trackRef} className="relative flex items-center pl-[10vw] pr-[10vw] w-max">
                    <motion.div style={{ x }} className="flex gap-[5vw] md:gap-[8vw]">
                        {steps.map((step, idx) => (
                            <ProcessCard
                                key={step.id}
                                step={step}
                                index={idx}
                                scrollYProgress={scrollYProgress}
                                total={steps.length}
                            />
                        ))}
                    </motion.div>
                </div>
            </div>
        </section>
    );
}

function ProcessCard({ step, index, scrollYProgress, total }: { step: any, index: number, scrollYProgress: any, total: number }) {
    // Focus logic based on scroll progress
    // We estimate the "active" zone for this card.
    // Total range 0-1.
    // Each card is roughly centered at (index / (total - 1))
    const center = index / (total - 1);
    const range = 1 / total; // Influence range

    const scale = useTransform(scrollYProgress,
        [center - range, center, center + range],
        [0.94, 1, 0.94]
    );

    const opacity = useTransform(scrollYProgress,
        [center - range, center, center + range],
        [0.4, 1, 0.4]
    );

    const borderColor = useTransform(scrollYProgress,
        [center - range * 0.5, center, center + range * 0.5],
        ["rgba(255,255,255,0.05)", "rgba(255,255,255,0.2)", "rgba(255,255,255,0.05)"]
    );

    return (
        <motion.div
            style={{ scale, opacity }}
            className="relative w-[300px] md:w-[400px] flex-shrink-0"
        >
            <motion.div
                style={{ borderColor }}
                className="p-8 md:p-12 rounded-[2rem] bg-white/[0.03] backdrop-blur-xl border border-white/10 transition-colors duration-500"
            >
                <div className="flex items-center justify-between mb-8">
                    <span className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] border border-white/10 px-3 py-1.5 rounded-full">
                        Step {step.id}
                    </span>
                    {/* Visual Dot Accent */}
                    <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
                </div>

                <h3 className="text-3xl font-bold text-white mb-4 tracking-tight">
                    {step.title}
                </h3>

                <p className="text-lg text-gray-400 font-light leading-relaxed">
                    {step.desc}
                </p>

                {/* Index Watermark */}
                <div className="absolute -bottom-6 -right-6 text-[120px] font-black text-white/[0.02] pointer-events-none select-none leading-none">
                    {step.id}
                </div>
            </motion.div>
        </motion.div>
    );
}

function stepId(index: number) {
    return String(index + 1).padStart(2, '0');
}
