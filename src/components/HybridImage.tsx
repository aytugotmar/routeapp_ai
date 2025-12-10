"use client";

import { getVenueImage } from "@/lib/venueImages";
import type { VenueCategory } from "@/lib/venueImages";

interface HybridImageProps {
    place: {
        id: string;
        name: string;
        category: string;
        imagePrompt?: string;
    };
    className?: string;
    width?: number;
    height?: number;
    priority?: boolean;
    showAIBadge?: boolean;
}

/**
 * Simplified Image Component - Zero-Cost Stock Photos
 * Uses category-based LoremFlickr images for instant, high-quality visuals
 */
export default function HybridImage({
    place,
    className = "",
    priority = false,
}: HybridImageProps) {
    // Get zero-cost stock image based on category
    const imageUrl = getVenueImage(
        place.category as VenueCategory,
        place.id // Use place ID as seed for consistency
    );

    return (
        <img
            src={imageUrl}
            alt={place.name}
            className={`w-full h-full object-cover ${className}`}
            loading={priority ? "eager" : "lazy"}
        />
    );
}
