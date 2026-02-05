"use client";

import {
    motion,
    useScroll,
    useTransform,
    useReducedMotion,
    useSpring,
    useMotionValueEvent,
    MotionValue,
    useInView,
} from "framer-motion";
import { useRef, useState, useMemo } from "react";
import Image from "next/image";
import { LineReveal, TextReveal } from "./ui/TextReveal";
import SectionAccent from "./ui/SectionAccent";

export default function About() {
    const prefersReducedMotion = useReducedMotion();

    // ✅ IMPORTANT: attach scroll target to a real DOM node (not SectionAccent unless it forwards ref)
    const targetRef = useRef<HTMLDivElement>(null);

    const { scrollYProgress } = useScroll({
        target: targetRef,
        // ✅ stable scroll mapping for long sections
        offset: ["start end", "end start"],
    });

    const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.8 });

    // ✅ boolean step index (updates only when crossing boundaries)
    const [activeStep, setActiveStep] = useState(0);
    useMotionValueEvent(p, "change", (v) => {
        if (prefersReducedMotion) return;

        const next =
            v < 0.34 ? 0 :
                v < 0.67 ? 1 :
                    2;

        setActiveStep((prev) => (prev === next ? prev : next));
    });

    // ✅ zone motion values (still smooth), but reveals use boolean `activeStep`
    const focus1 = useTransform(p, [0.06, 0.14, 0.30, 0.38], [0, 1, 1, 0]);
    const y1 = useTransform(p, [0.06, 0.14, 0.30, 0.38], [24, 0, 0, -24]);

    const focus2 = useTransform(p, [0.32, 0.40, 0.58, 0.66], [0, 1, 1, 0]);
    const y2 = useTransform(p, [0.32, 0.40, 0.58, 0.66], [24, 0, 0, -24]);

    const focus3 = useTransform(p, [0.60, 0.68, 0.88, 0.96], [0, 1, 1, 0]);
    const y3 = useTransform(p, [0.60, 0.68, 0.88, 0.96], [24, 0, 0, -24]);

    // ✅ background parallax (small)
    const yBg = useTransform(p, [0, 1], ["0%", "4%"]);
    const yMid = useTransform(p, [0, 1], ["0%", "8%"]);
    const yFg = useTransform(p, [0, 1], ["0%", "12%"]);

    const steps = useMemo(
        () => [
            {
                title: "Vision",
                lines: [
                    "Make the product feel inevitable.",
                    "When users land, they shouldn’t hesitate — they should move.",
                    "I design flows that reach the 'aha' moment fast.",
                ],
                focus: focus1,
                y: y1,
            },
            {
                title: "Goal",
                lines: [
                    "Fix the moments that decide revenue.",
                    "Onboarding and checkout are where users convert — or leave.",
                    "I remove friction so more users finish.",
                ],
                focus: focus2,
                y: y2,
            },
            {
                title: "Craft",
                lines: [
                    "Ship end-to-end solutions.",
                    "Not just screens — full-stack systems that work.",
                    "Clean UI systems + production code that scales.",
                ],
                focus: focus3,
                y: y3,
            },
        ],
        [focus1, y1, focus2, y2, focus3, y3]
    );

    return (
        <SectionAccent id="about" className="min-h-screen border-t border-[color:var(--border0)] relative overflow-hidden">
            <div ref={targetRef} className="relative min-h-screen">
                {/* Background */}
                <div className="absolute inset-0 pointer-events-none z-0">
                    <motion.div style={{ y: prefersReducedMotion ? 0 : yBg }} className="absolute inset-x-0 -top-20 bottom-0 opacity-20 grayscale blur-[2px] will-change-transform">
                        <Image src="/about/mountain-layers.png" alt="Background" fill className="object-cover object-top" priority />
                    </motion.div>

                    <motion.div
                        style={{
                            y: prefersReducedMotion ? 0 : yMid,
                            maskImage: "linear-gradient(to bottom, transparent, black 30%, black 70%, transparent)",
                            WebkitMaskImage: "linear-gradient(to bottom, transparent, black 30%, black 70%, transparent)",
                        } as any}
                        className="absolute inset-x-0 -top-20 bottom-0 opacity-30 will-change-transform"
                    >
                        <Image src="/about/mountain-layers.png" alt="Midground" fill className="object-cover" />
                    </motion.div>

                    <motion.div
                        style={{
                            y: prefersReducedMotion ? 0 : yFg,
                            maskImage: "linear-gradient(to top, black 50%, transparent 95%)",
                            WebkitMaskImage: "linear-gradient(to top, black 50%, transparent 95%)",
                        } as any}
                        className="absolute inset-x-0 -top-20 bottom-0 opacity-40 will-change-transform"
                    >
                        <Image src="/about/mountain-layers.png" alt="Foreground" fill className="object-cover object-bottom contrast-125" />
                    </motion.div>

                    {/* ✅ keep scrim stable so text never disappears */}
                    <div className="absolute inset-0 bg-gradient-to-b from-[color:var(--bg1)] via-[color:var(--bg1-60)] to-[color:var(--bg1)] z-10" />
                </div>

                {/* Content */}
                <div className="section-py container-px relative z-20 max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 md:gap-24">
                        {/* Title Zone: Expanded to col-span-4 to prevent overlap */}
                        <div className="lg:col-span-4 relative z-30 overflow-visible">
                            <div className="sticky top-32 lg:pr-12">
                                <TextReveal isActive={true} variant="fade" className="overflow-visible">
                                    <h2 className="text-[clamp(3rem,8vw,6rem)] font-black text-[color:var(--text0)] tracking-tighter uppercase leading-[1] py-4 flex flex-col items-start translate-x-[-0.05em]">
                                        <span className="block">About</span>
                                        <span className="block opacity-40 -mt-2">Us</span>
                                    </h2>
                                </TextReveal>
                            </div>
                        </div>

                        {/* Content Zone: Expanded to col-span-7 (4+7+1 gutter) for a cleaner editorial flow */}
                        <div className="lg:col-span-7 lg:col-start-6 space-y-40 md:space-y-56">
                            {steps.map((step, idx) => (
                                <StoryStepBlock
                                    key={idx}
                                    step={step}
                                    idx={idx}
                                    // ✅ boolean isActive drives LineReveal correctly
                                    isActive={prefersReducedMotion ? true : activeStep === idx}
                                />
                            ))}

                            <FooterTextReveal />
                        </div>
                    </div>
                </div>
            </div>
        </SectionAccent>
    );
}

