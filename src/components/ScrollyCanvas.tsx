import { MotionValue, useMotionValueEvent } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

interface ScrollyCanvasProps {
    numFrames: number;
    scrollYProgress: MotionValue<number>;
    objectPosition?: { x: number; y: number }; // Percentages, default 50 50
}

export default function ScrollyCanvas({
    numFrames,
    scrollYProgress,
    objectPosition = { x: 50, y: 50 },
}: ScrollyCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [images, setImages] = useState<HTMLImageElement[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);
    const dprRef = useRef(1); // Cache DPR
    const lastFrameRef = useRef(-1); // Track last rendered frame

    // Load images
    useEffect(() => {
        const loadedImages: HTMLImageElement[] = [];
        let loadedCount = 0;

        const loadImage = (index: number) => {
            return new Promise<void>((resolve, reject) => {
                const img = new Image();
                // Format: frame_000.png
                // Ensure padding of 3
                const frameIndex = index.toString().padStart(3, "0");
                img.src = `/sequence/frame_${frameIndex}.png`;
                img.onload = () => {
                    loadedImages[index] = img;
                    loadedCount++;
                    if (loadedCount === numFrames) {
                        setImages(loadedImages);
                        setIsLoaded(true);
                    }
                    resolve();
                };
                img.onerror = (e) => {
                    console.error(`Failed to load frame ${index}`, e);
                    // Still resolve to continue
                    resolve();
                };
            });
        };

        // Eager load first 15 frames
        const eagerLoad = async () => {
            const promises = [];
            for (let i = 0; i < Math.min(numFrames, 15); i++) {
                promises.push(loadImage(i));
            }
            await Promise.all(promises);

            // If we only have < 15 frames, we are done
            if (numFrames <= 15) {
                setImages(loadedImages);
                setIsLoaded(true);
            } else {
                // Load the rest lazily
                loadRest();
            }
        };

        const loadRest = () => {
            let currentIndex = 15;
            const loadNextBatch = () => {
                if (currentIndex >= numFrames) {
                    setImages(loadedImages);
                    setIsLoaded(true);
                    return;
                }

                // Load a small batch
                const batchSize = 5;
                const promises = [];
                for (let i = 0; i < batchSize && currentIndex < numFrames; i++) {
                    promises.push(loadImage(currentIndex));
                    currentIndex++;
                }

                Promise.all(promises).then(() => {
                    if ('requestIdleCallback' in window) {
                        window.requestIdleCallback(loadNextBatch);
                    } else {
                        setTimeout(loadNextBatch, 50);
                    }
                });
            };
            loadNextBatch();
        };

        eagerLoad();

        return () => {
            // Cleanup if needed
        }
    }, [numFrames]);


    // Rendering Logic (useCallback to stabilize reference)
    const renderFrame = useCallback((index: number) => {
        const canvas = canvasRef.current;
        if (!canvas || images.length === 0) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const img = images[index];
        if (!img) return;

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Correct Object-Fit: Cover logic
        const canvasWidth = canvas.width / dprRef.current;
        const canvasHeight = canvas.height / dprRef.current;

        const imgRatio = img.width / img.height;
        const canvasRatio = canvasWidth / canvasHeight;

        let drawWidth, drawHeight, offsetX, offsetY;

        if (canvasRatio > imgRatio) {
            drawWidth = canvasWidth;
            drawHeight = drawWidth / imgRatio;
            offsetX = 0;
            // Adjustable focal point for Y
            offsetY = (canvasHeight - drawHeight) * (objectPosition.y / 100);
        } else {
            drawHeight = canvasHeight;
            drawWidth = drawHeight * imgRatio;
            offsetY = 0;
            // Adjustable focal point for X
            offsetX = (canvasWidth - drawWidth) * (objectPosition.x / 100);
        }

        // Draw
        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
        lastFrameRef.current = index; // Cache rendered frame index
    }, [images, objectPosition]);

    // Resize handler
    useEffect(() => {
        const handleResize = () => {
            if (!canvasRef.current) return;
            const canvas = canvasRef.current;
            const context = canvas.getContext("2d");

            // High Performance: Cap DPR
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            dprRef.current = dpr;

            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;

            // CRITICAL FIX: Reset transform before scaling to prevent compounding
            if (context) {
                context.setTransform(1, 0, 0, 1, 0, 0); // Reset
                context.scale(dpr, dpr); // Apply fresh scale
            }

            // Redraw current frame after resize
            if (lastFrameRef.current >= 0) {
                renderFrame(lastFrameRef.current);
            }
        };

        window.addEventListener("resize", handleResize);
        handleResize(); // Initial size

        return () => window.removeEventListener("resize", handleResize);
    }, [renderFrame]);

    // Render initial frame when images load
    useEffect(() => {
        if (isLoaded && images.length > 0) {
            renderFrame(0);
        }
    }, [isLoaded, images, renderFrame]);

    useMotionValueEvent(scrollYProgress, "change", (latest) => {
        if (images.length === 0) return;

        // Map 0-1 to 0-(numFrames-1)
        const exactFrame = latest * (numFrames - 1);
        const frameIndex = Math.round(exactFrame);

        // Limit bounds
        const safeIndex = Math.min(Math.max(frameIndex, 0), numFrames - 1);

        // Only render if frame changed (prevent redundant draws)
        if (safeIndex !== lastFrameRef.current) {
            requestAnimationFrame(() => renderFrame(safeIndex));
        }
    });

    return (
        <>
            <canvas
                ref={canvasRef}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 bg-[color:var(--bg0)] will-change-contents ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
            />

            {/* Loading State / Shimmer - Only visible when not loaded */}
            {!isLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#121212] z-20">
                    <div className="animate-pulse text-white/20 text-sm font-mono">LOADING SEQUENCE...</div>
                </div>
            )}
        </>
    );
}
