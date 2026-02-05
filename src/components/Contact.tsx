"use client";

import { motion, useScroll, useTransform, useReducedMotion, useSpring, MotionValue } from "framer-motion";
import { portfolioData } from "@/data/portfolio";
import { ArrowUpRight, Mail, MessageCircle, Linkedin, CheckCircle2, AlertCircle, Globe } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import ContactDrawer from "./ContactDrawer";
import ContactCinematicBg from "./ContactCinematicBg";
import { useLocalTime } from "@/lib/useLocalTime";
import { trackEvent } from "@/lib/analytics";

type FormStatus = "idle" | "loading" | "success" | "error";

export default function Contact() {
    const { contact, personal } = portfolioData;
    const localTime = useLocalTime();
    const prefersReducedMotion = useReducedMotion();
    const sectionRef = useRef<HTMLElement>(null);

    // Form State
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [status, setStatus] = useState<FormStatus>("idle");
    const [errorMessage, setErrorMessage] = useState("");
    const [startedAt, setStartedAt] = useState<number>(0);
    const formRef = useRef<HTMLFormElement>(null);

    // 1. Unified Scroll Lifecycle
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start end", "end start"],
    });

    // Cosmetic Smoothing (Spring)
    const smoothProgress = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    });

    // 2. Cinematic Beats
    // Beat 1: Title & Main CTA (0.1 -> 0.45)
    const beat1Opacity = useTransform(smoothProgress, [0.05, 0.15, 0.45, 0.55], [0, 1, 1, 0.5]);
    const beat1Y = useTransform(smoothProgress, [0.05, 0.15], [40, 0]);

    // Beat 2: Socials & Context (0.45 -> 0.85)
    const beat2Opacity = useTransform(smoothProgress, [0.35, 0.45, 0.85, 0.95], [0, 1, 1, 0]);
    const beat2Y = useTransform(smoothProgress, [0.35, 0.45], [40, 0]);

    // Exit Transition: Total section power down (0.85 -> 0.98) - smoother exit
    const sectionOpacity = useTransform(scrollYProgress, [0.85, 0.98], [1, 0]);
    const sectionExitY = useTransform(scrollYProgress, [0.85, 0.98], [0, 30]);

    useEffect(() => {
        if (isDrawerOpen) {
            setStartedAt(Date.now());
        }
    }, [isDrawerOpen]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (status === "loading") return;
        setStatus("loading");
        setErrorMessage("");
        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData.entries());
        if (!data.name || (data.name as string).length < 2) {
            setErrorMessage("Please enter your name.");
            setStatus("error");
            return;
        }
        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...data, startedAt }),
            });
            const result = await response.json();
            if (response.ok && result.ok) {
                setStatus("success");
                trackEvent("contact_form_success", { projectType: data.projectType });
                formRef.current?.reset();
            } else {
                setErrorMessage(result.error || "Something went wrong. Please try again.");
                setStatus("error");
                trackEvent("contact_form_error", { error: result.error });
            }
        } catch (err) {
            setErrorMessage("Network error. Please check your connection.");
            setStatus("error");
        }
    };

    const socials = [
        { icon: Mail, href: "/go/email", label: "Gmail", ariaLabel: "Compose email to Vigneshwar", target: "_blank", beat: 0.48 },
        { icon: MessageCircle, href: "/go/whatsapp", label: "WhatsApp", ariaLabel: "Chat with Vicky on WhatsApp", target: "_blank", beat: 0.53 },
        { icon: Linkedin, href: "/go/linkedin", label: "LinkedIn", ariaLabel: "View Vicky's LinkedIn profile", target: "_blank", beat: 0.58 }
    ];

    return (
        <section
            ref={sectionRef}
            id="contact"
            className="relative min-h-screen w-full flex flex-col justify-center overflow-hidden bg-[color:var(--bg1)]"
        >
            <ContactCinematicBg progress={smoothProgress} />

            {/* Micro Top Bar */}
            <motion.div
                style={{ opacity: sectionOpacity }}
                className="absolute top-8 left-0 w-full px-6 md:px-12 z-20 flex justify-between items-center pointer-events-none"
            >
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    className="flex items-center gap-3 bg-[color:var(--surface1)] backdrop-blur-md border border-[color:var(--border0)] px-4 py-2 rounded-full"
                >
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    <span className="text-label-sm !text-white/60">
                        Available for projects
                    </span>
                </motion.div>

                <div className="flex items-center gap-6">
                    <div className="hidden md:flex items-center gap-2 text-label-sm !text-white/40">
                        <Globe size={12} className="opacity-50" />
                        {localTime ?? "—:— —"}
                    </div>
                    <button
                        onClick={() => {
                            setIsDrawerOpen(true);
                            trackEvent("contact_drawer_open");
                        }}
                        className="pointer-events-auto px-5 py-2 rounded-[var(--r-button)] bg-white text-black text-label-sm !text-black !font-black hover:bg-[color:var(--accent)] hover:text-white transition-all duration-500 scale-90 md:scale-100 button-press-scale focus-ring"
                    >
                        LET&apos;S TALK
                    </button>
                </div>
            </motion.div>

            {/* Main Content Layout */}
            <motion.div
                style={{ opacity: sectionOpacity, y: sectionExitY }}
                className="section-py container-px relative z-10 max-w-7xl mx-auto w-full"
            >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-end">

                    {/* Left: Beat 1 */}
                    <motion.div
                        style={{ opacity: prefersReducedMotion ? 1 : beat1Opacity, y: prefersReducedMotion ? 0 : beat1Y }}
                        className="max-w-2xl will-change-transform"
                    >
                        <h2 className="text-5xl md:text-[86px] font-black text-white mb-14 tracking-tighter leading-[0.85] text-balance uppercase">
                            Let&apos;s build something that users <span className="text-white/30">love.</span>
                        </h2>

                        <button
                            onClick={() => {
                                setIsDrawerOpen(true);
                                trackEvent("contact_cta_click");
                            }}
                            className="group relative flex items-center gap-6 bg-white text-black px-10 py-7 rounded-full font-black text-xl hover:bg-[color:var(--accent)] hover:text-white transition-all duration-500 shadow-2xl button-press-scale focus-ring"
                        >
                            GET IN TOUCH
                            <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                                <ArrowUpRight size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                            </div>
                        </button>
                    </motion.div>

                    {/* Right: Beat 2 */}
                    <motion.div
                        style={{ opacity: prefersReducedMotion ? 1 : beat2Opacity, y: prefersReducedMotion ? 0 : beat2Y }}
                        className="lg:pl-12 lg:pb-6 space-y-14 will-change-transform"
                    >
                        <div className="space-y-8">
                            <p className="text-2xl md:text-4xl text-white/40 font-light leading-tight max-w-md tracking-tight">
                                Have a project in mind? I&apos;d love to hear about it. Let&apos;s create something great together.
                            </p>
                            <div className="flex items-center gap-4">
                                <div className="h-px w-12 bg-white/20" />
                                <span className="text-xs font-bold text-[color:var(--accent)] uppercase tracking-[0.3em]">
                                    Reply within 24 hours
                                </span>
                            </div>
                        </div>

                        <div className="flex gap-10">
                            {socials.map((social, i) => (
                                <SocialIcon
                                    key={i}
                                    social={social}
                                    progress={smoothProgress}
                                />
                            ))}
                        </div>
                    </motion.div>
                </div>
            </motion.div>

            {/* Form Drawer */}
            <ContactDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)}>
                {status === "success" ? (
                    <SuccessState onReset={() => setStatus("idle")} />
                ) : (
                    <ContactForm
                        status={status}
                        errorMessage={errorMessage}
                        handleSubmit={handleSubmit}
                        formRef={formRef}
                    />
                )}
            </ContactDrawer>
        </section>
    );
}

