"use client";

import { useState } from "react";
import { motion, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { Heart, X, MapPin, Clock, Sparkles } from "lucide-react";
import type { Place } from "@/types";
import ImageModal from "@/components/ImageModal";
import { useLanguage } from "@/contexts/LanguageContext";
import HybridImage from "@/components/HybridImage";

interface SwipeDeckProps {
    places: Place[];
    onSwipeRight: (place: Place, swipeIndex: number) => void;
    onSwipeLeft: (place: Place, swipeIndex: number) => void;
    onComplete: () => void;
    justBrowsing?: boolean; // New prop for browsing mode
    cardLimit?: number; // New prop for card limit (default 7)
}

export default function SwipeDeck({
    places,
    onSwipeRight,
    onSwipeLeft,
    onComplete,
    justBrowsing = false,
    cardLimit = 7,
}: SwipeDeckProps) {
    const { t } = useLanguage();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [exitDirection, setExitDirection] = useState<"left" | "right" | null>(null);
    const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [swipeCount, setSwipeCount] = useState(0);

    const currentPlace = places[currentIndex];

    // Calculate remaining cards based on mode
    const remainingCards = justBrowsing
        ? "∞" // Infinite symbol for browsing mode
        : exitDirection && swipeCount >= cardLimit
            ? 0
            : cardLimit - swipeCount;

    const handleSwipe = (direction: "left" | "right") => {
        if (!currentPlace) return;

        setExitDirection(direction);
        const newSwipeCount = swipeCount + 1;
        setSwipeCount(newSwipeCount);

        setTimeout(() => {
            if (direction === "right") {
                onSwipeRight(currentPlace, currentIndex);
            } else {
                onSwipeLeft(currentPlace, currentIndex);
            }

            // If browsing mode, infinite swipe
            if (justBrowsing) {
                if (currentIndex === places.length - 1) {
                    // In browsing mode, just keep showing cards
                    setCurrentIndex(currentIndex + 1);
                    setExitDirection(null);
                } else {
                    setCurrentIndex(currentIndex + 1);
                    setExitDirection(null);
                }
            } else {
                // Planning mode: check if reached card limit
                if (newSwipeCount >= cardLimit) {
                    onComplete();
                } else if (currentIndex === places.length - 1) {
                    onComplete();
                } else {
                    setCurrentIndex(currentIndex + 1);
                    setExitDirection(null);
                }
            }
        }, 300);
    };

    if (!currentPlace) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4"
                    >
                        <Sparkles className="w-10 h-10 text-white" />
                    </motion.div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                        {justBrowsing ? t("discover.noMoreBrowsing") : t("discover.completed")}
                    </h2>
                    <p className="text-gray-700 dark:text-gray-300">
                        {justBrowsing ? t("discover.browsingDesc") : t("discover.completedDesc")}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-2 sm:p-4 py-safe overflow-x-hidden">
            {/* Header */}
            <div className="w-full max-w-md mb-4 sm:mb-6 px-2">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t("discover.title")}</h2>
                    <div className="glass-card px-4 py-2 rounded-full">
                        <span className="text-gray-900 dark:text-gray-100 font-semibold">
                            {remainingCards} {t("discover.placesRemaining")}
                        </span>
                    </div>
                </div>
            </div>

            {/* Card Stack Container */}
            <div className="relative w-full max-w-md h-[500px] sm:h-[600px] mb-4 sm:mb-8 px-2">
                {/* Background Cards (Stack Effect) */}
                {places.slice(currentIndex + 1, currentIndex + 3).map((place, index) => (
                    <motion.div
                        key={place.id}
                        initial={{ scale: 1 - (index + 1) * 0.05, y: (index + 1) * 10 }}
                        className="absolute inset-0 pointer-events-none"
                    >
                        <div className="glass-card h-full opacity-40" />
                    </motion.div>
                ))}

                {/* Active Card */}
                <SwipeCard
                    key={currentPlace.id}
                    place={currentPlace}
                    onSwipe={handleSwipe}
                    exitDirection={exitDirection}
                    onImageClick={() => {
                        setSelectedPlace(currentPlace);
                        setIsModalOpen(true);
                    }}
                    t={t}
                />
            </div>

            {/* Action Buttons */}
            <div className="w-full max-w-md px-2 space-y-4">
                <div className="flex justify-center gap-4 sm:gap-6">
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleSwipe("left")}
                        className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white dark:bg-gray-800 shadow-lg flex items-center justify-center border-2 border-red-200 dark:border-red-700 hover:border-red-500 dark:hover:border-red-500 transition-colors"
                    >
                        <X className="w-8 h-8 text-red-500" />
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleSwipe("right")}
                        className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg flex items-center justify-center hover:shadow-xl transition-all"
                    >
                        <Heart className="w-8 h-8 text-white fill-white" />
                    </motion.button>
                </div>

                {/* Browsing Mode: Finish Button */}
                {justBrowsing && (
                    <motion.button
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={onComplete}
                        className="w-full py-4 bg-gradient-to-r from-terracotta-500 to-sand-500 text-white font-bold text-lg rounded-2xl shadow-lg hover:shadow-xl transition-all"
                    >
                        {t("discover.finishButton")}
                    </motion.button>
                )}
            </div>

            {/* Instructions */}
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-gray-600 dark:text-gray-400 text-center mt-6"
            >
                {t("discover.instructions")}
            </motion.p>

            {/* Image Modal */}
            <ImageModal
                place={selectedPlace}
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedPlace(null);
                }}
            />
        </div>
    );
}

