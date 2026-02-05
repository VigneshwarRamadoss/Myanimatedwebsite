"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

// Skill metadata (can be extended with real data)
const skillMeta: Record<string, { usedFor: string; oftenWith: string[] }> = {
    "Next.js": { usedFor: "Building production-grade React apps with SSR/SSG", oftenWith: ["React", "TypeScript", "Tailwind CSS"] },
    "React": { usedFor: "Creating interactive, component-based UIs", oftenWith: ["TypeScript", "Next.js", "Redux"] },
    "TypeScript": { usedFor: "Adding type safety to JavaScript projects", oftenWith: ["React", "Node.js", "Next.js"] },
    "Tailwind CSS": { usedFor: "Rapid utility-first styling and design systems", oftenWith: ["React", "Next.js", "Figma"] },
    "Node.js": { usedFor: "Server-side JavaScript and API development", oftenWith: ["Express", "TypeScript", "MongoDB"] },
    "React Native": { usedFor: "Cross-platform mobile app development", oftenWith: ["TypeScript", "Expo", "Redux"] },
    "Flutter": { usedFor: "Building beautiful native apps from a single codebase", oftenWith: ["Dart", "Firebase", "Figma"] },
    "Android": { usedFor: "Native Android application development", oftenWith: ["Kotlin", "Java", "Firebase"] },
    "iOS": { usedFor: "Native iOS application development", oftenWith: ["Swift", "SwiftUI", "Xcode"] },
    "Figma": { usedFor: "UI/UX design, prototyping, and design systems", oftenWith: ["Tailwind CSS", "React", "Framer"] },
    "Prototyping": { usedFor: "Creating interactive mockups for user testing", oftenWith: ["Figma", "Framer", "InVision"] },
    "Design Systems": { usedFor: "Building consistent, scalable UI component libraries", oftenWith: ["Figma", "Tailwind CSS", "Storybook"] },
    "User Research": { usedFor: "Understanding user needs and validating solutions", oftenWith: ["Figma", "Prototyping", "Analytics"] },
};

interface SkillDetailPanelProps {
    skill: string | null;
    onClose: () => void;
    isMobile?: boolean;
}

export default function SkillDetailPanel({ skill, onClose, isMobile }: SkillDetailPanelProps) {
    const meta = skill ? skillMeta[skill] : null;

    // Desktop: side panel | Mobile: bottom drawer
    const panelVariants = isMobile
        ? {
            initial: { y: "100%" },
            animate: { y: 0 },
            exit: { y: "100%" },
        }
        : {
            initial: { x: 20, opacity: 0 },
            animate: { x: 0, opacity: 1 },
            exit: { x: 20, opacity: 0 },
        };

    return (
        <AnimatePresence>
            {skill && (
                <>
                    {/* Backdrop (mobile only) */}
                    {isMobile && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={onClose}
                            className="fixed inset-0 bg-black/60 z-40"
                        />
                    )}

                    <motion.div
                        key="skill-panel"
                        variants={panelVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className={`
                            ${isMobile
                                ? "fixed bottom-0 left-0 right-0 z-50 rounded-t-[2rem] max-h-[70vh]"
                                : "relative z-20"
                            }
                            p-8 bg-[#1a1a1a] border border-white/10 rounded-2xl
                        `}
                    >
                        {/* Close Button */}
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all"
                            aria-label="Close skill detail"
                        >
                            <X size={14} />
                        </button>

                        {/* Skill Name */}
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-2 h-2 rounded-full bg-purple-500" />
                            <h4 className="text-2xl font-bold text-white tracking-tight">{skill}</h4>
                        </div>

                        {meta ? (
                            <>
                                {/* Used For */}
                                <div className="mb-6">
                                    <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest block mb-2">
                                        Used For
                                    </span>
                                    <p className="text-gray-300 text-base leading-relaxed">
                                        {meta.usedFor}
                                    </p>
                                </div>

                                {/* Often With */}
                                <div>
                                    <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest block mb-3">
                                        Often Paired With
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                        {meta.oftenWith.map((related) => (
                                            <span
                                                key={related}
                                                className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-gray-400"
                                            >
                                                {related}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <p className="text-gray-400 text-sm">
                                Details coming soon.
                            </p>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