function SocialIcon({ social, progress }: { social: any, progress: MotionValue<number> }) {
    const prefersReducedMotion = useReducedMotion();
    const opacity = useTransform(progress, [social.beat - 0.05, social.beat + 0.05], [0.3, 1]);
    const y = useTransform(progress, [social.beat - 0.05, social.beat + 0.05], [15, 0]);

    const Icon = social.icon;

    return (
        <a
            href={social.href}
            target={social.target}
            rel={social.target ? "noopener noreferrer" : undefined}
            aria-label={social.ariaLabel || `Contact via ${social.label}`}
            className="group relative flex flex-col items-center gap-3"
            onClick={() => trackEvent("social_click", { platform: social.label })}
        >
            <motion.div
                style={{
                    opacity: prefersReducedMotion ? 1 : opacity,
                    y: prefersReducedMotion ? 0 : y
                }}
                className="w-16 h-16 flex items-center justify-center rounded-[24px] bg-[color:var(--surface1)] border border-[color:var(--border1)] backdrop-blur-xl group-hover:bg-white group-hover:text-black transition-all duration-500 shadow-xl button-press-scale text-white"
            >
                <Icon size={26} />
            </motion.div>
            <span className="text-[10px] font-black tracking-widest uppercase opacity-40 group-hover:opacity-100 transition-opacity text-white">
                {social.label}
            </span>
        </a>
    );
}

