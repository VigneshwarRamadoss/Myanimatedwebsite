"use client";

import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { portfolioData } from "@/data/portfolio";
import { Layout, Code, Smartphone } from "lucide-react";
import SectionAccent from "./ui/SectionAccent";

export default function Services() {
    const sectionRef = useRef<HTMLElement>(null);
    const prefersReducedMotion = useReducedMotion();

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start end", "end start"],
    });

    const icons = {
        layout: Layout,
        code: Code,
        smartphone: Smartphone
    };

    return (
        <SectionAccent ref={sectionRef} id="services" className="border-t border-[color:var(--border0)]">
            <div className="section-py-compact container-px max-w-7xl mx-auto">
                <motion.div className="mb-14">
                    <h2 className="text-4xl font-bold text-[color:var(--text0)] mb-4 tracking-tighter">Services</h2>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {portfolioData.services.map((service, index) => (
                        <ServiceCard
                            key={service.title}
                            service={service}
                            index={index}
                            progress={scrollYProgress}
                            Icon={icons[service.icon as keyof typeof icons] || Code}
                        />
                    ))}
                </div>
            </div>
        </SectionAccent>
    );
}

function ServiceCard({ service, index, progress, Icon }: any) {
    const prefersReducedMotion = useReducedMotion();

    // Staggered scroll-linked reveals
    const start = 0.15 + index * 0.08;
    const end = start + 0.25;

    const opacity = useTransform(progress, [start, start + 0.1], [0, 1]);
    const y = useTransform(progress, [start, start + 0.15], [30, 0]);
    const scale = useTransform(progress, [start, start + 0.1], [0.95, 1]);

    return (
        <motion.div
            style={{
                opacity: prefersReducedMotion ? 1 : opacity,
                y: prefersReducedMotion ? 0 : y,
                scale: prefersReducedMotion ? 1 : scale,
            }}
            tabIndex={0}
            role="button"
            className="p-8 rounded-[var(--r-card)] border border-[color:var(--border0)] bg-[color:var(--surface0)] hover:border-[color:var(--border1)] hover:bg-[color:var(--surface1)] hover:-translate-y-1 transition-all group button-press-scale focus-ring will-change-transform"
        >
            <div className="mb-6 w-12 h-12 rounded-full bg-[color:var(--surface1)] flex items-center justify-center text-[color:var(--accent)] group-hover:bg-[color:var(--accent)] group-hover:text-[color:var(--bg1)] transition-all">
                <Icon size={24} />
            </div>
            <h3 className="text-xl font-bold text-[color:var(--text0)] mb-4">{service.title}</h3>
            <p className="text-[color:var(--muted0)] font-light leading-relaxed">
                {service.description}
            </p>
        </motion.div>
    );
}
