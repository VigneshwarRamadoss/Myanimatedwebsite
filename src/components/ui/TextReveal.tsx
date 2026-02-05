"use client";

import { motion, useReducedMotion, MotionValue, useTransform } from "framer-motion";
import { ReactNode } from "react";

interface TextRevealProps {
    children: ReactNode;
    isActive?: boolean | MotionValue<number>;
    delay?: number;
    className?: string;
    /** NEW: choose animation style */
    variant?: "clip" | "fade";
}

/**
 * TextReveal Component
 * - clip: premium mask wipe (default)
 * - fade: opacity + translate only (no glyph clipping)
 */
export function TextReveal({
    children,
    isActive = true,
    delay = 0,
    className = "",
    variant = "clip",
}: TextRevealProps) {
    const prefersReducedMotion = useReducedMotion();

    if (prefersReducedMotion) {
        return <div className={className}>{children}</div>;
    }

    // MotionValue path
    if (typeof isActive === "object" && "get" in isActive) {
        return (
            <MVTextReveal
                isActive={isActive as MotionValue<number>}
                className={className}
                variant={variant}
            >
                {children}
            </MVTextReveal>
        );
    }

    // Boolean path
    const useClip = variant === "clip";

    return (
        <div className={`relative ${className}`}>
            <motion.div
                initial={{
                    opacity: 0,
                    y: 40,
                    ...(useClip ? { clipPath: "inset(120% -50% -50% -50%)" } : {}),
                }}
                animate={
                    isActive
                        ? {
                            opacity: 1,
                            y: 0,
                            ...(useClip ? { clipPath: "inset(-50% -50% -50% -50%)" } : {}),
                        }
                        : {
                            opacity: 0,
                            y: 40,
                            ...(useClip ? { clipPath: "inset(120% -50% -50% -50%)" } : {}),
                        }
                }
                transition={{
                    duration: 0.8,
                    delay,
                    ease: [0.25, 0.1, 0.25, 1],
                }}
            >
                {children}
            </motion.div>
        </div>
    );
}

/**
 * Hook-safe internal component for MotionValue-driven reveals.
 */
function MVTextReveal({
    isActive,
    children,
    className,
    variant,
}: {
    isActive: MotionValue<number>;
    children: ReactNode;
    className: string;
    variant: "clip" | "fade";
}) {
    const opacity = useTransform(isActive, [0, 1], [0, 1]);
    const y = useTransform(isActive, [0, 1], [40, 0]);

    // Only use clipPath for "clip" variant
    const clipPath =
        variant === "clip"
            ? useTransform(
                isActive,
                [0, 1],
                ["inset(120% -50% -50% -50%)", "inset(-50% -50% -50% -50%)"]
            )
            : undefined;

    return (
        <div className={`relative ${className}`}>
            <motion.div style={{ opacity, y, ...(clipPath ? { clipPath } : {}) }}>
                {children}
            </motion.div>
        </div>
    );
}

interface LineRevealProps {
    lines: string[];
    isActive?: boolean | MotionValue<number>;
    baseDelay?: number;
    stagger?: number;
    className?: string;
}

export function LineReveal({
    lines,
    isActive = true,
    baseDelay = 0,
    stagger = 0.1,
    className = "",
}: LineRevealProps) {
    const prefersReducedMotion = useReducedMotion();

    if (prefersReducedMotion) {
        return (
            <div className={className}>
                {lines.map((line, idx) => (
                    <div key={idx}>{line}</div>
                ))}
            </div>
        );
    }

    return (
        <div className={className}>
            {lines.map((line, idx) => (
                <TextReveal
                    key={idx}
                    isActive={isActive}
                    delay={baseDelay + idx * stagger}
                    variant="clip"
                >
                    {line}
                </TextReveal>
            ))}
        </div>
    );
}

