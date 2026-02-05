"use client";

import { motion } from "framer-motion";
import { portfolioData } from "@/data/portfolio";
import { ArrowRight, Mail } from "lucide-react";

export default function Intro() {
    const { personal, homeDetail } = portfolioData;

    const scrollTo = (id: string) => {
        const section = document.getElementById(id);
        if (section) {
            const offset = 80;
            const top = section.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top, behavior: "smooth" });
        }
    };

    return (
        <section id="intro" className="relative z-20 bg-[color:var(--bg1)] pt-32 pb-20 px-6 md:px-12 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight tracking-tight">
                        {personal.headline}
                    </h2>
                    <p className="text-xl text-gray-400 font-light leading-relaxed mb-8 max-w-xl">
                        {personal.subheadline}
                    </p>

                    <div className="flex flex-wrap gap-4 mb-12">
                        <button
                            onClick={() => scrollTo("work")}
                            className="px-8 py-4 bg-white text-black font-black rounded-full hover:bg-[color:var(--accent)] hover:text-white transition-all flex items-center gap-2 button-press-scale focus-ring"
                        >
                            {homeDetail.ctas.primary} <ArrowRight size={20} />
                        </button>
                        <button
                            onClick={() => scrollTo("contact")}
                            className="px-8 py-4 border border-[color:var(--border0)] text-[color:var(--text0)] font-medium rounded-full hover:bg-[color:var(--surface1)] transition-all flex items-center gap-2 button-press-scale focus-ring"
                        >
                            {homeDetail.ctas.secondary} <Mail size={20} />
                        </button>
                    </div>

                    <div className="space-y-3 mb-10">
                        {homeDetail.bullets.map((bullet, idx) => (
                            <div key={idx} className="flex items-center gap-3 text-[color:var(--text1)]">
                                <div className="w-1.5 h-1.5 rounded-full bg-[color:var(--accent)]" />
                                <span>{bullet}</span>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-3 gap-8 py-8 border-t border-[color:var(--border0)]">
                        {homeDetail.stats.map((stat, idx) => (
                            <div key={idx}>
                                <div className="text-3xl font-bold text-[color:var(--text0)] mb-1 tracking-tighter">{stat.value}</div>
                                <div className="text-label-sm">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                    className="relative flex justify-center lg:justify-end"
                >
                    {/* Placeholder Portrait */}
                    <div className="relative w-80 h-80 md:w-96 md:h-96 rounded-full overflow-hidden border-4 border-white/5 bg-neutral-900">
                        {/* Fallback pattern or image */}
                        <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 to-black flex items-center justify-center">
                            <span className="text-neutral-700 text-6xl font-bold opacity-20">VR</span>
                        </div>
                        {/* If we had an actual image: <Image src={personal.avatar} fill className="object-cover" /> */}
                    </div>

                    {/* Decorative elements */}
                    <div className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-blue-500/10 blur-[100px] rounded-full" />
                </motion.div>
            </div>
        </section>
    );
}
