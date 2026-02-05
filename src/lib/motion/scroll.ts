export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

// Standard end-hold for sticky sections to ensure last item is readable
export const END_HOLD = 0.15;

// Calculate active index from raw progress (unsprung)
// segments: number of items
// progress: 0..1
// endHold: portion of scroll reserved for last item
export const getActiveIndex = (progress: number, segments: number, endHold = END_HOLD) => {
    const effectiveRange = 1 - endHold;
    const segmentSize = effectiveRange / segments;

    // If in hold zone, return last index
    if (progress >= effectiveRange) return segments - 1;

    return Math.floor(progress / segmentSize);
};
