"use client";

import { motion } from "framer-motion";
import { useState } from "react";

interface SkillChipProps {
    name: string;
    onSelect: (name: string) => void;
    isSelected?: boolean;
    index: number;
}

export default function SkillChip({ name, onSelect, isSelected, index }: SkillChipProps) {
    const [isPressed, setIsPressed] = useState(false);

    return (
        <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03, duration: 0.3 }}
            onClick={() => onSelect(name)}
            onMouseDown={() => setIsPressed(true)}
            onMouseUp={() => setIsPressed(false)}
            onMouseLeave={() => setIsPressed(false)}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
                relative px-5 py-2.5 rounded-[var(--r-chip)] text-sm font-medium
                border transition-all duration-300 outline-none focus-ring
                ${isSelected
                    ? "bg-[color:var(--accent-20)] border-[color:var(--accent-40)] text-[color:var(--accent)] shadow-lg shadow-[color:var(--glowFrom)]"
                    : "bg-[color:var(--surface0)] border-[color:var(--border0)] text-[color:var(--muted0)] hover:bg-[color:var(--surface1)] hover:border-[color:var(--border1)] hover:text-[color:var(--text0)] hover:shadow-xl hover:shadow-[color:var(--glowFrom)]"
                }
            `}
        >
            {/* Glow effect on hover */}
            <span className="absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-[color:var(--accent-10)] to-transparent opacity-0 hover:opacity-100 transition-opacity pointer-events-none" />

            <span className="relative z-10 flex items-center gap-2">
                {name}
                {isSelected && (
                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-1.5 h-1.5 rounded-full bg-[color:var(--accent)]"
                    />
                )}
            </span>
        </motion.button>
    );
}
