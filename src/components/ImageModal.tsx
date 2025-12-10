"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, MapPin, Clock } from "lucide-react";
import type { Place } from "@/types";
import { useLanguage } from "@/contexts/LanguageContext";
import { getVenueImage } from "@/lib/venueImages";
import type { VenueCategory } from "@/lib/venueImages";

interface ImageModalProps {
    place: Place | null;
    isOpen: boolean;
    onClose: () => void;
}

export default function ImageModal({ place, isOpen, onClose }: ImageModalProps) {
    const { t } = useLanguage();
    if (!place) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="fixed inset-2 sm:inset-4 md:inset-10 lg:inset-20 z-50 flex items-center justify-center"
                    >
                        <div className="glass-card w-full h-full max-w-6xl max-h-[95vh] overflow-y-auto rounded-2xl sm:rounded-3xl">
                            {/* Close Button */}
                            <button
                                onClick={onClose}
                                className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 dark:bg-gray-800/90 hover:bg-white dark:hover:bg-gray-700 rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110"
                            >
                                <X className="w-4 h-4 sm:w-5 sm:h-5 text-gray-900 dark:text-gray-100" />
                            </button>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 p-3 sm:p-6">
                                {/* Image Section */}
                                <div className="relative">
                                    <div className="sticky top-0">
                                        <img
                                            src={getVenueImage(place.category as VenueCategory, place.id)}
                                            alt={place.name}
                                            className="w-full aspect-square rounded-2xl shadow-2xl object-cover"
                                        />
                                    </div>
                                </div>

                                {/* Content Section */}
                                <div className="space-y-6">
                                    {/* Header */}
                                    <div>
                                        <div className="flex items-center gap-3 mb-3">
                                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 flex-1">
                                                {place.name}
                                            </h2>
                                            <span className="text-5xl">
                                                {place.category === "cafe" && "☕"}
                                                {place.category === "museum" && "🏛️"}
                                                {place.category === "park" && "🌳"}
                                                {place.category === "restaurant" && "🍽️"}
                                                {place.category === "viewpoint" && "🌅"}
                                                {place.category === "historic" && "🏰"}
                                                {place.category === "shopping" && "🛍️"}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="px-4 py-1.5 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100 rounded-full text-sm font-semibold uppercase">
                                                {t(`discover.categories.${place.category}`)}
                                            </span>

                                            {place.estimatedDuration && (
                                                <div className="flex items-center gap-1.5 text-water-700 dark:text-water-400 font-medium text-sm">
                                                    <Clock className="w-4 h-4" />
                                                    <span>{place.estimatedDuration} {t("common.minutes")}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Location & Directions */}
                                    {place.coordinates && (
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-xl p-3">
                                                <MapPin className="w-5 h-5 text-plant-600 dark:text-plant-400" />
                                                <span className="text-sm font-medium">
                                                    {place.coordinates.lat.toFixed(6)}, {place.coordinates.lng.toFixed(6)}
                                                </span>
                                            </div>
                                            <a
                                                href={`https://www.google.com/maps/dir/?api=1&destination=${place.coordinates.lat},${place.coordinates.lng}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold text-lg rounded-xl hover:shadow-xl transition-all"
                                            >
                                                <span className="text-xl">🧭</span>
                                                <span>Google Maps'te Yol Tarifi Al</span>
                                            </a>
                                        </div>
                                    )}

                                    {/* Description */}
                                    {place.description && (
                                        <div className="bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-950/30 dark:to-blue-950/30 rounded-2xl p-6 border-2 border-green-200 dark:border-green-800">
                                            <h3 className="font-bold text-lg text-earth-900 dark:text-earth-100 mb-3">📍 Mekan Hakkında</h3>
                                            <p className="text-gray-800 dark:text-gray-200 leading-relaxed text-base">
                                                {place.description}
                                            </p>
                                        </div>
                                    )}

                                    {/* Vibe Tags */}
                                    <div>
                                        <h3 className="font-bold text-lg text-earth-900 dark:text-earth-100 mb-3">🏷️ Etiketler</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {Array.isArray(place.vibeTags) && place.vibeTags.map((tag, index) => (
                                                <span
                                                    key={index}
                                                    className="px-4 py-2 bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200 rounded-full text-sm font-bold border-2 border-amber-300 dark:border-amber-700 hover:bg-amber-200 dark:hover:bg-amber-800/50 transition-colors"
                                                >
                                                    #{tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
