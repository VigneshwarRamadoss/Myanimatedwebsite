"use client";

import { useState, useEffect } from "react";

export function useLocalTime() {
    const [time, setTime] = useState<string | null>(null);

    useEffect(() => {
        const updateTime = () => {
            const now = new Date();
            const timeString = now.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
                timeZoneName: "short"
            });
            setTime(timeString);
        };

        updateTime();
        const timer = setInterval(updateTime, 1000 * 60); // Update every minute

        return () => clearInterval(timer);
    }, []);

    return time; // null on SSR, string on client
}
