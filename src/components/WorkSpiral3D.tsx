"use client";

import { motion, useScroll, useTransform, useSpring, useMotionValueEvent } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { ArrowUpRight } from "lucide-react";

interface Project {
    title: string;
    description: string;
    count: number;
    tags: string[];
}

interface WorkSpiral3DProps {
    projects: Project[];
}

// --- TUNING ---
const ANGLE_PER_CARD = 38;
const RADIUS = 700;
const SPRING_STIFFNESS = 110;
const SPRING_DAMPING = 26;

// Dynamic stage height based on project count
const getStageVH = (count: number) => Math.max(280, Math.min(560, count * 85));

export default function WorkSpiral3D({ projects }: WorkSpiral3DProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const activeIndexRef = useRef(0);
    const [activeIndex, setActiveIndex] = useState(0);
    const [hasScrolled, setHasScrolled] = useState(false);

    // Smooth mouse tilt
    const mouseX = useSpring(0, { stiffness: 100, damping: 30 });
    const mouseY = useSpring(0, { stiffness: 100, damping: 30 });

    // Track mouse for tilt effect
    const handleMouseMove = (e: React.MouseEvent) => {
        const { clientX, clientY } = e;
        const { innerWidth, innerHeight } = window;
        mouseX.set((clientX / innerWidth - 0.5) * 20); // max 20deg
        mouseY.set((clientY / innerHeight - 0.5) * -20);
    };

    const handleMouseLeave = () => {
        mouseX.set(0);
        mouseY.set(0);
    };

    const last = projects.length - 1;
    const STAGE_VH = getStageVH(projects.length);

    // --- SCROLL → FOCUS (chapter-based) ---
    // ["start start", "end end"] ensures progress=1 exactly when sticky ends
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    });

    // Add END_HOLD zone so the last card stays in focus
    // Maps [0, 0.92] -> [0, 1] (normal scroll)
    // Maps [0.92, 1] -> 1 (hold last card)
    const heldProgress = useTransform(scrollYProgress, [0, 0.92, 1], [0, 1, 1]);

    // Map scroll to continuous focus index (0 to last) - RAW, unsprung
    const rawFocus = useTransform(heldProgress, [0, 1], [0, last]);

    // Derive rotation from raw focus
    const rawRotation = useTransform(rawFocus, (f) => -f * ANGLE_PER_CARD);

    // Spring-smooth ONLY the rotation for visual effect
    const rotation = useSpring(rawRotation, {
        stiffness: SPRING_STIFFNESS,
        damping: SPRING_DAMPING,
        mass: 0.9,
    });

    // Update active index from RAW focus (ensures last card is reachable)
    // Using floor(f + 0.01) ensures we lean into the next card before the geometric center
    useMotionValueEvent(rawFocus, "change", (f) => {
        const idx = Math.max(0, Math.min(last, Math.floor(f + 0.01)));
        activeIndexRef.current = idx;
        setActiveIndex((prev) => (prev === idx ? prev : idx));
        if (idx > 0 && !hasScrolled) {
            setHasScrolled(true);
        }
    });

    // Progress bar width (Synced with held/stepped progress to avoid end jump)
    const progressWidth = useTransform(heldProgress, [0, 1], ["0%", "100%"]);

    // --- CLICK-TO-JUMP (explicit user action) ---
    // --- CLICK-TO-JUMP (explicit user action) ---
    // Targets the CENTER of the chapter segment
    const scrollToIndex = (targetIndex: number) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const scrollTop = window.scrollY;
        const sectionTop = rect.top + scrollTop;

        // Use effective range (accounting for hold)
        // Center of segment = (index + 0.5) / count
        const centerProgress = (targetIndex + 0.5) / projects.length;
        // Remap centerProgress back to scroll progress (0..0.92)
        const targetScrollProgress = centerProgress * 0.92;

        const scrollDist = rect.height - window.innerHeight;
        const targetScroll = sectionTop + targetScrollProgress * scrollDist;

        window.scrollTo({ top: targetScroll, behavior: "smooth" });
    };

    // --- KEYBOARD NAV ---
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (!containerRef.current) return;
            const rect = containerRef.current.getBoundingClientRect();
            const isInView = rect.top < window.innerHeight && rect.bottom > 0;
            if (!isInView) return;

            if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                const nextIdx = Math.min(activeIndexRef.current + 1, last);
                scrollToIndex(nextIdx);
            } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                const prevIdx = Math.max(activeIndexRef.current - 1, 0);
                scrollToIndex(prevIdx);
            }
        };

        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [last]);

    return (
        <div ref={containerRef} className="relative w-full" style={{ height: `${STAGE_VH}svh` }}>
            <div className="sticky top-0 h-[100svh] w-full flex items-center justify-center overflow-hidden">

                {/* --- STAGE VISUALS --- */}
                <div
                    className="absolute inset-0 pointer-events-none z-0"
                    onMouseMove={handleMouseMove as any}
                    onMouseLeave={handleMouseLeave}
                >
                    {/* Vignette */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,var(--bg0)_85%)] opacity-95" />

                    {/* Ambient Glow (Breathing) */}
                    <motion.div
                        animate={{
                            opacity: [0.2, 0.4, 0.2],
                            scale: [1, 1.2, 1],
                            filter: ["blur(100px)", "blur(130px)", "blur(100px)"]
                        }}
                        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[color:var(--accent-20)] rounded-full"
                    />

                    {/* Star Dust Particles */}
                    <div className="absolute inset-0">
                        {[...Array(20)].map((_, i) => (
                            <motion.div
                                key={i}
                                initial={{
                                    x: Math.random() * 100 + "%",
                                    y: Math.random() * 100 + "%",
                                    opacity: Math.random() * 0.5
                                }}
                                animate={{
                                    y: ["-10%", "110%"],
                                    x: [(Math.random() * 100) + "%", (Math.random() * 100) + "%"],
                                    opacity: [0, 0.4, 0]
                                }}
                                transition={{
                                    duration: 20 + Math.random() * 20,
                                    repeat: Infinity,
                                    ease: "linear",
                                    delay: Math.random() * 10
                                }}
                                className="absolute w-0.5 h-0.5 bg-white rounded-full"
                            />
                        ))}
                    </div>

                    {/* Orbit Path (subtle) */}
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 180, repeat: Infinity, ease: "linear" }}
                        className="absolute w-[1200px] h-[1200px] rounded-full border border-dashed border-[color:var(--accent-10)] opacity-10"
                        style={{ transform: "rotateX(75deg) translateZ(-50px)" }}
                    />
                </div>

                {/* --- WAYFINDING --- */}
                <div className="absolute top-1/2 left-8 md:left-12 -translate-y-1/2 flex flex-col gap-3 z-30 pointer-events-none">
                    <span className="text-[10px] font-bold text-[color:var(--muted0)] uppercase tracking-[0.3em]">
                        Other Ventures
                    </span>
                    <div className="flex items-baseline gap-2">
                        <span className="text-5xl md:text-6xl font-black text-[color:var(--text0)] tabular-nums">
                            {String(activeIndex + 1).padStart(2, '0')}
                        </span>
                        <span className="text-xl font-medium text-[color:var(--muted1)]">
                            / {String(projects.length).padStart(2, '0')}
                        </span>
                    </div>
                    <div className="h-px w-20 bg-[color:var(--border0)] mt-2" />

                    {/* Progress Bar */}
                    <div className="w-24 h-1 bg-[color:var(--surface1)] rounded-full overflow-hidden mt-2">
                        <motion.div
                            className="h-full bg-[color:var(--accent-60)] rounded-full"
                            style={{ width: progressWidth }}
                        />
                    </div>

                    {/* Scroll Hint */}
                    {!hasScrolled && (
                        <motion.span
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            transition={{ delay: 1.5, duration: 0.5 }}
                            className="text-[10px] font-bold text-[color:var(--muted1)] uppercase tracking-widest mt-4 animate-pulse"
                        >
                            Scroll / Arrow keys
                        </motion.span>
                    )}
                </div>

                {/* --- 3D SCENE --- */}
                <div
                    className="relative w-full h-full flex items-center justify-center"
                    style={{ perspective: "1800px", transformStyle: "preserve-3d" }}
                >
                    <motion.div
                        style={{
                            rotateY: rotation,
                            transformStyle: "preserve-3d",
                            z: -120,
                        }}
                        className="relative w-full h-full flex items-center justify-center"
                    >
                        {projects.map((project, index) => {
                            const angle = index * ANGLE_PER_CARD;
                            return (
                                <ProjectCard3D
                                    key={project.title}
                                    project={project}
                                    index={index}
                                    angle={angle}
                                    radius={RADIUS}
                                    focus={rawFocus}
                                    onSelect={() => scrollToIndex(index)}
                                    mouseX={mouseX}
                                    mouseY={mouseY}
                                />
                            );
                        })}
                    </motion.div>
                </div>
            </div>

            {/* RELEASE BUFFER: Ensures the last card holds its state while unpinning starts */}
            <div className="h-[15svh] w-full pointer-events-none" />
        </div>
    );
}

