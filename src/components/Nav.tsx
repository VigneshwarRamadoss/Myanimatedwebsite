"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { portfolioData } from "@/data/portfolio";
import { useSectionNav } from "@/hooks/useSectionNav";
import { useActiveSection } from "@/hooks/useActiveSection";
import { trackEvent } from "@/lib/analytics";

const navItems = [
    { id: "home", label: "Home" },
    { id: "work", label: "Work" },
    { id: "about", label: "About" },
    { id: "services", label: "Services" },
    { id: "process", label: "Process" },
    { id: "skills", label: "Skills" },
    { id: "contact", label: "Contact" },
];

export default function Nav() {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Enhanced navigation hooks
    const activeSection = useActiveSection(navItems.map((item) => item.id));
    useSectionNav(() => setMobileMenuOpen(false)); // Close menu on navigate

    // 0. Scroll State
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // 1. Scroll Lock & Side Effects
    useEffect(() => {
        if (mobileMenuOpen) {
            document.body.style.overflow = "hidden";
            document.body.style.touchAction = "none"; // Extra lock for mobile Safari
        } else {
            document.body.style.overflow = "";
            document.body.style.touchAction = "";
        }
        return () => {
            document.body.style.overflow = "";
            document.body.style.touchAction = "";
        };
    }, [mobileMenuOpen]);

    // 2. Escape Key Listener
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setMobileMenuOpen(false);
        };
        if (mobileMenuOpen) {
            window.addEventListener("keydown", handleKeyDown);
        }
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [mobileMenuOpen]);

    // 3. Focus Trap Logic
    useEffect(() => {
        if (!mobileMenuOpen) return;

        const focusableElements = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
        const modal = document.querySelector('[role="dialog"]');
        if (!modal) return;

        const firstFocusableElement = modal.querySelectorAll(focusableElements)[0] as HTMLElement;
        const focusableContent = modal.querySelectorAll(focusableElements);
        const lastFocusableElement = focusableContent[focusableContent.length - 1] as HTMLElement;

        const handleTabKey = (e: KeyboardEvent) => {
            if (e.key !== 'Tab') return;

            if (e.shiftKey) { // if shift key pressed for shift + tab combination
                if (document.activeElement === firstFocusableElement) {
                    lastFocusableElement.focus(); // add focus for the last focusable element
                    e.preventDefault();
                }
            } else { // if tab key is pressed
                if (document.activeElement === lastFocusableElement) {
                    firstFocusableElement.focus(); // add focus for the first focusable element
                    e.preventDefault();
                }
            }
        };

        window.addEventListener('keydown', handleTabKey);
        firstFocusableElement?.focus();

        return () => window.removeEventListener('keydown', handleTabKey);
    }, [mobileMenuOpen]);

    return (
        <>
            <motion.nav
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 transform-gpu ${scrolled || mobileMenuOpen
                    ? "bg-[color:var(--bg1)]/60 backdrop-blur-2xl py-4"
                    : "bg-transparent py-10"
                    }`}
                aria-label="Primary navigation"
            >
                <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex justify-between items-center relative z-20">
                    <motion.a
                        href="#home"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-[color:var(--text0)] font-black text-2xl tracking-tighter flex items-center gap-3 group"
                        aria-label="Go to home"
                    >
                        <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center group-hover:border-[color:var(--accent)] transition-colors">
                            <div className="w-1.5 h-1.5 rounded-full bg-[color:var(--accent)]" />
                        </div>
                        <span className="hidden sm:block uppercase tracking-[0.1em] text-xs font-bold">
                            {portfolioData.personal.name}
                        </span>
                    </motion.a>

                    {/* Desktop Nav: Editorial approach - Only Hamburger now as per request */}
                    <div className="hidden md:flex items-center">
                        <button
                            className="group flex flex-col gap-[8px] items-end justify-center w-12 h-12 -mr-3 pointer-events-auto"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            aria-label="Toggle Menu"
                        >
                            <motion.span
                                animate={mobileMenuOpen ? { rotate: 45, y: 10, width: "100%" } : { rotate: 0, y: 0, width: "22px" }}
                                className="h-[1.5px] bg-white group-hover:bg-[color:var(--accent)] transition-all duration-300 origin-right"
                            />
                            <motion.span
                                animate={mobileMenuOpen ? { opacity: 0, x: 10 } : { opacity: 1, x: 0, width: "30px" }}
                                className="h-[1.5px] bg-white group-hover:bg-[color:var(--accent)] transition-all duration-300"
                            />
                            <motion.span
                                animate={mobileMenuOpen ? { rotate: -45, y: -10, width: "100%" } : { rotate: 0, y: 0, width: "16px" }}
                                className="h-[1.5px] bg-white group-hover:bg-[color:var(--accent)] transition-all duration-300 origin-right"
                            />
                        </button>
                    </div>

                    {/* Mobile Menu Trigger: Optimized for hit target (48px) */}
                    <button
                        className="md:hidden group flex flex-col gap-[8px] items-end justify-center w-12 h-12 -mr-3 pointer-events-auto"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-label="Toggle Menu"
                    >
                        <motion.span
                            animate={mobileMenuOpen ? { rotate: 45, y: 10, width: "100%" } : { rotate: 0, y: 0, width: "22px" }}
                            className="h-[1.5px] bg-white"
                        />
                        <motion.span
                            animate={mobileMenuOpen ? { opacity: 0, x: 10 } : { opacity: 1, x: 0, width: "30px" }}
                            className="h-[1.5px] bg-white"
                        />
                        <motion.span
                            animate={mobileMenuOpen ? { rotate: -45, y: -10, width: "100%" } : { rotate: 0, y: 0, width: "16px" }}
                            className="h-[1.5px] bg-white"
                        />
                    </button>
                </div>
            </motion.nav>

            {/* Premium Full-Screen Menu Overlay */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
                        className="fixed inset-0 z-[90] bg-[color:var(--bg0)] flex items-center justify-center overflow-hidden"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Mobile Navigation Menu"
                    >
                        {/* Background Decorative Accent */}
                        <div className="absolute inset-x-0 bottom-0 top-1/2 bg-gradient-to-t from-[color:var(--accent)]/5 to-transparent pointer-events-none" />

                        <div className="container-px w-full max-w-[1440px] flex flex-col lg:flex-row lg:items-end justify-between gap-16 relative z-10 px-6 md:px-12">
                            <div className="flex flex-col gap-2">
                                {navItems.map((item, idx) => (
                                    <motion.a
                                        key={item.id}
                                        href={`#${item.id}`}
                                        initial={{ opacity: 0, y: 30, x: -10 }}
                                        animate={{ opacity: 1, y: 0, x: 0 }}
                                        transition={{ delay: 0.1 + idx * 0.05, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                                        aria-current={activeSection === item.id ? "page" : undefined}
                                        className={`text-[clamp(2.5rem,8vw,6rem)] font-black tracking-tighter text-left leading-[1.1] uppercase transition-all flex items-center gap-8 group ${activeSection === item.id
                                            ? "text-[color:var(--accent)]"
                                            : "text-white/40 hover:text-white"
                                            }`}
                                        onClick={() => trackEvent("nav_click", { section: item.id })}
                                    >
                                        <span className="text-xs font-mono opacity-20 group-hover:opacity-100 transition-opacity">0{idx + 1}</span>
                                        {item.label}
                                    </motion.a>
                                ))}
                            </div>

                            <div className="flex flex-col gap-12 lg:w-1/3 lg:pb-12">
                                <div className="space-y-4">
                                    <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-white/20 block">Available For Projects</span>
                                    <a href={`mailto:${portfolioData.personal.email}`} className="text-2xl md:text-3xl font-light text-white hover:text-[color:var(--accent)] transition-colors border-b border-white/10 pb-2 block w-max">
                                        {portfolioData.personal.email}
                                    </a>
                                </div>
                                <div className="flex gap-8">
                                    {Object.entries(portfolioData.personal.social).map(([name, url]) => (
                                        <a
                                            key={name}
                                            href={url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40 hover:text-white transition-colors"
                                        >
                                            {name}
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