function StoryStepBlock({ step, idx, isActive }: { step: any; idx: number; isActive: boolean }) {
    const prefersReducedMotion = useReducedMotion();

    return (
        <motion.div
            style={{
                opacity: prefersReducedMotion ? 1 : step.focus,
                y: prefersReducedMotion ? 0 : step.y,
            }}
            className="group will-change-transform"
        >
            <div className="flex items-center gap-4 mb-8">
                <span className="text-label-sm tabular-nums text-[color:var(--accent)] font-medium">0{idx + 1}</span>
                <div className="h-px flex-1 bg-white/10" />
                <h3 className="text-label-md text-[color:var(--text0)] tracking-widest uppercase opacity-60">{step.title}</h3>
            </div>

            <div className="max-w-2xl">
                <LineReveal
                    lines={step.lines}
                    isActive={isActive}   // ✅ fixed
                    baseDelay={0.05}
                    stagger={0.08}
                    className="text-2xl md:text-3xl lg:text-4xl font-light text-[color:var(--text1)] leading-snug tracking-tight space-y-4"
                />
            </div>
        </motion.div>
    );
}

function FooterTextReveal() {
    const ref = useRef(null);
    const isInView = useInView(ref, { margin: "0px 0px -10% 0px", amount: 0.6, once: true });

    return (
        <div ref={ref} className="mt-12">
            <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={isInView ? { opacity: 0.5, y: 0 } : {}}
                transition={{ duration: 0.6 }}
                className="text-label-sm italic lowercase"
            >
                Offline: hiking, chasing good light, making tea, overthinking.
            </motion.p>
        </div>
    );
}

