"use client";

import { motion } from "framer-motion";
import SkillChip from "./SkillChip";

interface SkillCategoryCardProps {
    name: string;
    tags: string[];
    outcomeStatement: string;
    index: number;
    selectedSkill: string | null;
    onSelectSkill: (name: string) => void;
}

export default function SkillCategoryCard({
    name,
    tags,
    outcomeStatement,
    index,
    selectedSkill,
    onSelectSkill,
}: SkillCategoryCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 30, filter: "blur(6px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: index * 0.15, duration: 0.5, ease: [0.2, 0, 0, 1] }}
            className="relative group h-[min(72vh,720px)] min-w-0"
        >
            <div className="relative h-full flex flex-col p-8 md:p-10 rounded-[var(--r-card)] border border-white/10 bg-white/5 backdrop-blur-xl transition-all duration-500 hover:bg-white/[0.08] hover:border-white/20 group-hover:-translate-y-1 overflow-hidden">

                {/* Visual Accent: Top inner highlight */}
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                {/* Category Header */}
                <div className="shrink-0">
                    <div className="flex items-center gap-4 mb-4">
                        <span className="text-label-sm text-[color:var(--accent-80)]">
                            {name.split(" ").pop()}
                        </span>
                        <div className="flex-1 h-px bg-white/10" />
                        <span className="text-label-sm tabular-nums opacity-60">
                            {tags.length} skills
                        </span>
                    </div>

                    <h3 className="text-2xl md:text-3xl font-bold text-white mb-3 tracking-tighter">
                        {name}
                    </h3>

                    <p className="text-white/60 text-base leading-relaxed mb-6 max-w-lg font-light">
                        {outcomeStatement}
                    </p>
                </div>

                {/* Skills Grid: Scrollable Body */}
                <div className="flex-1 min-h-0 overflow-y-auto pr-2 custom-scrollbar">
                    <div className="flex flex-wrap gap-3 pb-4">
                        {tags.map((tag, tagIndex) => (
                            <SkillChip
                                key={tag}
                                name={tag}
                                index={tagIndex}
                                isSelected={selectedSkill === tag}
                                onSelect={onSelectSkill}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
