"use client";

import { motion, useScroll, useTransform, useReducedMotion, useSpring } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import SectionAccent from "./ui/SectionAccent";

interface WorkItem {
    id: string;
    title: string;
    description: string;
    tags: string[];
    imageSrc: string;
    href?: string;
}

const workItems: WorkItem[] = [
    {
        id: "1",
        title: "Ground Water Management App",
        description: "Award-winning solution for real-time monitoring and managing groundwater levels.",
        tags: ["UI/UX", "Next.js", "Analytics"],
        imageSrc: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1200",
    },
    {
        id: "2",
        title: "SaaS Onboarding Redesign",
        description: "Optimizing user flows to reach the 'aha' moment faster and drive higher conversion.",
        tags: ["Product Design", "Conversion", "Figma"],
        imageSrc: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200",
    },
    {
        id: "3",
        title: "Live Operational Dashboard",
        description: "Real-time tracking and operational insights for high-frequency delivery systems.",
        tags: ["Web Architecture", "Real-time", "React"],
        imageSrc: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200",
    },
    {
        id: "4",
        title: "Premium E-Commerce Experience",
        description: "High-performance storefront with a focus on cinematic interactions and conversion.",
        tags: ["Web Dev", "E-Commerce", "Motion"],
        imageSrc: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&q=80&w=1200",
    },
];

const WorkCard = ({
    item,
    index,
    progress,
    isLast
}: {
    item: WorkItem;
    index: number;
    progress: any;
    isLast: boolean;
}) => {
    const prefersReducedMotion = useReducedMotion();

    // BEAT CALCULATION:
    // Distribute 4 cards evenly across 0.05 -> 0.93 of scroll range
    const start = 0.05 + index * 0.22;
    const end = start + 0.20;
    const peak = start + 0.10; // Point where card is fully "settled"

    // Card Core Animation (Scrubbed)
    // Last card holds visibility until section end to prevent abrupt exit
    const opacity = useTransform(
        progress,
        isLast
            ? [start - 0.03, start, 0.98, 1.0]
            : [start - 0.03, start, end, end + 0.03],
        [0, 1, 1, 0]
    );
    const y = useTransform(progress, [start - 0.03, start, end], [40, 0, -30]);
    const scale = useTransform(progress, [start - 0.03, start, peak, end], [0.94, 1, 1, 0.97]);
    const blur = useTransform(progress, [start - 0.03, start, peak], ["blur(16px)", "blur(0px)", "blur(0px)"]);

    // Image Specific (Layered Motion)
    const imgScale = useTransform(progress, [start, peak, end], [0.9, 1, 1.06]);
    const imgBlur = useTransform(progress, [start, peak], ["blur(20px)", "blur(0px)"]);

    // Parallax on text items
    const textY = useTransform(progress, [start, peak, end], [15, 0, -10]);

    // Spring for extra smoothness on scrub
    const springConfig = { stiffness: 100, damping: 30, mass: 0.5 };
    const smoothY = useSpring(y, springConfig);
    const smoothScale = useSpring(scale, springConfig);
    const smoothOpacity = useSpring(opacity, springConfig);

    return (
        <motion.div
            style={{
                opacity: smoothOpacity,
                y: prefersReducedMotion ? 0 : smoothY,
                scale: prefersReducedMotion ? 1 : smoothScale,
                filter: prefersReducedMotion ? "none" : blur,
                zIndex: index + 1,
            }}
            className="absolute inset-0 flex flex-col items-center justify-center p-6 pointer-events-none"
        >
            <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center pointer-events-auto">
                {/* Image Section */}
                <div className="relative aspect-[16/10] overflow-hidden rounded-[32px] border border-white/10 bg-white/5 shadow-2xl isolate">
                    {/* Highlight Sweep */}
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />

                    <motion.div
                        style={{
                            scale: prefersReducedMotion ? 1 : imgScale,
                            filter: prefersReducedMotion ? "none" : imgBlur
                        }}
                        className="w-full h-full"
                    >
                        <Image
                            src={item.imageSrc}
                            alt={item.title}
                            fill
                            className="object-cover transition-transform duration-700"
                            sizes="(max-width: 1024px) 100vw, 50vw"
                        />
                    </motion.div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[color:var(--bg1)]/40 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Content Section */}
                <motion.div style={{ y: prefersReducedMotion ? 0 : textY }} className="flex flex-col items-start text-left">
                    <span className="text-label-sm text-white/40 mb-4 block">
                        Project {index + 1}
                    </span>

                    <h3 className="text-[clamp(2.5rem,4vw,3.5rem)] font-black text-white mb-6 tracking-tight leading-[0.9] uppercase">
                        {item.title}
                    </h3>

                    <p className="text-white/70 text-xl leading-relaxed mb-10 font-light max-w-lg">
                        {item.description}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-10">
                        {item.tags.map((tag) => (
                            <span
                                key={tag}
                                className="px-5 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-white/50 font-medium whitespace-nowrap"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>

                    <a
                        href={item.href || "#"}
                        className="inline-flex items-center gap-3 text-sm font-bold text-white uppercase tracking-widest group/link hover:text-[color:var(--accent)] transition-colors"
                    >
                        Explore Case Study
                        <span className="block w-8 h-px bg-white/30 group-hover/link:bg-[color:var(--accent)] transition-transform group-hover/link:translate-x-2" />
                    </a>
                </motion.div>
            </div>
        </motion.div>
    );
};

export default function SelectedWorkCrossSection() {
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    });

    // Header reveal based on progress
    const headerOpacity = useTransform(scrollYProgress, [0, 0.05, 0.95, 1], [1, 1, 0, 0]);
    const headerY = useTransform(scrollYProgress, [0, 0.05, 0.95, 1], [0, 0, -20, -20]);

    return (
        <section id="work" ref={containerRef} className="relative h-[400vh] mt-[-1px] transform-gpu">
            <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center will-change-transform">
                {/* Background Text Shell */}
                <motion.div
                    style={{ opacity: headerOpacity, y: headerY }}
                    className="absolute top-24 left-12 md:left-24 z-0 pointer-events-none"
                >
                    <span className="text-label-sm text-white/20 mb-4 block">Portfolio</span>
                    <h2 className="text-[clamp(4rem,10vw,12rem)] font-black text-white/5 tracking-tighter uppercase leading-[0.8]">
                        Selected<br />Work
                    </h2>
                </motion.div>

                <div className="relative z-10 w-full h-full max-w-[1400px] mx-auto">
                    {workItems.map((item, idx) => (
                        <WorkCard
                            key={item.id}
                            item={item}
                            index={idx}
                            progress={scrollYProgress}
                            isLast={idx === workItems.length - 1}
                        />
                    ))}
                </div>

                {/* Progress Indicator */}
                <div className="absolute right-12 top-1/2 -translate-y-1/2 flex flex-col gap-4">
                    {workItems.map((_, idx) => {
                        const start = 0.05 + idx * 0.22;
                        const end = start + 0.20;

                        return (
                            <ProgressBar
                                key={idx}
                                progress={scrollYProgress}
                                start={start}
                                end={end}
                            />
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

const ProgressBar = ({ progress, start, end }: { progress: any, start: number, end: number }) => {
    const scaleY = useTransform(progress, [start, end], [0, 1]);

    return (
        <div className="relative w-1 h-12 bg-white/10 rounded-full overflow-hidden">
            <motion.div
                style={{
                    scaleY,
                    transformOrigin: "top"
                }}
                className="absolute inset-0 bg-[color:var(--accent)]"
            />
        </div>
    );
};
