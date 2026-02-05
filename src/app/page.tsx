"use client";

import { useScroll } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import ScrollyCanvas from "@/components/ScrollyCanvas";
import Overlay from "@/components/Overlay";
import SelectedWorkCrossSection from "@/components/SelectedWorkCrossSection";
import About from "@/components/About";
import Services from "@/components/Services";
import ProcessStepperSticky from "@/components/ProcessStepperSticky";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";
import { useDeepLinkScroll } from "@/hooks/useDeepLinkScroll";

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [objectPosition, setObjectPosition] = useState({ x: 75, y: 30 }); // Default Desktop

  // Handle deep link restoration on page load
  useDeepLinkScroll();

  useEffect(() => {
    const handleResize = () => {
      const isMobile = window.innerWidth < 768;
      setObjectPosition(isMobile ? { x: 70, y: 20 } : { x: 75, y: 30 });
    };

    handleResize(); // Initial check
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Track scroll progress of the 500vh container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    <main className="bg-[color:var(--bg1)] min-h-screen">
      {/* 500vh Scroll Container */}
      <div
        id="home"
        ref={containerRef}
        tabIndex={-1}
        className="relative h-[500vh] bg-[color:var(--bg0)] scroll-mt-24 md:scroll-mt-32"
      >
        {/* Sticky Viewport - Promoted to GPU layer to prevent subpixel seams */}
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden will-change-transform transform-gpu">
          <ScrollyCanvas
            numFrames={74}
            scrollYProgress={scrollYProgress}
            objectPosition={objectPosition}
          />
          <Overlay scrollYProgress={scrollYProgress} />
        </div>
      </div>

      {/* Narrative & Work Sections */}
      <div className="relative z-20 bg-[color:var(--bg1)]">
        <SelectedWorkCrossSection />
        <About />
        <Services />
        <ProcessStepperSticky />
        <Skills />
        <Contact />
      </div>
    </main>
  );
}