interface ProjectCard3DProps {
    project: Project;
    index: number;
    angle: number;
    radius: number;
    focus: any; // MotionValue<number>
    onSelect: () => void;
    mouseX: any; // MotionValue<number>
    mouseY: any; // MotionValue<number>
}

function ProjectCard3D({ project, index, angle, radius, focus, onSelect, mouseX, mouseY }: ProjectCard3DProps) {
    // Compute distance from focus (continuous, smooth)
    const distance = useTransform(focus, (f: number) => Math.abs(index - f));

    // Improved hierarchy: Focus, Neighbor, Far
    const scale = useTransform(distance, [0, 1, 2, 3], [1.1, 0.95, 0.8, 0.7]);
    const opacity = useTransform(distance, [0, 0.8, 1.8, 4], [1, 0.6, 0.2, 0.05]);
    const zOffset = useTransform(distance, (d: number) => {
        if (d < 0.5) return 120; // Focus
        if (d < 1.5) return -80; // Neighbor
        return -220; // Far
    });
    const yOffset = useTransform(distance, (d: number) => d * 10);

    // Optimized blur: only apply to far cards to reduce GPU load
    // 0 -> 0px, 0.5 -> 0px, 1.5 -> 2px, 3 -> 4px
    const blurAmount = useTransform(distance, [0, 0.5, 1.5, 3], [0, 0, 2, 4]);

    // FIX: Always call useTransform unconditionally (Rules of Hooks)
    // Tilt is applied based on focus (distance < 0.5 = focused)
    const tiltMultiplier = useTransform(distance, [0, 0.5], [1, 0]); // 1 when focused, 0 otherwise
    const tiltRotateY = useTransform([mouseX, tiltMultiplier], ([mx, mult]: any[]) => `${angle + (mx as number) * (mult as number)}deg`);
    const tiltRotateX = useTransform([mouseY, tiltMultiplier], ([my, mult]: any[]) => `${(my as number) * (mult as number)}deg`);
    const filterBlur = useTransform(blurAmount, (b) => `blur(${b}px)`);

    // Define all focused-state transforms as hooks (NO hooks inside render code)
    const focusedOpacity = useTransform(distance, [0, 0.5], [0.6, 0]);
    const iconOpacity = useTransform(distance, [0, 1], [1, 0.3]);
    const descOpacity = useTransform(distance, [0, 0.25], [1, 0]);
    const descHeight = useTransform(distance, [0, 0.25], ["auto", "0px"]);
    const tagsOpacity = useTransform(distance, [0, 1], [1, 0.4]);
    const shadowOpacity = useTransform(distance, [0, 0.5], [0.8, 0]);

    // Position on circle
    const rad = (angle * Math.PI) / 180;
    const x = Math.sin(rad) * radius;
    const z = Math.cos(rad) * radius;

    return (
        <motion.div
            onClick={onSelect}
            style={{
                position: 'absolute',
                transformStyle: "preserve-3d",
                x: x,
                z: z,
                rotateY: tiltRotateY,
                rotateX: tiltRotateX,
                scale,
                opacity,
                y: yOffset,
                filter: filterBlur,
                willChange: "transform, opacity",
            }}
            className="w-[380px] md:w-[500px] outline-none cursor-pointer pointer-events-auto group"
            tabIndex={0}
        >
            <motion.div
                style={{ z: zOffset }}
                className="relative p-10 md:p-14 rounded-[3rem] backdrop-blur-xl border border-[color:var(--border0)] bg-[color:var(--surface0)] transition-all duration-700 hover:bg-[color:var(--surface1)] hover:border-[color:var(--border1)] hover:shadow-[0_0_80px_rgba(0,0,0,0.6)]"
            >
                {/* Visual Depth Decoration: Top-Light & Inner-Shadow */}
                <div className="absolute top-0 inset-x-8 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
                <div className="absolute inset-0 rounded-[3rem] border border-white/5 pointer-events-none" />
                {/* Glow on Focus */}
                <motion.div
                    style={{ opacity: focusedOpacity }}
                    className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-tr from-[color:var(--accent-10)] via-transparent to-transparent pointer-events-none"
                />

                {/* Focus Ring */}
                <div className="absolute -inset-1 rounded-[2.8rem] border-2 border-[color:var(--accent)] opacity-0 group-focus-visible:opacity-100 transition-opacity pointer-events-none" />

                {/* Top Row */}
                <div className="flex justify-between items-start mb-10">
                    <span className="text-5xl font-bold text-[color:var(--text0-8)] transition-colors">
                        {String(index + 1).padStart(2, '0')}
                    </span>
                    <motion.div
                        style={{ opacity: iconOpacity }}
                        className="w-11 h-11 rounded-full border border-[color:var(--border0)] bg-[color:var(--surface1)] flex items-center justify-center transition-all group-hover:bg-[color:var(--text0)] group-hover:text-[color:var(--bg1)] group-hover:border-[color:var(--text0)]"
                    >
                        <ArrowUpRight size={18} />
                    </motion.div>
                </div>

                {/* Title */}
                <h3 className="text-3xl md:text-4xl font-bold text-[color:var(--text0)] mb-5 tracking-tight">
                    {project.title}
                </h3>

                {/* Description (visible only on focus) */}
                <motion.p
                    style={{
                        opacity: descOpacity,
                        height: descHeight
                    }}
                    transition={{ duration: 0.4 }}
                    className="text-[color:var(--muted0)] text-sm md:text-base leading-relaxed mb-8 overflow-hidden"
                >
                    {project.description}
                </motion.p>

                {/* Tags */}
                <motion.div
                    style={{ opacity: tagsOpacity }}
                    className="flex flex-wrap gap-2"
                >
                    {project.tags.map(tag => (
                        <span key={tag} className="text-[10px] font-bold text-[color:var(--muted1)] border border-[color:var(--border0)] px-3 py-1.5 rounded-full uppercase bg-black/30">
                            {tag}
                        </span>
                    ))}
                </motion.div>
            </motion.div>

            {/* Grounding Shadow */}
            <motion.div
                style={{ opacity: shadowOpacity }}
                className="absolute -bottom-16 left-8 right-8 h-6 bg-black/50 blur-xl rounded-full"
            />
        </motion.div>
    );
}
