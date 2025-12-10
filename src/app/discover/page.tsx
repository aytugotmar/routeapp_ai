"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SwipeDeck from "@/components/SwipeDeck";
import LoadingAnimation from "@/components/LoadingAnimation";
import LoadingState from "@/components/LoadingState";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { Place, ItineraryItem, GeminiPlaceResponse } from "@/types";
import { loadFromStorage, saveToStorage, STORAGE_KEYS, generateTimeSlots } from "@/lib/utils";

export default function DiscoverPage() {
    const router = useRouter();
    const { t } = useLanguage();
    const [places, setPlaces] = useState<Place[]>([]);
    const [likedPlaces, setLikedPlaces] = useState<Place[]>([]);
    const [dislikedPlaces, setDislikedPlaces] = useState<Place[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isPreloadingImages, setIsPreloadingImages] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [allPlaceIds, setAllPlaceIds] = useState<string[]>([]);
    const [imagesLoaded, setImagesLoaded] = useState(0);
    const [skippedSwiping, setSkippedSwiping] = useState(false);
    const [justBrowsing, setJustBrowsing] = useState(false);

    useEffect(() => {
        // Load generated places from localStorage
        const data = loadFromStorage<GeminiPlaceResponse>(STORAGE_KEYS.ITINERARY);
        const preferences = loadFromStorage<any>(STORAGE_KEYS.USER_PREFERENCES);

        if (!data || !data.places) {
            // No data, redirect to home - but only if we're sure
            if (typeof window !== 'undefined') {
                router.replace("/");
            }
            return;
        }

        // Check if user is just browsing
        const isBrowsing = preferences?.justBrowsing || false;
        setJustBrowsing(isBrowsing);

        // Convert to Place format with IDs
        const placesWithIds: Place[] = data.places.map((p: any, idx: number) => ({
            id: p.id || `place-${idx}`,
            name: p.name || 'İsimsiz Mekan',
            description: p.description || '',
            coordinates: p.coordinates || { lat: 0, lng: 0 },
            vibeTags: Array.isArray(p.vibeTags) ? p.vibeTags : [],
            imagePrompt: p.imagePrompt || '',
            category: p.category || 'other',
            estimatedDuration: p.estimatedDuration || 0,
        }));

        // 10+10 Batch Loading: If browsing, start with first 10 items only
        if (isBrowsing) {
            setPlaces(placesWithIds.slice(0, 10));
        } else {
            setPlaces(placesWithIds);
        }

        setAllPlaceIds(placesWithIds.map(p => p.id));
        setIsLoading(false);
        setIsPreloadingImages(false);
    }, [router]);

    // Stock images load instantly - no preloading needed
    const preloadImages = (placesToPreload: Place[]) => {
        // LoremFlickr images are instant, no preloading required
        setIsPreloadingImages(false);
    };

    // Auto-complete after 7 swipes (only if NOT browsing)
    useEffect(() => {
        if (justBrowsing) return; // Don't auto-complete if browsing

        const totalSwiped = likedPlaces.length + dislikedPlaces.length;

        // After 7 swipes, automatically go to itinerary
        if (totalSwiped >= 7) {
            handleComplete();
        }
    }, [likedPlaces.length, dislikedPlaces.length, justBrowsing]);

    // 10+10 Batch Loading: Fetch next 10 when user reaches card #8
    const loadMorePlaces = async (currentSwipeIndex: number) => {
        if (!justBrowsing || isLoadingMore) return;

        // Trigger when user is 3 cards from the end (e.g., card 7 of 10)
        const triggerPoint = places.length - 3;
        if (currentSwipeIndex < triggerPoint) return;

        setIsLoadingMore(true);
        try {
            const preferences = loadFromStorage<any>(STORAGE_KEYS.USER_PREFERENCES);
            // Send existing venue names to prevent duplicates
            const existingVenueNames = places.map(p => p.name);
            const response = await fetch('/api/generate-more-places', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    preferences,
                    location: preferences?.location || 'Istanbul',
                    likedPlaces: likedPlaces,
                    dislikedPlaces: dislikedPlaces,
                    existingPlaceIds: allPlaceIds,
                    existingVenueNames: existingVenueNames,
                    count: 10 // Fetch exactly 10 more places
                })
            });

            if (response.ok) {
                const data = await response.json();
                const newPlaces = data.places.slice(0, 10).map((p: any, idx: number) => ({
                    id: p.id || `place-${Date.now()}-${idx}`,
                    name: p.name || 'Unknown Place',
                    description: p.description || '',
                    coordinates: p.coordinates || { lat: 0, lng: 0 },
                    vibeTags: Array.isArray(p.vibeTags) ? p.vibeTags : [],
                    imagePrompt: p.imagePrompt || '',
                    category: p.category || 'other',
                    estimatedDuration: p.estimatedDuration || 0,
                }));
                // Seamless append without resetting view
                setPlaces(prev => [...prev, ...newPlaces]);
                setAllPlaceIds(prev => [...prev, ...newPlaces.map((p: Place) => p.id)]);
            }
        } catch (error) {
            console.error('Failed to load more places:', error);
        } finally {
            setIsLoadingMore(false);
        }
    };

    const handleSwipeRight = (place: Place, swipeIndex: number) => {
        setLikedPlaces([...likedPlaces, place]);
        loadMorePlaces(swipeIndex); // Trigger at card #8
    };

    const handleSwipeLeft = (place: Place, swipeIndex: number) => {
        setDislikedPlaces([...dislikedPlaces, place]);
        loadMorePlaces(swipeIndex); // Trigger at card #8
    };

    const handleSkipSwiping = async () => {
        setSkippedSwiping(true);
        // Auto-select all places as liked
        setLikedPlaces(places);
        await handleComplete(places, []);
    };

    const handleComplete = async (customLikedPlaces?: Place[], customDislikedPlaces?: Place[]) => {
        const preferences = loadFromStorage<any>(STORAGE_KEYS.USER_PREFERENCES);

        if (!preferences) {
            alert("Tercihler bulunamadı. Lütfen tekrar deneyin.");
            return;
        }

        // If browsing mode, just return to home
        if (justBrowsing || preferences.justBrowsing) {
            router.push("/");
            return;
        }

        const finalLikedPlaces = customLikedPlaces || likedPlaces;
        const finalDislikedPlaces = customDislikedPlaces || dislikedPlaces;

        if (finalLikedPlaces.length === 0) {
            alert("Lütfen en az bir yer beğenin!");
            return;
        }

        // Show loading screen
        setIsLoadingMore(true);

        try {
            // Call smart itinerary generation API
            const response = await fetch("/api/generate-itinerary", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    preferences,
                    likedPlaces: finalLikedPlaces,
                    dislikedPlaces: finalDislikedPlaces
                })
            });

            const data = await response.json();

            // Save generated itinerary to localStorage
            saveToStorage(STORAGE_KEYS.SWIPE_HISTORY, data.itineraryItems);

            // Save additional data for itinerary page
            if (data.dayPlans) {
                saveToStorage("rotapp_day_plans", data.dayPlans);
            }
            if (data.summary) {
                saveToStorage("rotapp_itinerary_summary", data.summary);
            }
            if (data.accommodationOptions) {
                saveToStorage("rotapp_accommodation_options", data.accommodationOptions);
                console.log("Saved accommodations:", data.accommodationOptions);
            }
            if (data.badge) {
                saveToStorage("rotapp_badge", data.badge);
            }

            // Beğenilen ve beğenilmeyen yerleri kaydet - gelecekte daha iyi öneriler için
            saveToStorage("rotapp_liked_tags", finalLikedPlaces.flatMap(p => Array.isArray(p.vibeTags) ? p.vibeTags : []));
            saveToStorage("rotapp_disliked_tags", finalDislikedPlaces.flatMap(p => Array.isArray(p.vibeTags) ? p.vibeTags : []));

            // Wait a bit for the loading animation
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Navigate to itinerary page without adding to history
            router.replace("/itinerary");
        } catch (error) {
            console.error("Itinerary generation failed:", error);
            setIsLoadingMore(false);

            // Fallback: use simple time slots
            const timeSlots = generateTimeSlots(
                preferences.timeRangeStart || "10:00",
                preferences.timeRangeEnd || "18:00",
                likedPlaces.length
            );

            const itineraryItems: ItineraryItem[] = finalLikedPlaces.map((place, index) => ({
                place,
                order: index + 1,
                startTime: timeSlots[index],
                isFavorite: true,
            }));

            saveToStorage(STORAGE_KEYS.SWIPE_HISTORY, itineraryItems);
            saveToStorage("rotapp_liked_tags", finalLikedPlaces.flatMap(p => Array.isArray(p.vibeTags) ? p.vibeTags : []));
            saveToStorage("rotapp_disliked_tags", finalDislikedPlaces.flatMap(p => Array.isArray(p.vibeTags) ? p.vibeTags : []));

            // Replace to avoid going back to discover page
            router.replace("/itinerary");
        }
    };

    // Show loading screen - no old page flash
    if (isLoading || isPreloadingImages || isLoadingMore) {
        if (isLoadingMore) {
            const ItineraryLoadingScreen = require("@/components/ItineraryLoadingScreen").default;
            return <ItineraryLoadingScreen />;
        }

        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-moss-50 via-sand-50 to-water-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
                <LoadingState
                    message={t("discover.generating")}
                    estimatedSeconds={8}
                    subMessage="Keşif deneyiminiz hazırlanıyor"
                />
            </div>
        );
    }

    if (places.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <p className="text-plant-700 dark:text-plant-400">{t("discover.noMorePlaces")}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col">
            {/* Skip Swiping Button */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full flex justify-center pt-6 pb-2 px-4"
            >
                <button
                    onClick={handleSkipSwiping}
                    className="glass-card px-6 py-3 rounded-full flex items-center gap-2 hover:scale-105 transition-transform duration-200 shadow-lg"
                >
                    <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                        {t("discover.skipAndLetAIDecide") || "Geç & AI'a Bırak"}
                    </span>
                </button>
            </motion.div>

            <SwipeDeck
                places={places}
                onSwipeRight={handleSwipeRight}
                onSwipeLeft={handleSwipeLeft}
                onComplete={handleComplete}
                justBrowsing={justBrowsing}
                cardLimit={7}
            />
        </div>
    );
}
