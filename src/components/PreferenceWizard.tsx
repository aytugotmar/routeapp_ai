"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    MapPin,
    Calendar,
    Clock,
    Sparkles,
    ArrowRight,
    ArrowLeft,
    Home,
    Check,
} from "lucide-react";
import NextImage from "next/image";
import LocationAutocomplete from "./LocationAutocomplete";
import { INTERESTS } from "@/lib/constants";
import { useLanguage } from "@/contexts/LanguageContext";
import type { UserPreferences, Interest } from "@/types";

interface PreferenceWizardProps {
    onSubmit: (preferences: UserPreferences) => void;
}

type WizardStep = 1 | 2 | 3 | 4;

export default function PreferenceWizard({ onSubmit }: PreferenceWizardProps) {
    const { t } = useLanguage();
    const [currentStep, setCurrentStep] = useState<WizardStep>(1);
    const [isGettingLocation, setIsGettingLocation] = useState(false);
    const [formData, setFormData] = useState<Partial<UserPreferences>>({
        location: "",
        interests: [],
        dateMode: undefined,
        justBrowsing: false,
        startDate: new Date(),
        endDate: new Date(),
        timeRangeStart: "",
        timeRangeEnd: "",
        needsAccommodation: false,
    });

    // Get current location using geolocation API
    const getCurrentLocation = async () => {
        if (!navigator.geolocation) {
            alert("Tarayıcınız konum servislerini desteklemiyor.");
            return;
        }

        setIsGettingLocation(true);
        try {
            const position = await new Promise<GeolocationPosition>((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0
                });
            });

            const { latitude, longitude } = position.coords;

            // Reverse geocoding using OpenStreetMap Nominatim (free)
            try {
                const response = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`,
                    { headers: { 'Accept-Language': 'tr' } }
                );
                const data = await response.json();

                // Extract city/district from address
                const city = data.address?.city || data.address?.town || data.address?.county || data.address?.state;
                const locationString = city || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;

                setFormData({ ...formData, location: locationString });
            } catch (error) {
                // Fallback to coordinates if geocoding fails
                setFormData({ ...formData, location: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}` });
            }
        } catch (error: any) {
            if (error.code === 1) {
                alert("Konum iznini reddettiniz. Lütfen tarayıcı ayarlarından konum iznini aktifleştirin.");
            } else {
                alert("Konum alınamadı. Lütfen manuel olarak girin.");
            }
        } finally {
            setIsGettingLocation(false);
        }
    };

    // Step navigation
    const nextStep = () => {
        if (currentStep < 4) {
            setCurrentStep((currentStep + 1) as WizardStep);
        }
    };

    const prevStep = () => {
        if (currentStep > 1) {
            setCurrentStep((currentStep - 1) as WizardStep);
        }
    };

    // Step 1: Destination
    const canProceedStep1 = formData.location && formData.location.trim().length > 0;

    // Step 2: Date Mode Selection
    const handleDateMode = (mode: "today" | "custom") => {
        const now = new Date();
        setFormData({
            ...formData,
            dateMode: mode,
            startDate: mode === "today" ? now : new Date(),
            endDate: mode === "today" ? now : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        });
        nextStep();
    };

    // Step 3: Time Configuration
    const handleJustBrowsing = () => {
        setFormData({ ...formData, justBrowsing: true });
        nextStep();
    };

    const canProceedStep3 = () => {
        if (formData.justBrowsing) return true;
        if (formData.dateMode === "today") {
            return formData.timeRangeEnd && formData.timeRangeEnd.trim().length > 0;
        }
        if (formData.dateMode === "custom") {
            return (
                formData.startDate &&
                formData.endDate &&
                formData.timeRangeStart &&
                formData.timeRangeEnd
            );
        }
        return false;
    };

    // Step 4: Interests
    const handleInterestToggle = (interest: Interest) => {
        const current = formData.interests || [];
        const updated = current.includes(interest)
            ? current.filter((i) => i !== interest)
            : [...current, interest];
        setFormData({ ...formData, interests: updated });
    };

    const handleSubmit = () => {
        if (formData.interests && formData.interests.length > 0) {
            onSubmit(formData as UserPreferences);
        }
    };

    const canSubmit = formData.interests && formData.interests.length > 0;

    // Animation variants
    const slideVariants = {
        enter: (direction: number) => ({
            x: direction > 0 ? 300 : -300,
            opacity: 0,
        }),
        center: {
            x: 0,
            opacity: 1,
        },
        exit: (direction: number) => ({
            x: direction < 0 ? 300 : -300,
            opacity: 0,
        }),
    };

    const [direction, setDirection] = useState(0);

    const goNext = () => {
        setDirection(1);
        nextStep();
    };

    const goBack = () => {
        setDirection(-1);
        prevStep();
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 py-12">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-2xl"
            >
                {/* Header */}
                <div className="text-center mb-6">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                        className="inline-block mb-3"
                    >
                        <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-lg p-2">
                            <NextImage
                                src="/logo.png"
                                alt="RotApp Logo"
                                width={80}
                                height={80}
                                className="w-full h-full object-contain"
                                priority
                            />
                        </div>
                    </motion.div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-plant-600 via-water-600 to-earth-600 bg-clip-text text-transparent mb-2">
                        {t("home.title")}
                    </h1>
                    <p className="text-earth-700 dark:text-gray-300 text-lg font-semibold mb-3">
                        {t("home.tagline")}
                    </p>

                    {/* Progress Indicator */}
                    <div className="flex justify-center gap-2 mt-4">
                        {[1, 2, 3, 4].map((step) => (
                            <div
                                key={step}
                                className={`h-2 rounded-full transition-all ${step === currentStep
                                    ? "w-12 bg-gradient-to-r from-plant-500 to-water-500"
                                    : step < currentStep
                                        ? "w-8 bg-plant-400"
                                        : "w-8 bg-earth-200 dark:bg-gray-700"
                                    }`}
                            />
                        ))}
                    </div>
                </div>

                {/* Wizard Steps */}
                <div className="glass-card p-8 min-h-[400px] relative overflow-hidden">
                    <AnimatePresence initial={false} custom={direction} mode="wait">
                        <motion.div
                            key={currentStep}
                            custom={direction}
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{
                                x: { type: "spring", stiffness: 300, damping: 30 },
                                opacity: { duration: 0.2 },
                            }}
                            className="w-full"
                        >
                            {/* Step 1: Destination */}
                            {currentStep === 1 && (
                                <div className="space-y-6">
                                    <div className="text-center mb-8">
                                        <MapPin className="w-16 h-16 mx-auto mb-4 text-plant-600" />
                                        <h2 className="text-2xl font-bold text-earth-900 dark:text-gray-100 mb-2">
                                            {t("wizard.step1.title")}
                                        </h2>
                                        <p className="text-earth-600 dark:text-gray-400">
                                            {t("wizard.step1.subtitle")}
                                        </p>
                                    </div>

                                    <div className="space-y-3">
                                        <LocationAutocomplete
                                            value={formData.location || ""}
                                            onChange={(value) =>
                                                setFormData({ ...formData, location: value })
                                            }
                                            placeholder={t("wizard.step1.placeholder")}
                                        />

                                        {/* Current Location Button */}
                                        <button
                                            type="button"
                                            onClick={getCurrentLocation}
                                            disabled={isGettingLocation}
                                            className="w-full py-3 px-4 rounded-xl bg-water-50 dark:bg-water-900/20 border-2 border-water-300 dark:border-water-700 text-water-700 dark:text-water-300 font-semibold hover:bg-water-100 dark:hover:bg-water-900/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <MapPin className="w-5 h-5" />
                                            {isGettingLocation ? "Konum alınıyor..." : "📍 Mevcut Konumu Kullan"}
                                        </button>
                                    </div>

                                    <button
                                        onClick={goNext}
                                        disabled={!canProceedStep1}
                                        className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${canProceedStep1
                                            ? "bg-gradient-to-r from-plant-500 to-water-500 text-white shadow-lg hover:shadow-xl hover:scale-[1.02]"
                                            : "bg-earth-200 dark:bg-gray-700 text-earth-400 dark:text-gray-500 cursor-not-allowed"
                                            }`}
                                    >
                                        <span>{t("wizard.step1.continue")}</span>
                                        <ArrowRight className="w-6 h-6" />
                                    </button>
                                </div>
                            )}

                            {/* Step 2: Date Selection */}
                            {currentStep === 2 && (
                                <div className="space-y-6">
                                    <div className="text-center mb-8">
                                        <Calendar className="w-16 h-16 mx-auto mb-4 text-water-600" />
                                        <h2 className="text-2xl font-bold text-earth-900 dark:text-gray-100 mb-2">
                                            {t("wizard.step2.title")}
                                        </h2>
                                        <p className="text-earth-600 dark:text-gray-400">
                                            {t("wizard.step2.subtitle")}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => handleDateMode("today")}
                                            className="p-8 rounded-2xl bg-gradient-to-br from-plant-50 to-plant-100 dark:from-plant-900/20 dark:to-plant-800/20 border-2 border-plant-300 dark:border-plant-700 hover:border-plant-500 dark:hover:border-plant-500 transition-all"
                                        >
                                            <Calendar className="w-12 h-12 mx-auto mb-4 text-plant-600" />
                                            <h3 className="text-xl font-bold text-earth-900 dark:text-gray-100 mb-2">
                                                {t("wizard.step2.today")}
                                            </h3>
                                            <p className="text-earth-600 dark:text-gray-400 text-sm">
                                                {t("wizard.step2.todayDesc")}
                                            </p>
                                        </motion.button>

                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => handleDateMode("custom")}
                                            className="p-8 rounded-2xl bg-gradient-to-br from-water-50 to-water-100 dark:from-water-900/20 dark:to-water-800/20 border-2 border-water-300 dark:border-water-700 hover:border-water-500 dark:hover:border-water-500 transition-all"
                                        >
                                            <Clock className="w-12 h-12 mx-auto mb-4 text-water-600" />
                                            <h3 className="text-xl font-bold text-earth-900 dark:text-gray-100 mb-2">
                                                {t("wizard.step2.custom")}
                                            </h3>
                                            <p className="text-earth-600 dark:text-gray-400 text-sm">
                                                {t("wizard.step2.customDesc")}
                                            </p>
                                        </motion.button>
                                    </div>

                                    <button
                                        onClick={goBack}
                                        className="w-full py-3 rounded-xl text-earth-700 dark:text-gray-300 font-semibold hover:bg-earth-100 dark:hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
                                    >
                                        <ArrowLeft className="w-5 h-5" />
                                        <span>{t("wizard.back")}</span>
                                    </button>
                                </div>
                            )}

                            {/* Step 3: Time Configuration */}
                            {currentStep === 3 && (
                                <div className="space-y-6">
                                    <div className="text-center mb-8">
                                        <Clock className="w-16 h-16 mx-auto mb-4 text-terracotta-600" />
                                        <h2 className="text-2xl font-bold text-earth-900 dark:text-gray-100 mb-2">
                                            {formData.dateMode === "today"
                                                ? t("wizard.step3.titleToday")
                                                : t("wizard.step3.titleCustom")}
                                        </h2>
                                        <p className="text-earth-600 dark:text-gray-400">
                                            {formData.dateMode === "today"
                                                ? t("wizard.step3.subtitleToday")
                                                : t("wizard.step3.subtitleCustom")}
                                        </p>
                                    </div>

                                    {/* Today Mode */}
                                    {formData.dateMode === "today" && (
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-earth-900 dark:text-gray-100 font-semibold mb-2">
                                                    {t("wizard.step3.endTime")}
                                                </label>
                                                <input
                                                    type="time"
                                                    value={formData.timeRangeEnd || ""}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            timeRangeEnd: e.target.value,
                                                            justBrowsing: false,
                                                        })
                                                    }
                                                    className="w-full px-4 py-3 rounded-xl bg-white/80 dark:bg-gray-800/90 border-2 border-earth-300 dark:border-gray-600 focus:border-plant-500 dark:focus:border-plant-400 focus:outline-none text-earth-900 dark:text-gray-100 text-lg font-semibold"
                                                />
                                            </div>

                                            <div className="relative py-4">
                                                <div className="absolute inset-0 flex items-center">
                                                    <div className="w-full border-t border-earth-300 dark:border-gray-600"></div>
                                                </div>
                                                <div className="relative flex justify-center">
                                                    <span className="px-4 bg-white dark:bg-gray-900 text-earth-500 dark:text-gray-400 text-sm font-semibold">
                                                        {t("wizard.step3.or")}
                                                    </span>
                                                </div>
                                            </div>

                                            <button
                                                onClick={handleJustBrowsing}
                                                className="w-full py-4 rounded-2xl bg-gradient-to-r from-sand-500 to-terracotta-500 text-white font-bold text-lg hover:shadow-lg transition-all"
                                            >
                                                {t("wizard.step3.browsing")}
                                            </button>
                                        </div>
                                    )}

                                    {/* Custom Date Mode */}
                                    {formData.dateMode === "custom" && (
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-earth-900 dark:text-gray-100 font-semibold mb-2 text-sm">
                                                        {t("wizard.step3.startDate")}
                                                    </label>
                                                    <input
                                                        type="date"
                                                        value={
                                                            formData.startDate
                                                                ? formData.startDate
                                                                    .toISOString()
                                                                    .split("T")[0]
                                                                : ""
                                                        }
                                                        onChange={(e) =>
                                                            setFormData({
                                                                ...formData,
                                                                startDate: new Date(e.target.value),
                                                            })
                                                        }
                                                        className="w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-gray-800/90 border-2 border-earth-300 dark:border-gray-600 focus:border-water-500 dark:focus:border-water-400 focus:outline-none text-earth-900 dark:text-gray-100"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-earth-900 dark:text-gray-100 font-semibold mb-2 text-sm">
                                                        {t("wizard.step3.endDate")}
                                                    </label>
                                                    <input
                                                        type="date"
                                                        value={
                                                            formData.endDate
                                                                ? formData.endDate.toISOString().split("T")[0]
                                                                : ""
                                                        }
                                                        onChange={(e) =>
                                                            setFormData({
                                                                ...formData,
                                                                endDate: new Date(e.target.value),
                                                            })
                                                        }
                                                        className="w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-gray-800/90 border-2 border-earth-300 dark:border-gray-600 focus:border-water-500 dark:focus:border-water-400 focus:outline-none text-earth-900 dark:text-gray-100"
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-earth-900 dark:text-gray-100 font-semibold mb-2 text-sm">
                                                        {t("wizard.step3.startTime")}
                                                    </label>
                                                    <input
                                                        type="time"
                                                        value={formData.timeRangeStart || ""}
                                                        onChange={(e) =>
                                                            setFormData({
                                                                ...formData,
                                                                timeRangeStart: e.target.value,
                                                            })
                                                        }
                                                        className="w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-gray-800/90 border-2 border-earth-300 dark:border-gray-600 focus:border-water-500 dark:focus:border-water-400 focus:outline-none text-earth-900 dark:text-gray-100"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-earth-900 dark:text-gray-100 font-semibold mb-2 text-sm">
                                                        {t("wizard.step3.endTime")}
                                                    </label>
                                                    <input
                                                        type="time"
                                                        value={formData.timeRangeEnd || ""}
                                                        onChange={(e) =>
                                                            setFormData({
                                                                ...formData,
                                                                timeRangeEnd: e.target.value,
                                                            })
                                                        }
                                                        className="w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-gray-800/90 border-2 border-earth-300 dark:border-gray-600 focus:border-water-500 dark:focus:border-water-400 focus:outline-none text-earth-900 dark:text-gray-100"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex gap-3">
                                        <button
                                            onClick={goBack}
                                            className="flex-1 py-3 rounded-xl text-earth-700 dark:text-gray-300 font-semibold hover:bg-earth-100 dark:hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
                                        >
                                            <ArrowLeft className="w-5 h-5" />
                                            <span>Geri</span>
                                        </button>

                                        <button
                                            onClick={goNext}
                                            disabled={!canProceedStep3()}
                                            className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${canProceedStep3()
                                                ? "bg-gradient-to-r from-plant-500 to-water-500 text-white shadow-lg hover:shadow-xl"
                                                : "bg-earth-200 dark:bg-gray-700 text-earth-400 dark:text-gray-500 cursor-not-allowed"
                                                }`}
                                        >
                                            <span>{t("wizard.continue")}</span>
                                            <ArrowRight className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Step 4: Interests */}
                            {currentStep === 4 && (
                                <div className="space-y-6">
                                    <div className="text-center mb-8">
                                        <Sparkles className="w-16 h-16 mx-auto mb-4 text-plant-600" />
                                        <h2 className="text-2xl font-bold text-earth-900 dark:text-gray-100 mb-2">
                                            {t("wizard.step4.title")}
                                        </h2>
                                        <p className="text-earth-600 dark:text-gray-400">
                                            {t("wizard.step4.subtitle")}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-3">
                                        {INTERESTS.map((interest) => {
                                            const isSelected = formData.interests?.includes(interest.id);
                                            return (
                                                <button
                                                    key={interest.id}
                                                    type="button"
                                                    onClick={() => handleInterestToggle(interest.id)}
                                                    className={`px-4 py-3 rounded-xl text-sm font-semibold transition-all ${isSelected
                                                        ? "bg-gradient-to-br from-plant-500 to-plant-600 text-white shadow-lg scale-105"
                                                        : "bg-white/70 dark:bg-gray-800/70 text-earth-700 dark:text-gray-200 hover:bg-white/90 dark:hover:bg-gray-700/90 border-2 border-earth-300 dark:border-gray-600 hover:border-plant-400 dark:hover:border-plant-500"
                                                        }`}
                                                >
                                                    <span className="mr-2">{interest.emoji}</span>
                                                    {interest.label}
                                                </button>
                                            );
                                        })}

                                        {/* Accommodation as Interest */}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setFormData({
                                                    ...formData,
                                                    needsAccommodation: !formData.needsAccommodation,
                                                })
                                            }
                                            className={`px-4 py-3 rounded-xl text-sm font-semibold transition-all ${formData.needsAccommodation
                                                ? "bg-gradient-to-br from-water-500 to-water-600 text-white shadow-lg scale-105"
                                                : "bg-white/70 dark:bg-gray-800/70 text-earth-700 dark:text-gray-200 hover:bg-white/90 dark:hover:bg-gray-700/90 border-2 border-earth-300 dark:border-gray-600 hover:border-water-400 dark:hover:border-water-500"
                                                }`}
                                        >
                                            <Home className="w-4 h-4 inline-block mr-2" />
                                            {t("wizard.step4.accommodation")}
                                        </button>
                                    </div>

                                    {formData.interests && formData.interests.length > 0 && (
                                        <div className="mt-4 p-4 bg-plant-50 dark:bg-plant-900/20 rounded-xl">
                                            <p className="text-plant-700 dark:text-plant-400 text-sm font-semibold">
                                                ✨ {formData.interests.length} {t("wizard.step4.selected")}
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex gap-3">
                                        <button
                                            onClick={goBack}
                                            className="flex-1 py-3 rounded-xl text-earth-700 dark:text-gray-300 font-semibold hover:bg-earth-100 dark:hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
                                        >
                                            <ArrowLeft className="w-5 h-5" />
                                            <span>Geri</span>
                                        </button>

                                        <button
                                            onClick={handleSubmit}
                                            disabled={!canSubmit}
                                            className={`flex-1 py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${canSubmit
                                                ? "bg-gradient-to-r from-plant-500 via-water-500 to-plant-500 text-white shadow-2xl hover:shadow-3xl hover:scale-[1.02]"
                                                : "bg-earth-200 dark:bg-gray-700 text-earth-400 dark:text-gray-500 cursor-not-allowed"
                                                }`}
                                        >
                                            <span>{t("wizard.step4.discover")}</span>
                                            <ArrowRight className="w-6 h-6" strokeWidth={3} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>

                <p className="text-center mt-6 text-earth-700 dark:text-gray-300 text-sm font-medium">
                    ✨ {t("home.description")}
                </p>
            </motion.div>
        </div>
    );
}
