/**
 * Lightweight frontend analytics tracking.
 */
export async function trackEvent(name: string, data: Record<string, any> = {}) {
    try {
        // Fire and forget (don't block UI)
        fetch("/api/track", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                event: name,
                timestamp: Date.now(),
                ...data,
            }),
        }).catch((err) => {
            // Silently fail in production
            if (process.env.NODE_ENV === 'development') {
                console.warn("[Analytics] Failed to send event:", err);
            }
        });
    } catch (err) {
        // Safety guard
    }
}
