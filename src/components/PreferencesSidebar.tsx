"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    ChevronLeft,
    ChevronRight,
    MapPin,
    Calendar,
    Users,
    DollarSign,
    Utensils,
    Coffee,
    Beer,
    Sun,
    Cloud,
    Edit2,
    X,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface PreferencesSidebarProps {
    preferences: {
        location: string;
        startDate: string;
        endDate: string;
        numberOfPeople: number;
        budget: string;
        dietaryRestrictions?: string[];
        interests?: string[];
        mealTypes?: string[];
        weatherPreference?: string;
        pace?: string;
    };
    onEdit: () => void;
}

export default function PreferencesSidebar({ preferences, onEdit }: PreferencesSidebarProps) {
    const { t } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);

    const getBudgetLabel = (budget: string) => {
        const budgetMap: Record<string, string> = {
            budget: "💰 " + t("preferences.budget.options.budget"),
            moderate: "💰💰 " + t("preferences.budget.options.moderate"),
            luxury: "💰💰💰 " + t("preferences.budget.options.luxury"),
        };
        return budgetMap[budget] || budget;
    };

    const getPaceLabel = (pace: string) => {
        const paceMap: Record<string, string> = {
            relaxed: "🐢 " + t("preferences.pace.options.relaxed"),
            moderate: "🚶 " + t("preferences.pace.options.moderate"),
            fast: "🏃 " + t("preferences.pace.options.fast"),
        };
        return paceMap[pace] || pace;
    };

    const getWeatherIcon = (weather?: string) => {
        if (weather === "sunny") return <Sun className="w-4 h-4" />;
        if (weather === "cloudy") return <Cloud className="w-4 h-4" />;
        return <Sun className="w-4 h-4" />;
    };

    const getMealIcon = (meal: string) => {
        if (meal.includes("breakfast") || meal.includes("Kahvaltı")) return <Coffee className="w-4 h-4" />;
        if (meal.includes("lunch") || meal.includes("Öğle")) return <Utensils className="w-4 h-4" />;
        if (meal.includes("dinner") || meal.includes("Akşam")) return <Utensils className="w-4 h-4" />;
        if (meal.includes("drinks") || meal.includes("İçecek")) return <Beer className="w-4 h-4" />;
        return <Utensils className="w-4 h-4" />;
    };

    return (
        <>
            {/* Toggle Button */}
            <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => setIsOpen(!isOpen)}
                className="fixed top-24 left-0 z-40 bg-gradient-to-r from-plant-500 to-water-500 text-white p-3 rounded-r-xl shadow-lg hover:from-plant-600 hover:to-water-600 transition-all"
                aria-label={isOpen ? "Close preferences" : "Open preferences"}
            >
                {isOpen ? <ChevronLeft className="w-6 h-6" /> : <ChevronRight className="w-6 h-6" />}
            </motion.button>

            {/* Sidebar */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                        />

                        {/* Sidebar Content */}
                        <motion.aside
                            initial={{ x: -320 }}
                            animate={{ x: 0 }}
                            exit={{ x: -320 }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="fixed top-0 left-0 h-full w-80 bg-white dark:bg-gray-800 shadow-2xl z-50 overflow-y-auto"
                        >
                            <div className="p-6 space-y-6">
                                {/* Header */}
                                <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 pb-4">
                                    <h2 className="text-2xl font-bold text-earth-900 dark:text-gray-100">
                                        {t("preferences.yourPreferences")}
                                    </h2>
                                    <button
                                        onClick={() => setIsOpen(false)}
                                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                        aria-label="Close"
                                    >
                                        <X className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                                    </button>
                                </div>

                                {/* Edit Button */}
                                <button
                                    onClick={() => {
                                        setIsOpen(false);
                                        onEdit();
                                    }}
                                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-plant-500 to-water-500 text-white py-3 px-4 rounded-xl hover:from-plant-600 hover:to-water-600 transition-all shadow-md font-semibold"
                                >
                                    <Edit2 className="w-5 h-5" />
                                    {t("preferences.editPreferences")}
                                </button>

                                {/* Preferences List */}
                                <div className="space-y-4">
                                    {/* Location */}
                                    <div className="bg-sand-50 dark:bg-gray-700 p-4 rounded-xl">
                                        <div className="flex items-center gap-2 mb-2">
                                            <MapPin className="w-5 h-5 text-plant-600 dark:text-plant-400" />
                                            <h3 className="font-semibold text-earth-900 dark:text-gray-100">
                                                {t("preferences.destination.label")}
                                            </h3>
                                        </div>
                                        <p className="text-earth-700 dark:text-gray-300 ml-7">{preferences.location}</p>
                                    </div>

                                    {/* Dates */}
                                    <div className="bg-sand-50 dark:bg-gray-700 p-4 rounded-xl">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Calendar className="w-5 h-5 text-water-600 dark:text-water-400" />
                                            <h3 className="font-semibold text-earth-900 dark:text-gray-100">
                                                {t("preferences.dates.label")}
                                            </h3>
                                        </div>
                                        <p className="text-earth-700 dark:text-gray-300 ml-7">
                                            {new Date(preferences.startDate).toLocaleDateString()} -{" "}
                                            {new Date(preferences.endDate).toLocaleDateString()}
                                        </p>
                                    </div>

                                    {/* People */}
                                    <div className="bg-sand-50 dark:bg-gray-700 p-4 rounded-xl">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Users className="w-5 h-5 text-earth-600 dark:text-earth-400" />
                                            <h3 className="font-semibold text-earth-900 dark:text-gray-100">
                                                {t("preferences.people.label")}
                                            </h3>
                                        </div>
                                        <p className="text-earth-700 dark:text-gray-300 ml-7">
                                            {preferences.numberOfPeople} {t("preferences.people.unit")}
                                        </p>
                                    </div>

                                    {/* Budget */}
                                    <div className="bg-sand-50 dark:bg-gray-700 p-4 rounded-xl">
                                        <div className="flex items-center gap-2 mb-2">
                                            <DollarSign className="w-5 h-5 text-plant-600 dark:text-plant-400" />
                                            <h3 className="font-semibold text-earth-900 dark:text-gray-100">
                                                {t("preferences.budget.label")}
                                            </h3>
                                        </div>
                                        <p className="text-earth-700 dark:text-gray-300 ml-7">{getBudgetLabel(preferences.budget)}</p>
                                    </div>

                                    {/* Pace */}
                                    {preferences.pace && (
                                        <div className="bg-sand-50 dark:bg-gray-700 p-4 rounded-xl">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Sun className="w-5 h-5 text-water-600 dark:text-water-400" />
                                                <h3 className="font-semibold text-earth-900 dark:text-gray-100">
                                                    {t("preferences.pace.label")}
                                                </h3>
                                            </div>
                                            <p className="text-earth-700 dark:text-gray-300 ml-7">{getPaceLabel(preferences.pace)}</p>
                                        </div>
                                    )}

                                    {/* Meal Types */}
                                    {preferences.mealTypes && preferences.mealTypes.length > 0 && (
                                        <div className="bg-sand-50 dark:bg-gray-700 p-4 rounded-xl">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Utensils className="w-5 h-5 text-earth-600 dark:text-earth-400" />
                                                <h3 className="font-semibold text-earth-900 dark:text-gray-100">
                                                    {t("preferences.mealTypes.label")}
                                                </h3>
                                            </div>
                                            <div className="flex flex-wrap gap-2 ml-7">
                                                {preferences.mealTypes.map((meal, index) => (
                                                    <span
                                                        key={index}
                                                        className="flex items-center gap-1 bg-white dark:bg-gray-600 px-3 py-1 rounded-full text-sm text-earth-700 dark:text-gray-200"
                                                    >
                                                        {getMealIcon(meal)}
                                                        {meal}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Dietary Restrictions */}
                                    {preferences.dietaryRestrictions && preferences.dietaryRestrictions.length > 0 && (
                                        <div className="bg-sand-50 dark:bg-gray-700 p-4 rounded-xl">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Utensils className="w-5 h-5 text-plant-600 dark:text-plant-400" />
                                                <h3 className="font-semibold text-earth-900 dark:text-gray-100">
                                                    {t("preferences.dietary.label")}
                                                </h3>
                                            </div>
                                            <div className="flex flex-wrap gap-2 ml-7">
                                                {preferences.dietaryRestrictions.map((restriction, index) => (
                                                    <span
                                                        key={index}
                                                        className="bg-white dark:bg-gray-600 px-3 py-1 rounded-full text-sm text-earth-700 dark:text-gray-200"
                                                    >
                                                        {restriction}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Interests */}
                                    {preferences.interests && preferences.interests.length > 0 && (
                                        <div className="bg-sand-50 dark:bg-gray-700 p-4 rounded-xl">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Sun className="w-5 h-5 text-water-600 dark:text-water-400" />
                                                <h3 className="font-semibold text-earth-900 dark:text-gray-100">
                                                    {t("preferences.interests.label")}
                                                </h3>
                                            </div>
                                            <div className="flex flex-wrap gap-2 ml-7">
                                                {preferences.interests.map((interest, index) => (
                                                    <span
                                                        key={index}
                                                        className="bg-white dark:bg-gray-600 px-3 py-1 rounded-full text-sm text-earth-700 dark:text-gray-200"
                                                    >
                                                        {interest}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Weather Preference */}
                                    {preferences.weatherPreference && (
                                        <div className="bg-sand-50 dark:bg-gray-700 p-4 rounded-xl">
                                            <div className="flex items-center gap-2 mb-2">
                                                {getWeatherIcon(preferences.weatherPreference)}
                                                <h3 className="font-semibold text-earth-900 dark:text-gray-100">
                                                    {t("preferences.weather.label")}
                                                </h3>
                                            </div>
                                            <p className="text-earth-700 dark:text-gray-300 ml-7 capitalize">{preferences.weatherPreference}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
