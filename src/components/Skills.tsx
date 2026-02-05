"use client";

import { motion } from "framer-motion";
import { portfolioData } from "@/data/portfolio";
import SectionAccent from "./ui/SectionAccent";
import CapabilitiesStack from "./CapabilitiesStack";

export default function Skills() {
    return (
        <SectionAccent id="skills" className="border-t border-[color:var(--border0)] relative isolate">
            <div className="pt-[var(--section-y)] pb-[var(--section-y)] container-px relative z-10 max-w-[1200px] mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-16 lg:gap-24 items-start">

                    {/* LEFT COLUMN: Sticky Narrative */}
                    <div className="relative z-10 min-w-0 md:sticky md:top-32 md:self-start">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5 }}
                            className="flex flex-col items-start"
                        >
                            {/* Micro Label */}
                            <span className="text-label-sm mb-6 block">
                                Capabilities
                            </span>

                            {/* Headline: Clamp-based sizing for premium editorial look */}
                            <h2 className="text-[clamp(3rem,6vw,5.5rem)] font-bold text-[color:var(--text0)] mb-8 tracking-tighter uppercase leading-[0.9] max-w-[12ch] break-words">
                                Skills &<br />Toolbox
                            </h2>

                            {/* Subcopy */}
                            <p className="text-[color:var(--muted0)] text-lg leading-relaxed mb-10 max-w-sm font-light">
                                {portfolioData.skills.emphasis}
                            </p>

                            {/* Micro Status Indicators */}
                            <div className="flex flex-col gap-4 mt-auto">
                                <div className="flex items-center gap-3">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--accent)] animate-pulse" />
                                    <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                                        Engineering & Design
                                    </span>
                                </div>
                                <div className="flex items-center gap-3 opacity-40">
                                    <div className="w-8 h-px bg-white/20" />
                                    <span className="text-[10px] font-bold text-white uppercase tracking-widest">
                                        Scroll to stack
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* RIGHT COLUMN: Stacking Cards */}
                    <div className="relative z-20 min-w-0">
                        <CapabilitiesStack />
                    </div>
                </div>
            </div>
        </SectionAccent>
    );
}
