"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useEffect } from "react";

interface ContactDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
}

export default function ContactDrawer({ isOpen, onClose, children }: ContactDrawerProps) {
    // Escape key to close
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, [onClose]);

    // Lock body scroll when open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
        }
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/40 backdrop-blur-md z-[100]"
                    />

                    {/* Drawer Content */}
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{
                            type: "spring",
                            damping: 30,
                            stiffness: 180,
                            mass: 0.8
                        }}
                        className="fixed top-0 right-0 h-full w-full md:w-[650px] bg-[#121212]/80 backdrop-blur-3xl border-l border-white/5 z-[101] overflow-y-auto p-8 md:p-16 scrollbar-hide"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="contact-drawer-title"
                    >
                        <div className="flex justify-between items-center mb-16">
                            <div className="space-y-1">
                                <h2 id="contact-drawer-title" className="text-4xl font-bold text-white tracking-tight">Let&apos;s Build.</h2>
                                <p className="text-white/40 text-sm tracking-wide uppercase">Start a conversation</p>
                            </div>
                            <button
                                onClick={onClose}
                                className="group relative w-12 h-12 flex items-center justify-center rounded-full bg-white/5 border border-white/10 hover:bg-white hover:text-black transition-all duration-300"
                                aria-label="Close drawer"
                            >
                                <X size={20} className="relative z-10 transition-transform group-hover:rotate-90" />
                            </button>
                        </div>

                        {children}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