function SuccessState({ onReset }: { onReset: () => void }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center text-center py-16"
        >
            <div className="w-24 h-24 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 mb-10 border border-green-500/20">
                <CheckCircle2 size={48} />
            </div>
            <h3 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tighter uppercase">Message Received.</h3>
            <p className="text-white/40 max-w-md mb-14 text-xl italic font-light">
                &ldquo;Great things come to those who wait—but I won&apos;t make you wait long.&rdquo;
            </p>
            <button
                onClick={onReset}
                className="px-12 py-6 bg-white text-black font-black rounded-full hover:bg-[color:var(--accent)] hover:text-white transition-all uppercase tracking-widest text-xs shadow-2xl button-press-scale"
            >
                Send Another
            </button>
        </motion.div>
    );
}

function ContactForm({ status, errorMessage, handleSubmit, formRef }: any) {
    return (
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-12">
            <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />

            {status === "error" && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 flex items-center gap-4 text-sm"
                >
                    <AlertCircle size={20} />
                    {errorMessage}
                </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                    <label htmlFor="name" className="block text-label-sm pl-6">Your Name</label>
                    <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        className="w-full bg-white/5 border border-white/10 rounded-3xl px-8 py-6 text-white text-lg focus:border-[color:var(--accent)] focus:bg-white/10 focus:outline-none transition-all placeholder:text-white/5"
                        placeholder="e.g. Elon Musk"
                    />
                </div>
                <div className="space-y-4">
                    <label htmlFor="email" className="block text-label-sm pl-6">Email Address</label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        className="w-full bg-white/5 border border-white/10 rounded-3xl px-8 py-6 text-white text-lg focus:border-[color:var(--accent)] focus:bg-white/10 focus:outline-none transition-all placeholder:text-white/5"
                        placeholder="elon@mars.com"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                    <label htmlFor="projectType" className="block text-label-sm pl-6">Interest</label>
                    <div className="relative">
                        <select
                            id="projectType"
                            name="projectType"
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-3xl px-8 py-6 text-white text-lg focus:border-[color:var(--accent)] focus:outline-none appearance-none cursor-pointer"
                        >
                            <option value="Web Development">Web Development</option>
                            <option value="Product Design">Product Design</option>
                            <option value="Full Stack Project">Full Stack Project</option>
                            <option value="Consultation">Consultation</option>
                        </select>
                        <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-white/20">
                            <ArrowUpRight size={18} className="rotate-45" />
                        </div>
                    </div>
                </div>
                <div className="space-y-4">
                    <label htmlFor="budget" className="block text-label-sm pl-6">Budget Scope</label>
                    <input
                        id="budget"
                        name="budget"
                        type="text"
                        className="w-full bg-white/5 border border-white/10 rounded-3xl px-8 py-6 text-white text-lg focus:border-[color:var(--accent)] focus:bg-white/10 focus:outline-none transition-all placeholder:text-white/5"
                        placeholder="e.g. $5k - $10k"
                    />
                </div>
            </div>

            <div className="space-y-4">
                <label htmlFor="message" className="block text-label-sm pl-6">The Brief</label>
                <textarea
                    id="message"
                    name="message"
                    rows={4}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-3xl px-8 py-8 text-white text-lg focus:border-[color:var(--accent)] focus:bg-white/10 focus:outline-none transition-all placeholder:text-white/5 resize-none"
                    placeholder="Describe your vision..."
                />
            </div>

            <button
                type="submit"
                disabled={status === "loading"}
                className="w-full py-8 bg-white text-black font-black rounded-full hover:bg-[color:var(--accent)] hover:text-white transition-all flex items-center justify-center gap-4 disabled:opacity-50 disabled:cursor-not-allowed group uppercase tracking-[0.3em] text-sm shadow-2xl button-press-scale"
            >
                {status === "loading" ? "SENDING..." : "INITIATE PROJECT"}
                <ArrowUpRight size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </button>
        </form>
    );
}
