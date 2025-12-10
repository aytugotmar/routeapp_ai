/**
 * Zero-cost dynamic venue images using category-based stock photos
 * Uses LoremFlickr for fast, free, and reliable images
 */

export type VenueCategory =
    | "cafe"
    | "restaurant"
    | "museum"
    | "park"
    | "viewpoint"
    | "historic"
    | "shopping"
    | "hotel"
    | "hostel"
    | "apartment"
    | "beach"
    | "nightlife"
    | "other";

/**
 * Get a high-quality stock image URL based on venue category
 * @param category - The venue category
 * @param seed - Optional seed for consistent images per venue
 * @returns URL to a stock photo
 */
export function getVenueImage(category: VenueCategory, seed?: string): string {
    // Strict CategoryImageMap with highly relevant English keywords
    const categoryMap: Record<VenueCategory, string> = {
        cafe: "coffee",
        restaurant: "food",
        museum: "art",
        park: "nature",
        viewpoint: "landscape",
        historic: "architecture",
        shopping: "market",
        hotel: "hotel",
        hostel: "hostel",
        apartment: "apartment",
        beach: "beach",
        nightlife: "nightclub",
        other: "travel",
    };

    const searchTerm = categoryMap[category] || "travel";

    // LoremFlickr: 600x400 optimized for cards
    // Using single, broad keyword for better relevance
    const baseUrl = `https://loremflickr.com/600/400/${searchTerm}`;

    // Add seed to URL if provided (helps with caching and consistency)
    return seed ? `${baseUrl}?random=${encodeURIComponent(seed)}` : baseUrl;
}

/**
 * Get thumbnail image (smaller size for compact cards)
 * @param category - The venue category
 * @param seed - Optional seed for consistent images
 * @returns URL to a thumbnail stock photo
 */
export function getVenueThumbnail(category: VenueCategory, seed?: string): string {
    const categoryMap: Record<VenueCategory, string> = {
        cafe: "coffee",
        restaurant: "food",
        museum: "art",
        park: "nature",
        viewpoint: "landscape",
        historic: "architecture",
        shopping: "market",
        hotel: "hotel",
        hostel: "hostel",
        apartment: "apartment",
        beach: "beach",
        nightlife: "nightclub",
        other: "travel",
    };

    const searchTerm = categoryMap[category] || "travel";

    // Smaller size for thumbnails: 200x200
    const baseUrl = `https://loremflickr.com/200/200/${searchTerm}`;

    return seed ? `${baseUrl}?random=${encodeURIComponent(seed)}` : baseUrl;
}

/**
 * Preload venue images for better UX
 * @param categories - Array of categories to preload
 */
export function preloadVenueImages(categories: VenueCategory[]): void {
    categories.forEach((category) => {
        const img = new Image();
        img.src = getVenueImage(category);
    });
}