// Individual Swipe Card Component
function SwipeCard({
    place,
    onSwipe,
    exitDirection,
    onImageClick,
    t,
}: {
    place: Place;
    onSwipe: (direction: "left" | "right") => void;
    exitDirection: "left" | "right" | null;
    onImageClick?: () => void;
    t: (key: string) => string;
}) {
    const x = useMotionValue(0);
    const rotate = useTransform(x, [-200, 200], [-25, 25]);
    const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);

    // Color overlays based on drag direction
    const likeOpacity = useTransform(x, [0, 100], [0, 1]);
    const nopeOpacity = useTransform(x, [-100, 0], [1, 0]);

    const handleDragEnd = (
        event: MouseEvent | TouchEvent | PointerEvent,
        info: PanInfo
    ) => {
        const swipeThreshold = 100;

        if (Math.abs(info.offset.x) > swipeThreshold) {
            onSwipe(info.offset.x > 0 ? "right" : "left");
        }
    };

    return (
        <motion.div
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
            style={{
                x,
                rotate,
                opacity,
            }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={handleDragEnd}
            animate={
                exitDirection
                    ? {
                        x: exitDirection === "right" ? 500 : -500,
                        opacity: 0,
                        transition: { duration: 0.3 },
                    }
                    : {}
            }
        >
            <div className="glass-card h-full overflow-hidden relative">
                {/* Like/Nope Overlays */}
                <motion.div
                    style={{ opacity: likeOpacity }}
                    className="absolute top-4 sm:top-8 right-4 sm:right-8 z-10 bg-plant-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-bold text-base sm:text-xl rotate-12 border-2 sm:border-4 border-white shadow-lg"
                >
                    {t("discover.like").toUpperCase()}
                </motion.div>
                <motion.div
                    style={{ opacity: nopeOpacity }}
                    className="absolute top-4 sm:top-8 left-4 sm:left-8 z-10 bg-red-500 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-bold text-base sm:text-xl -rotate-12 border-2 sm:border-4 border-white shadow-lg"
                >
                    {t("discover.skip").toUpperCase()}
                </motion.div>

                {/* Place Image - Using HybridImage for Zero Latency */}
                <div
                    className="h-48 sm:h-64 bg-gradient-to-br from-plant-400 via-water-300 to-earth-400 relative overflow-hidden cursor-pointer group"
                    onClick={(e) => {
                        e.stopPropagation();
                        onImageClick?.();
                    }}
                >
                    <HybridImage
                        place={{
                            id: place.id,
                            name: place.name,
                            category: place.category,
                            imagePrompt: place.imagePrompt
                        }}
                        className="group-hover:scale-105 transition-transform duration-300"
                        priority
                        showAIBadge={true}
                    />
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center pointer-events-none">
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-white font-bold text-lg bg-black/50 px-4 py-2 rounded-full">
                            🔍 Büyüt
                        </span>
                    </div>
                </div>

                {/* Content */}
                <div className="p-4 sm:p-6 space-y-3 sm:space-y-4 overflow-y-auto max-h-[calc(100%-12rem)] sm:max-h-[calc(100%-16rem)]">
                    {/* Title & Category */}
                    <div>
                        <div className="flex items-center gap-2 sm:gap-3 mb-2">
                            <h3 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-gray-100 flex-1 truncate">
                                {place.name}
                            </h3>
                            <span className="text-2xl sm:text-3xl flex-shrink-0">
                                {place.category === "cafe" && "☕"}
                                {place.category === "museum" && "🏛️"}
                                {place.category === "park" && "🌳"}
                                {place.category === "restaurant" && "🍽️"}
                                {place.category === "viewpoint" && "🌅"}
                                {place.category === "historic" && "🏰"}
                                {place.category === "shopping" && "🛍️"}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="px-3 py-1 bg-water-100 dark:bg-water-900 text-water-800 dark:text-water-100 rounded-full text-xs font-semibold uppercase">
                                {place.category === "cafe" && "Kafe"}
                                {place.category === "museum" && "Müze"}
                                {place.category === "park" && "Park"}
                                {place.category === "restaurant" && "Restoran"}
                                {place.category === "viewpoint" && "Manzara"}
                                {place.category === "historic" && "Tarihi"}
                                {place.category === "shopping" && "Alışveriş"}
                            </span>
                            {place.coordinates && (
                                <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400 text-xs">
                                    <MapPin className="w-3 h-3" />
                                    <span>{place.coordinates.lat.toFixed(3)}, {place.coordinates.lng.toFixed(3)}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Description - clickable for modal */}
                    <div
                        className="cursor-pointer group/desc"
                        onClick={(e) => {
                            e.stopPropagation();
                            onImageClick?.();
                        }}
                    >
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed line-clamp-3 text-base mb-2">
                            {place.description || ''}
                        </p>
                        <button className="text-water-600 dark:text-water-400 text-sm font-semibold hover:underline flex items-center gap-1 group-hover/desc:gap-2 transition-all">
                            <span>{t("common.viewMore")}</span>
                            <span className="text-lg">→</span>
                        </button>
                    </div>

                    {/* Vibe Tags */}
                    <div className="flex flex-wrap gap-2">
                        {Array.isArray(place.vibeTags) && place.vibeTags.map((tag, index) => (
                            <span
                                key={index}
                                className="px-3 py-1.5 bg-plant-100 dark:bg-plant-900 text-plant-900 dark:text-plant-100 rounded-full text-sm font-semibold border border-plant-300 dark:border-plant-700"
                            >
                                #{tag}
                            </span>
                        ))}
                    </div>

                    {/* Duration */}
                    {place.estimatedDuration && (
                        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 pt-2 border-t border-gray-300 dark:border-gray-700">
                            <Clock className="w-4 h-4" />
                            <span className="text-sm font-medium">
                                Tahmini süre: {place.estimatedDuration} dakika
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
