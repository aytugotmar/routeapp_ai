"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import {
    Trophy,
    MapPin,
    Clock,
    Calendar,
    Users,
    Home as HomeIcon,
    ArrowLeft,
    Download,
    ChevronDown,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { ItineraryItem, GeminiPlaceResponse, Place } from "@/types";
import { loadFromStorage, STORAGE_KEYS, formatDate, generateTimeSlots } from "@/lib/utils";
import PreferencesSidebar from "@/components/PreferencesSidebar";
import ImageModal from "@/components/ImageModal";
import { getVenueThumbnail } from "@/lib/venueImages";
import type { VenueCategory } from "@/lib/venueImages";

// Dynamically import MapComponent to avoid SSR issues with Leaflet
const MapComponent = dynamic(() => import("@/components/MapComponent"), {
    ssr: false,
    loading: () => (
        <div className="w-full h-[500px] bg-sand-100 rounded-2xl flex items-center justify-center">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-plant-500 border-t-transparent mx-auto mb-4"></div>
                <p className="text-earth-700 dark:text-gray-300">Loading map...</p>
            </div>
        </div>
    ),
});

export default function ItineraryPage() {
    const router = useRouter();
    const { t } = useLanguage();
    const [itinerary, setItinerary] = useState<ItineraryItem[]>([]);
    const [badge, setBadge] = useState<{ title: string; emoji: string } | null>(null);
    const [preferences, setPreferences] = useState<any>(null);
    const [accommodations, setAccommodations] = useState<any[]>([]);
    const [isAccommodationOpen, setIsAccommodationOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>({});

    useEffect(() => {
        // Load data from localStorage
        const savedItinerary = loadFromStorage<ItineraryItem[]>(STORAGE_KEYS.SWIPE_HISTORY);
        const savedPreferences = loadFromStorage<any>(STORAGE_KEYS.USER_PREFERENCES);
        const geminiData = loadFromStorage<GeminiPlaceResponse>(STORAGE_KEYS.ITINERARY);
        const savedAccommodations = loadFromStorage<any[]>("rotapp_accommodation_options");
        const savedBadge = loadFromStorage<any>("rotapp_badge");

        if (!savedItinerary || savedItinerary.length === 0) {
            router.push("/");
            return;
        }

        // Generate day-by-day schedule
        if (savedPreferences) {
            const startDate = new Date(savedPreferences.startDate);
            const endDate = new Date(savedPreferences.endDate);
            const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

            // Distribute places across days
            const placesPerDay = Math.ceil(savedItinerary.length / daysDiff);
            const scheduledItinerary = savedItinerary.map((item, index) => {
                const dayNumber = Math.floor(index / placesPerDay);
                const placeIndexInDay = index % placesPerDay;

                // Calculate places for this day
                const dayPlaces = savedItinerary.slice(dayNumber * placesPerDay, (dayNumber + 1) * placesPerDay);

                // Generate time slots for each day
                const timeSlots = generateTimeSlots(
                    savedPreferences.timeRangeStart,
                    savedPreferences.timeRangeEnd,
                    dayPlaces.length
                );

                const currentDate = new Date(startDate);
                currentDate.setDate(startDate.getDate() + dayNumber);

                return {
                    ...item,
                    dayNumber: dayNumber + 1,
                    date: currentDate.toLocaleDateString("tr-TR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                    }),
                    startTime: timeSlots[placeIndexInDay]
                };
            });

            setItinerary(scheduledItinerary);

            // Initialize expanded days (default: first day open, rest closed)
            const uniqueDays = [...new Set(scheduledItinerary.map(item => item.dayNumber || 1))];
            const initialExpandedDays = uniqueDays.reduce((acc, day, index) => {
                acc[day] = index === 0; // Only first day expanded
                return acc;
            }, {} as Record<number, boolean>);
            setExpandedDays(initialExpandedDays);
        } else {
            setItinerary(savedItinerary);
            // Default: expand day 1
            setExpandedDays({ 1: true });
        }

        setPreferences(savedPreferences);

        // Load badge from saved data or gemini data
        if (savedBadge) {
            setBadge(savedBadge);
        } else if (geminiData?.badge) {
            setBadge(geminiData.badge);
        }

        // Load accommodations - check multiple sources
        console.log('Accommodation check:', {
            needsAccommodation: savedPreferences?.needsAccommodation,
            hasSavedAccommodations: !!savedAccommodations,
            savedAccommodationCount: savedAccommodations?.length || 0,
            hasGeminiAccommodations: !!geminiData?.accommodationOptions,
            geminiAccommodationCount: geminiData?.accommodationOptions?.length || 0
        });

        if (savedPreferences?.needsAccommodation) {
            // Try saved accommodations first, then gemini data
            const accommodationsToUse = savedAccommodations || geminiData?.accommodationOptions;

            if (accommodationsToUse && accommodationsToUse.length > 0) {
                console.log('Setting accommodations:', accommodationsToUse);
                setAccommodations(accommodationsToUse);
            } else {
                console.warn('Accommodation requested but not found in storage or API response');
            }
        } setIsLoading(false);
    }, [router]);

    const handleStartOver = () => {
        router.push("/");
    };

    if (isLoading) {
        return (
            <>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-16 w-16 border-4 border-plant-500 border-t-transparent mx-auto mb-4"></div>
                        <p className="text-earth-700 dark:text-earth-400">{t("common.loading")}</p>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            {/* Preferences Sidebar */}
            {preferences && (
                <PreferencesSidebar preferences={preferences} onEdit={handleStartOver} />
            )}

            <div className="min-h-screen p-4 sm:p-6 lg:p-8">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8"
                    >
                        <button
                            onClick={handleStartOver}
                            className="flex items-center gap-2 text-earth-700 dark:text-gray-300 hover:text-earth-900 dark:hover:text-gray-100 mb-4 transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            <span>{t("itinerary.startOver")}</span>
                        </button>

                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-4xl font-bold text-earth-900 dark:text-gray-100 mb-2">
                                    {t("itinerary.title")} 🎉
                                </h1>
                                <p className="text-earth-700 dark:text-gray-300">
                                    {itinerary.length} {t("itinerary.placesSelected")}
                                </p>
                            </div>

                            {/* Badge */}
                            {badge && (
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: 0.3, type: "spring" }}
                                    className="glass-card px-6 py-4"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-4xl">{badge.emoji}</span>
                                        <div>
                                            <p className="text-xs text-earth-700 dark:text-gray-400">Rozetiniz</p>
                                            <p className="font-bold text-earth-900 dark:text-gray-100">{badge.title}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>

                    {/* Trip Info */}
                    {preferences && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="glass-card p-6 mb-8"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-earth-900 dark:text-gray-100">Gezi Bilgileri</h2>
                                {/* Total Cost Badge */}
                                <div className="bg-gradient-to-r from-moss-500 to-water-500 text-white px-6 py-3 rounded-xl shadow-lg">
                                    <div className="text-center">
                                        <p className="text-xs opacity-90 font-medium">Tahmini Toplam Bütçe</p>
                                        <p className="text-2xl font-bold">
                                            {(() => {
                                                const total = itinerary.reduce((sum, item) => {
                                                    if (item.place.estimatedPrice) {
                                                        const match = item.place.estimatedPrice.match(/[\d,]+/);
                                                        if (match) {
                                                            const price = parseInt(match[0].replace(/,/g, ''));
                                                            return sum + (isNaN(price) ? 0 : price);
                                                        }
                                                    }
                                                    return sum;
                                                }, 0);
                                                return `₺${total.toLocaleString('tr-TR')}`;
                                            })()}
                                        </p>
                                        <p className="text-xs opacity-90">toplam maliyet</p>
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="flex items-center gap-3">
                                    <MapPin className="w-5 h-5 text-terracotta-500" />
                                    <div>
                                        <p className="text-xs text-earth-700 dark:text-gray-400">Konum</p>
                                        <p className="font-semibold text-earth-900 dark:text-gray-100">{preferences.location}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Users className="w-5 h-5 text-terracotta-500" />
                                    <div>
                                        <p className="text-xs text-earth-700 dark:text-gray-400">Kişi Sayısı</p>
                                        <p className="font-semibold text-earth-900 dark:text-gray-100">{preferences.numberOfPeople}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Calendar className="w-5 h-5 text-terracotta-500" />
                                    <div>
                                        <p className="text-xs text-earth-700 dark:text-gray-400">Tarih</p>
                                        <p className="font-semibold text-earth-900 dark:text-gray-100 text-sm">
                                            {new Date(preferences.startDate).toLocaleDateString("tr-TR", {
                                                day: "numeric",
                                                month: "short",
                                            })}
                                            {" - "}
                                            {new Date(preferences.endDate).toLocaleDateString("tr-TR", {
                                                day: "numeric",
                                                month: "short",
                                            })}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Clock className="w-5 h-5 text-terracotta-500" />
                                    <div>
                                        <p className="text-xs text-earth-700 dark:text-gray-400">Saat Aralığı</p>
                                        <p className="font-semibold text-earth-900 dark:text-gray-100">
                                            {preferences.timeRangeStart} - {preferences.timeRangeEnd}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* Map */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="mb-8"
                    >
                        <div className="glass-card p-6">
                            <h2 className="text-xl font-bold text-earth-900 dark:text-gray-100 mb-4">{t("itinerary.map")}</h2>
                            <div className="h-[400px] rounded-xl overflow-hidden">
                                <MapComponent places={itinerary} />
                            </div>
                        </div>
                    </motion.div>

                    {/* Timeline - Accordion by Day */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="glass-card p-6"
                    >
                        <h2 className="text-xl font-bold text-earth-900 dark:text-gray-100 mb-6">Zaman Çizelgesi</h2>
                        <div className="space-y-4">
                            {(() => {
                                // Group itinerary by day
                                const dayGroups = itinerary.reduce((acc, item) => {
                                    const dayNum = item.dayNumber || 1;
                                    if (!acc[dayNum]) acc[dayNum] = [];
                                    acc[dayNum].push(item);
                                    return acc;
                                }, {} as Record<number, ItineraryItem[]>);

                                return Object.entries(dayGroups).map(([dayStr, items]) => {
                                    const dayNumber = parseInt(dayStr);
                                    const isExpanded = expandedDays[dayNumber];
                                    const firstItem = items[0];

                                    return (
                                        <div key={dayNumber} className="border-2 border-earth-200 dark:border-gray-700 rounded-xl overflow-hidden">
                                            {/* Day Header - Clickable */}
                                            <button
                                                onClick={() => setExpandedDays({ ...expandedDays, [dayNumber]: !isExpanded })}
                                                className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-plant-50 to-sand-50 dark:from-gray-800 dark:to-gray-700 hover:from-plant-100 hover:to-sand-100 dark:hover:from-gray-700 dark:hover:to-gray-600 transition-all"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br from-plant-500 to-water-500 text-white font-bold flex flex-col items-center justify-center shadow-lg">
                                                        <span className="text-xs opacity-90">GÜN</span>
                                                        <span className="text-xl">{dayNumber}</span>
                                                    </div>
                                                    <div className="text-left">
                                                        <p className="font-bold text-earth-900 dark:text-gray-100 text-lg">{firstItem.date}</p>
                                                        <p className="text-earth-700 dark:text-gray-400 text-sm">
                                                            {items.length} mekan • {items[0].startTime} - {items[items.length - 1].startTime}
                                                        </p>
                                                    </div>
                                                </div>
                                                <ChevronDown
                                                    className={`w-6 h-6 text-earth-700 dark:text-gray-300 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                                                />
                                            </button>

                                            {/* Day Content - Collapsible */}
                                            <AnimatePresence>
                                                {isExpanded && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: "auto" }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        transition={{ duration: 0.3 }}
                                                        className="bg-white/50 dark:bg-gray-800/50"
                                                    >
                                                        <div className="p-4 space-y-3">
                                                            {items.map((item, index) => (
                                                                <motion.div
                                                                    key={item.place.id}
                                                                    initial={{ opacity: 0, x: -10 }}
                                                                    animate={{ opacity: 1, x: 0 }}
                                                                    transition={{ delay: index * 0.05 }}
                                                                    onClick={() => {
                                                                        setSelectedPlace(item.place);
                                                                        setIsModalOpen(true);
                                                                    }}
                                                                    className="flex gap-3 bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                                                                >
                                                                    {/* Compact Number Badge */}
                                                                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-moss-500 to-moss-600 text-white font-bold flex items-center justify-center text-sm">
                                                                        {index + 1}
                                                                    </div>

                                                                    {/* Compact Image */}
                                                                    <div className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden">
                                                                        <img
                                                                            src={getVenueThumbnail(item.place.category as VenueCategory, item.place.id)}
                                                                            alt={item.place.name}
                                                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                                                                            loading="lazy"
                                                                        />
                                                                    </div>

                                                                    {/* Compact Info */}
                                                                    <div className="flex-1 min-w-0">
                                                                        <div className="flex items-start justify-between gap-2 mb-1">
                                                                            <h3 className="text-base font-bold text-earth-900 dark:text-white truncate">
                                                                                {item.place.name}
                                                                            </h3>
                                                                            <span className="text-lg flex-shrink-0">
                                                                                {item.place.category === "cafe" && "☕"}
                                                                                {item.place.category === "museum" && "🏛️"}
                                                                                {item.place.category === "park" && "🌳"}
                                                                                {item.place.category === "restaurant" && "🍽️"}
                                                                                {item.place.category === "viewpoint" && "🌅"}
                                                                                {item.place.category === "historic" && "🏰"}
                                                                                {item.place.category === "shopping" && "🛍️"}
                                                                            </span>
                                                                        </div>
                                                                        <div className="flex items-center gap-2 text-earth-600 dark:text-gray-400 text-xs mb-1">
                                                                            <Clock className="w-3 h-3" />
                                                                            <span>{item.startTime}</span>
                                                                            {item.place.estimatedDuration && (
                                                                                <>
                                                                                    <span>•</span>
                                                                                    <span>{item.place.estimatedDuration}dk</span>
                                                                                </>
                                                                            )}
                                                                            {item.place.estimatedPrice && (
                                                                                <>
                                                                                    <span>•</span>
                                                                                    <span className="text-plant-600 dark:text-plant-400 font-semibold">{item.place.estimatedPrice}</span>
                                                                                </>
                                                                            )}
                                                                        </div>
                                                                        <p className="text-earth-700 dark:text-gray-300 text-xs line-clamp-2">
                                                                            {item.place.description}
                                                                        </p>
                                                                    </div>
                                                                </motion.div>
                                                            ))}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    );
                                });
                            })()}
                        </div>
                    </motion.div>                    {/* Accommodation Options Section */}
                    {accommodations.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="glass-card p-6 mt-8"
                        >
                            <button
                                onClick={() => setIsAccommodationOpen(!isAccommodationOpen)}
                                className="w-full flex items-center justify-between text-left group"
                            >
                                <h2 className="text-xl font-bold text-earth-900 dark:text-gray-100 flex items-center gap-2">
                                    <HomeIcon className="w-6 h-6 text-water-600" />
                                    {t("itinerary.accommodationOptions")} ({accommodations.length} {t("itinerary.options")})
                                </h2>
                                <motion.div
                                    animate={{ rotate: isAccommodationOpen ? 180 : 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="text-earth-900 dark:text-gray-100"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </motion.div>
                            </button>

                            <AnimatePresence>
                                {isAccommodationOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.3 }}
                                        className="mt-6 space-y-4 overflow-hidden"
                                    >
                                        {accommodations.map((accommodation, index) => (
                                            <motion.div
                                                key={accommodation.id || index}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.1 }}
                                                className="bg-white/80 dark:bg-gray-800/90 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all"
                                            >
                                                <div className="p-6">
                                                    <div className="flex items-start justify-between mb-3">
                                                        <div>
                                                            <h3 className="text-xl font-bold text-earth-900 dark:text-white mb-2 flex items-center gap-2">
                                                                {accommodation.name}
                                                                {accommodation.rating && (
                                                                    <span className="inline-flex items-center gap-1 bg-white/95 dark:bg-gray-700/95 px-3 py-1 rounded-full text-sm">
                                                                        <span className="text-yellow-500">⭐</span>
                                                                        <span className="font-bold text-earth-900 dark:text-gray-100">{accommodation.rating}</span>
                                                                    </span>
                                                                )}
                                                            </h3>
                                                            <span className="inline-block px-3 py-1 bg-water-100 dark:bg-water-900 text-water-900 dark:text-water-100 rounded-full text-sm font-semibold capitalize">
                                                                {accommodation.type}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Price */}
                                                    <div className="mb-4 space-y-1">
                                                        {accommodation.pricePerNight && (
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-2xl">💰</span>
                                                                <div>
                                                                    <p className="text-lg font-bold text-plant-700 dark:text-plant-400">
                                                                        {accommodation.pricePerNight}
                                                                    </p>
                                                                    {accommodation.totalPrice && (
                                                                        <p className="text-sm text-earth-700 dark:text-gray-300">
                                                                            {t("itinerary.total")}: {accommodation.totalPrice}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Description */}
                                                    <p className="text-earth-800 dark:text-gray-100 text-sm mb-4 leading-relaxed">
                                                        {accommodation.description}
                                                    </p>

                                                    {/* Advantages */}
                                                    {accommodation.advantages && accommodation.advantages.length > 0 && (
                                                        <div className="mb-4">
                                                            <h4 className="text-sm font-bold text-earth-900 dark:text-gray-100 mb-2 flex items-center gap-2">
                                                                <span>✨</span> {t("itinerary.advantages")}
                                                            </h4>
                                                            <ul className="space-y-1">
                                                                {accommodation.advantages.map((advantage: string, idx: number) => (
                                                                    <li key={idx} className="text-sm text-earth-700 dark:text-gray-200 flex items-start gap-2">
                                                                        <span className="text-plant-600 dark:text-plant-400 mt-0.5">✓</span>
                                                                        <span>{advantage}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    )}

                                                    {/* Amenities */}
                                                    {accommodation.amenities && accommodation.amenities.length > 0 && (
                                                        <div className="mb-4">
                                                            <h4 className="text-sm font-bold text-earth-900 dark:text-gray-100 mb-2">{t("itinerary.amenities")}</h4>
                                                            <div className="flex flex-wrap gap-2">
                                                                {accommodation.amenities.map((amenity: string, idx: number) => (
                                                                    <span
                                                                        key={idx}
                                                                        className="px-3 py-1 bg-sand-100 dark:bg-gray-700 text-earth-800 dark:text-gray-200 rounded-full text-xs font-medium"
                                                                    >
                                                                        {amenity}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Distance */}
                                                    {accommodation.distance && (
                                                        <div className="flex items-center gap-2 text-earth-600 dark:text-gray-300 text-sm">
                                                            <MapPin className="w-4 h-4" />
                                                            <span>{accommodation.distance}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </motion.div>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    )}

                    {/* Travel Tips & Suggestions */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="glass-card p-6 mt-8"
                    >
                        <h2 className="text-xl font-bold text-earth-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                            <span>💡</span> Yer Önerileri & İpuçları
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Tips based on location */}
                            <div className="bg-gradient-to-br from-moss-50 to-water-50 dark:from-moss-900/20 dark:to-water-900/20 rounded-xl p-5 border-2 border-moss-200 dark:border-moss-700">
                                <h3 className="font-bold text-earth-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                                    <span className="text-2xl">🎯</span>
                                    <span>Yerel İpuçları</span>
                                </h3>
                                <ul className="space-y-2 text-sm text-earth-800 dark:text-gray-200">
                                    <li className="flex items-start gap-2">
                                        <span className="text-moss-600 dark:text-moss-400 mt-0.5">•</span>
                                        <span>En yoğun saatlerden kaçınmak için sabah erken saatleri tercih edin</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-moss-600 dark:text-moss-400 mt-0.5">•</span>
                                        <span>Toplu taşıma için günlük kart almayı unutmayın - daha ekonomik!</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-moss-600 dark:text-moss-400 mt-0.5">•</span>
                                        <span>Popüler mekanlar için rezervasyon yapmanızı öneririz</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-moss-600 dark:text-moss-400 mt-0.5">•</span>
                                        <span>Hava durumunu takip edin - alternatif planlar hazırlayın</span>
                                    </li>
                                </ul>
                            </div>

                            {/* Budget Tips */}
                            <div className="bg-gradient-to-br from-sand-50 to-terracotta-50 dark:from-sand-900/20 dark:to-terracotta-900/20 rounded-xl p-5 border-2 border-sand-200 dark:border-sand-700">
                                <h3 className="font-bold text-earth-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                                    <span className="text-2xl">💰</span>
                                    <span>Bütçe Önerileri</span>
                                </h3>
                                <ul className="space-y-2 text-sm text-earth-800 dark:text-gray-200">
                                    <li className="flex items-start gap-2">
                                        <span className="text-terracotta-600 dark:text-terracotta-400 mt-0.5">•</span>
                                        <span>Öğle yemekleri için yerel lokantalara göz atın - daha uygun!</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-terracotta-600 dark:text-terracotta-400 mt-0.5">•</span>
                                        <span>Müze ve ören yerleri için kombine bilet alın</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-terracotta-600 dark:text-terracotta-400 mt-0.5">•</span>
                                        <span>Ekstra %10-15 bahşiş bütçesi ayırın</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-terracotta-600 dark:text-terracotta-400 mt-0.5">•</span>
                                        <span>Nakit ve kart kombinasyonu kullanın - bazı yerler sadece nakit!</span>
                                    </li>
                                </ul>
                            </div>

                            {/* Food Recommendations */}
                            <div className="bg-gradient-to-br from-plant-50 to-moss-50 dark:from-plant-900/20 dark:to-moss-900/20 rounded-xl p-5 border-2 border-plant-200 dark:border-plant-700">
                                <h3 className="font-bold text-earth-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                                    <span className="text-2xl">🍽️</span>
                                    <span>Lezzet Tavsiyeleri</span>
                                </h3>
                                <ul className="space-y-2 text-sm text-earth-800 dark:text-gray-200">
                                    <li className="flex items-start gap-2">
                                        <span className="text-plant-600 dark:text-plant-400 mt-0.5">•</span>
                                        <span>Yerel lezzetleri mutlaka deneyin - bölgeye özel tatlar!</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-plant-600 dark:text-plant-400 mt-0.5">•</span>
                                        <span>Sokak yemekleri genelde hem lezzetli hem ekonomik</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-plant-600 dark:text-plant-400 mt-0.5">•</span>
                                        <span>Alerjilerinizi önceden bildirin</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-plant-600 dark:text-plant-400 mt-0.5">•</span>
                                        <span>Kahve molaları için yerel kafeler keşfedin</span>
                                    </li>
                                </ul>
                            </div>

                            {/* Safety & Practical */}
                            <div className="bg-gradient-to-br from-water-50 to-sky-50 dark:from-water-900/20 dark:to-sky-900/20 rounded-xl p-5 border-2 border-water-200 dark:border-water-700">
                                <h3 className="font-bold text-earth-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                                    <span className="text-2xl">🛡️</span>
                                    <span>Güvenlik & Pratik</span>
                                </h3>
                                <ul className="space-y-2 text-sm text-earth-800 dark:text-gray-200">
                                    <li className="flex items-start gap-2">
                                        <span className="text-water-600 dark:text-water-400 mt-0.5">•</span>
                                        <span>Değerli eşyalarınızı güvenli yerlerde saklayın</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-water-600 dark:text-water-400 mt-0.5">•</span>
                                        <span>Acil durum numaralarını telefonunuza kaydedin</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-water-600 dark:text-water-400 mt-0.5">•</span>
                                        <span>Şarj aleti ve powerbank yanınızda bulunsun</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <span className="text-water-600 dark:text-water-400 mt-0.5">•</span>
                                        <span>Önemli belgelerin fotokopya/dijital kopyasını alın</span>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/* Best Time to Visit */}
                        <div className="mt-6 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl p-5 border-2 border-amber-200 dark:border-amber-700">
                            <h3 className="font-bold text-earth-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                                <span className="text-2xl">⏰</span>
                                <span>En İyi Ziyaret Zamanları</span>
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                                <div className="text-center">
                                    <p className="font-bold text-earth-900 dark:text-gray-100 mb-1">Müzeler</p>
                                    <p className="text-earth-700 dark:text-gray-300">Hafta içi sabah 10:00-12:00</p>
                                    <p className="text-xs text-earth-600 dark:text-gray-400 mt-1">(Daha az kalabalık)</p>
                                </div>
                                <div className="text-center">
                                    <p className="font-bold text-earth-900 dark:text-gray-100 mb-1">Restoranlar</p>
                                    <p className="text-earth-700 dark:text-gray-300">12:00-13:00 / 19:00-20:00</p>
                                    <p className="text-xs text-earth-600 dark:text-gray-400 mt-1">(Yemek saatleri)</p>
                                </div>
                                <div className="text-center">
                                    <p className="font-bold text-earth-900 dark:text-gray-100 mb-1">Manzara Noktaları</p>
                                    <p className="text-earth-700 dark:text-gray-300">Gün batımı (1 saat önce)</p>
                                    <p className="text-xs text-earth-600 dark:text-gray-400 mt-1">(En güzel fotoğraflar)</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Action Buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 }}
                        className="mt-8 flex gap-4 justify-center"
                    >
                        <button
                            onClick={handleStartOver}
                            className="px-6 py-3 bg-white dark:bg-gray-800 border-2 border-moss-500 dark:border-moss-400 text-earth-900 dark:text-gray-100 font-semibold rounded-xl hover:bg-moss-50 dark:hover:bg-moss-900 transition-colors flex items-center gap-2 shadow-md"
                        >
                            <HomeIcon className="w-5 h-5" />
                            <span>Yeni Rota</span>
                        </button>
                        <button
                            onClick={() => window.print()}
                            className="px-6 py-3 bg-gradient-to-r from-moss-500 to-moss-600 text-white font-semibold rounded-xl hover:shadow-xl transition-all flex items-center gap-2 shadow-md"
                        >
                            <Download className="w-5 h-5" />
                            <span>İndir / Yazdır</span>
                        </button>
                    </motion.div>
                </div >
            </div >

            {/* Place Detail Modal */}
            < ImageModal
                place={selectedPlace}
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedPlace(null);
                }
                }
            />
        </>
    );
}

