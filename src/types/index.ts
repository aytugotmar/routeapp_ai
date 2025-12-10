// Guide Personas
export type GuidePersona =
    | "dedikoducu-teyze"
    | "melankolik-sair"
    | "enerjik-yerel"
    | "tarihci-dede"
    | "foodie-influencer"
    | "genc-gezgin";

export interface GuidePersonaOption {
    id: GuidePersona;
    name: string;
    description: string;
    emoji: string;
}

// Budget Types
export type BudgetLevel = "budget" | "mid-range" | "luxury";
export type Currency = "TRY" | "USD" | "EUR";

export interface CurrencyOption {
    code: Currency;
    symbol: string;
    label: string;
}

// Interests
export type Interest =
    | "history"
    | "food"
    | "nature"
    | "art"
    | "hidden-gems"
    | "photography"
    | "shopping"
    | "adventure"
    | "nightlife"
    | "culture"
    | "relaxation"
    | "beach"
    | "hiking"
    | "wellness"
    | "architecture"
    | "music";

export interface InterestOption {
    id: Interest;
    label: string;
    emoji: string;
}

// User Preferences (Form Data)
export interface UserPreferences {
    location: string;
    numberOfPeople?: number; // Optional for wizard flow
    startDate?: Date;
    endDate?: Date;
    timeRangeStart?: string; // e.g., "10:00" - Optional
    timeRangeEnd?: string; // e.g., "18:00" - Optional
    budget?: BudgetLevel | number; // Optional - removed from wizard
    currency?: Currency; // Optional
    needsAccommodation?: boolean; // Now part of interests
    interests: Interest[];
    guidePersona?: GuidePersona; // Legacy: single select
    guidePersonas?: GuidePersona[]; // Optional - removed from wizard
    // New wizard-specific fields
    dateMode?: "today" | "custom"; // Step 2 choice
    justBrowsing?: boolean; // Step 3 browsing mode
}

// Place/Location Data
export interface Place {
    id: string;
    name: string;
    description: string; // Persona-based description
    coordinates: {
        lat: number;
        lng: number;
    };
    vibeTags: string[];
    imagePrompt: string; // For AI image generation
    imageUrl?: string; // Optional: if we generate/fetch images
    category: string; // e.g., "cafe", "museum", "park"
    estimatedDuration?: number; // minutes
    suggestedTime?: string; // e.g., "10:00"
    estimatedPrice?: string; // e.g., "₺150-200" or "Free"
}

// Accommodation
export interface Accommodation extends Place {
    type: "hotel" | "hostel" | "apartment";
    priceRange: BudgetLevel;
}

// Itinerary Item
export interface ItineraryItem {
    place: Place;
    order: number;
    startTime?: string;
    isFavorite: boolean;
    dayNumber?: number;
    date?: string;
}

// Complete Itinerary
export interface Itinerary {
    id: string;
    userPreferences: UserPreferences;
    places: ItineraryItem[];
    accommodation?: Accommodation;
    badge: {
        title: string;
        emoji: string;
    };
    createdAt: Date;
}

// API Response from Gemini
export interface GeminiPlaceResponse {
    places: Array<{
        name: string;
        coordinates: {
            lat: number;
            lng: number;
        };
        description: string;
        category: string;
        vibeTags: string[];
        imagePrompt: string;
        estimatedDuration?: number;
    }>;
    accommodation?: {
        name: string;
        coordinates: {
            lat: number;
            lng: number;
        };
        description: string;
        type: "hotel" | "hostel" | "apartment";
        imagePrompt: string;
    };
    accommodationOptions?: Array<{
        id: string;
        name: string;
        type: "hotel" | "hostel" | "apartment" | "boutique" | "resort";
        description: string;
        coordinates: {
            lat: number;
            lng: number;
        };
        imagePrompt: string;
        pricePerNight: string;
        totalPrice: string;
        rating?: string;
        advantages: string[];
        amenities: string[];
        distance: string;
    }>;
    badge: {
        title: string;
        emoji: string;
    };
}
