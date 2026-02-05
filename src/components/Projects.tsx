"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Award, Layers, Zap } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import WorkSpiral3D from "./WorkSpiral3D";
import { useEffect, useState } from "react";
import SectionAccent from "./ui/SectionAccent";

export default function Projects() {
    const { featured, list } = portfolioData.projects;
    const prefersReducedMotion = useReducedMotion();
    const [isTouch, setIsTouch] = useState(false);

    useEffect(() => {
        const checkTouch = () => {
            const hasTouch = (('ontouchstart' in window) || (navigator.maxTouchPoints > 0));
            setIsTouch(hasTouch || window.innerWidth < 1024);
        };
        checkTouch();
        window.addEventListener("resize", checkTouch);
        return () => window.removeEventListener("resize", checkTouch);
    }, []);

    const show3D = !isTouch && !prefersReducedMotion;

    return (
        <SectionAccent id="work">
            {/* Heading & Featured (Contained) */}
            <div className="section-py-compact container-px max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mb-14"
                >
                    <span className="text-label-md mb-4 block">
                        Selected Work
                    </span>
                    <h2 className="text-5xl md:text-7xl font-bold text-[color:var(--text0)] tracking-tighter leading-none">
                        Featured & <br /> Experiments
                    </h2>
                </motion.div>

                {/* Featured Project Hero Card */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mb-12 relative group cursor-pointer button-press-scale focus-ring rounded-[var(--r-card)]"
                >
                    <div className="relative p-10 md:p-16 rounded-[var(--r-card)] border border-[color:var(--border0)] bg-[color:var(--surface0)] overflow-hidden transition-all duration-700 hover:bg-[color:var(--surface1)] hover:border-[color:var(--border1)] hover:-translate-y-1">

                        {/* PREMIUM BACKGROUND: Deep Space Gradient & Grain */}
                        <div className="absolute inset-0 bg-gradient-to-br from-[color:var(--accent-5)] via-transparent to-transparent opacity-60 pointer-events-none" />
                        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none"
                            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}
                        />

                        {/* Interactive Glow Top-Edge */}
                        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-[color:var(--accent-40)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                        <div className="absolute -top-1/4 -right-1/4 w-[800px] h-[800px] bg-[color:var(--accent-15)] rounded-full blur-[160px] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />

                        {/* Content Grid */}
                        <div className="relative z-10 max-w-5xl">
                            {/* Microheader Row with Flicker Reveal */}
                            <div className="flex flex-wrap items-center gap-4 mb-12">
                                <motion.span
                                    initial={{ opacity: 0 }}
                                    whileInView={{ opacity: [0, 1, 0.4, 1, 0.8, 1] }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.8, times: [0, 0.1, 0.2, 0.3, 0.4, 0.5], delay: 0.4 }}
                                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-[var(--r-chip)] bg-[color:var(--accent-10)] border border-[color:var(--accent-30)] text-label-sm !text-[color:var(--accent)] shadow-lg shadow-[color:var(--accent-10)]"
                                >
                                    <Award size={12} className="text-[color:var(--accent)]" /> Featured Case Study
                                </motion.span>
                                <div className="h-px w-8 bg-[color:var(--border0)] hidden md:block" />
                                <span className="text-label-md !lowercase !font-medium opacity-60">
                                    Mobile App · Architecture · 2024
                                </span>
                            </div>

                            {/* Title & Subtitle */}
                            <div className="mb-14">
                                <h3 className="text-5xl md:text-7xl font-bold text-[color:var(--text0)] mb-6 tracking-tight leading-[1] group-hover:text-white transition-colors">
                                    {featured.title}
                                </h3>
                                <p className="text-xl md:text-2xl text-[color:var(--text1)] font-light leading-snug max-w-3xl group-hover:text-gray-200 transition-colors">
                                    {featured.subtitle}
                                </p>
                            </div>

                            {/* Story Blocks (Role & Outcome) */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 mb-10 border-t border-[color:var(--border0)] pt-10">
                                <div>
                                    <div className="flex items-center gap-2 mb-3">
                                        <Layers size={14} className="text-[color:var(--muted1)]" />
                                        <h4 className="text-label-sm">The Role</h4>
                                    </div>
                                    <p className="text-[color:var(--text1)] text-base leading-relaxed font-light">
                                        {featured.role}
                                    </p>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 mb-3">
                                        <Zap size={14} className="text-[color:var(--muted1)]" />
                                        <h4 className="text-[10px] font-bold text-[color:var(--muted1)] uppercase tracking-[0.2em]">The Outcome</h4>
                                    </div>
                                    <p className="text-[color:var(--text1)] text-base leading-relaxed font-light">
                                        {featured.context}
                                    </p>
                                </div>
                            </div>

                            {/* Tags & CTA Row */}
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                                <div className="flex flex-wrap gap-2">
                                    {featured.tags.map(tag => (
                                        <span key={tag} className="px-4 py-1.5 rounded-full border border-[color:var(--border0)] bg-[color:var(--surface0)] text-xs text-[color:var(--muted0)] font-medium hover:bg-[color:var(--surface1)] hover:text-[color:var(--text0)] hover:border-[color:var(--border1)] transition-all cursor-default">
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                {/* Enhanced CTA */}
                                <div className="flex flex-col items-end gap-2">
                                    <span className="text-[10px] font-bold text-[color:var(--muted0)] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                                        View Case Study
                                    </span>
                                    <div className="w-14 h-14 md:w-16 md:h-16 rounded-full border border-[color:var(--border0)] bg-[color:var(--surface1)] flex items-center justify-center group-hover:bg-[color:var(--text0)] group-hover:border-[color:var(--text0)] transition-all duration-500 shadow-xl group-hover:scale-110 group-hover:shadow-[color:var(--glowFrom)]">
                                        <ArrowUpRight className="text-[color:var(--muted0)] w-5 h-5 md:w-6 md:h-6 group-hover:text-[color:var(--bg1)] transition-all duration-500 group-hover:rotate-45 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Other Projects - Guided 3D Gallery (conditional) */}
            {show3D ? (
                <div className="relative w-full">
                    {/* Cinematic Stage Wrapper */}
                    <div className="relative w-full">
                        <div className="container-px max-w-7xl mx-auto mb-8 flex items-end justify-between">
                            <h4 className="text-[10px] font-bold text-[color:var(--muted1)] uppercase tracking-[0.4em]">Other Ventures</h4>
                            {/* Wayfinding hint */}
                            <div className="hidden md:flex items-center gap-2 text-[10px] font-bold text-[color:var(--muted1)] uppercase tracking-[0.2em] animate-pulse">
                                Scroll / Keys <ArrowUpRight size={10} className="rotate-45" />
                            </div>
                        </div>

                        {/* The 3D Spiral Component */}
                        <WorkSpiral3D projects={list} />
                    </div>
                </div>
            ) : (
                <div className="container-px max-w-7xl mx-auto pb-20">
                    <div className="flex items-center justify-between mb-12 border-b border-[color:var(--border0)] pb-4">
                        <h4 className="text-[10px] font-bold text-[color:var(--muted1)] uppercase tracking-[0.4em]">Other Ventures</h4>
                        <span className="text-[10px] font-bold text-[color:var(--muted1)] uppercase tracking-widest">
                            {list.length} PROJECTS
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        {list.map((project, index) => (
                            <motion.div
                                key={project.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.05 }}
                                className="group p-8 md:p-10 rounded-[2rem] border border-[color:var(--border0)] bg-[color:var(--surface0)] hover:bg-[color:var(--surface1)] hover:border-[color:var(--border1)] transition-all duration-300"
                            >
                                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-4 mb-4">
                                            <span className="text-xs font-bold text-[color:var(--accent-80)] w-8">
                                                {String(index + 1).padStart(2, '0')}
                                            </span>
                                            <h4 className="text-2xl font-bold text-[color:var(--text0)] group-hover:text-[color:var(--accent)] transition-colors">
                                                {project.title}
                                            </h4>
                                        </div>
                                        <p className="text-[color:var(--text1)] text-base leading-relaxed mb-6 font-light max-w-xl pl-12">
                                            {project.description}
                                        </p>
                                        <div className="flex flex-wrap gap-2 pl-12">
                                            {project.tags.map(tag => (
                                                <span key={tag} className="text-[10px] font-bold text-[color:var(--muted1)] border border-[color:var(--border0)] px-3 py-1 rounded-full uppercase">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="md:self-center pl-12 md:pl-0">
                                        <div className="w-10 h-10 rounded-full border border-[color:var(--border0)] flex items-center justify-center text-[color:var(--muted1)] group-hover:bg-[color:var(--text0)] group-hover:text-[color:var(--bg1)] group-hover:border-[color:var(--text0)] transition-all duration-300">
                                            <ArrowUpRight size={18} />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}
        </SectionAccent>
    );
}
