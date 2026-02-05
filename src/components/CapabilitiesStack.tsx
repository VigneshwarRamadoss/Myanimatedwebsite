"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { portfolioData } from "@/data/portfolio";

interface CardProps {
    index: number;
    title: string;
    label: string;
    description: string;
    tags: string[];
    progress: any;
    prefersReducedMotion: boolean;
}

const CapabilitiesCard = ({
    index,
    title,
    label,
    description,
    tags,
    progress,
    prefersReducedMotion,
}: CardProps) => {
    // Each card scales down slightly as it moves behind the next one
    // Except the last card (index 3) which stays at 1
    const scales = [0.94, 0.96, 0.98, 1];
    const scale = useTransform(
        progress,
        [0.25 * index, 0.25 * (index + 1)],
        [1, scales[index]]
    );

    // Subtle depth increase: shadow opacity increases as scale decreases
    const shadowOpacity = useTransform(
        progress,
        [0.25 * index, 0.25 * (index + 1)],
        [0.1, 0.35]
    );

    // Micro-parallax for header
    const yHeader = useTransform(
        progress,
        [0.25 * index, 0.25 * (index + 1)],
        [0, prefersReducedMotion ? 0 : 12]
    );

    const stickyTop = 96 + index * 40; // Increasing offset per card

    return (
        <motion.div
            style={{
                scale: prefersReducedMotion ? 1 : scale,
                top: `${stickyTop}px`,
            }}
            className="sticky w-full h-[min(65vh,640px)] rounded-[32px] md:rounded-[40px] border border-white/10 bg-white/5 backdrop-blur-xl shadow-[0_30px_80px_rgba(0,0,0,0.35)] overflow-hidden origin-top"
        >
            {/* Inner Glow/Highlight */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] via-transparent to-transparent pointer-events-none" />

            <div className="flex flex-col h-full p-8 md:p-12">
                <motion.div style={{ y: yHeader }} className="shrink-0">
                    <span className="text-label-sm text-white/40 mb-3 block">{label}</span>
                    <h3 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 tracking-tighter">
                        {title}
                    </h3>
                    <p className="text-white/60 text-lg leading-relaxed max-w-xl mb-8 font-light italic">
                        &quot;{description}&quot;
                    </p>
                </motion.div>

                <div className="flex-1 min-h-0 flex flex-wrap gap-2 items-start content-start">
                    {tags.map((tag) => (
                        <span
                            key={tag}
                            className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-white/60 whitespace-nowrap"
                        >
                            {tag}
                        </span>
                    ))}
                </div>

                {/* Subtle Progress Dot */}
                <div className="mt-8 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[color:var(--accent)]" />
                    <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">
                        0{index + 1}
                    </span>
                </div>
            </div>
        </motion.div>
    );
};

export default function CapabilitiesStack() {
    const containerRef = useRef<HTMLDivElement>(null);
    const prefersReducedMotion = useReducedMotion();

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    });

    const cards = portfolioData.skills.categories.map((cat, idx) => ({
        label: idx === 0 ? "Product Engineering" : idx === 1 ? "Craft & Experience" : "Design & Research",
        title: cat.name,
        description: idx === 0
            ? "Shipping scalable web apps, clean UI systems, and production-ready code."
            : idx === 1
                ? "Crafting fluid, high-end mobile experiences that feel alive and premium."
                : "Designing user-centric flows and high-fidelity prototypes in Figma.",
        tags: cat.tags,
    }));

    return (
        <div ref={containerRef} className="relative min-h-[300vh]">
            <div className="flex flex-col gap-12 py-10">
                {cards.map((card, idx) => (
                    <CapabilitiesCard
                        key={card.title}
                        index={idx}
                        {...card}
                        progress={scrollYProgress}
                        prefersReducedMotion={prefersReducedMotion || false}
                    />
                ))}
            </div>
        </div>
    );
}
