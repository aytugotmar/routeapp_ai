"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useLanguage } from "@/contexts/LanguageContext";
import LoadingState from "@/components/LoadingState";

const travelHints = {
    tr: [
        "💡 İpucu: Yerel kafelerde kahve içmek, şehri daha iyi tanımanızı sağlar",
        "🌍 İpucu: Sabah erken saatlerde turistik yerleri ziyaret edin, kalabalıktan kaçının",
        "📸 İpucu: Gün batımı için en iyi manzara noktalarını planınızda kontrol edin",
        "🍽️ İpucu: Yerel restoranlar genellikle öğlen saatlerinde daha uygun fiyatlıdır",
        "🚶 İpucu: Yürüyerek keşfetmek, şehrin ruhunu hissetmenin en iyi yolu",
        "🎒 İpucu: Yanınızda her zaman su ve küçük atıştırmalıklar bulundurun",
        "🗺️ İpucu: Harita yerine yerel halktan yol tarifi almak eğlenceli olabilir",
        "⏰ İpucu: Popüler mekanlar için rezervasyon yapmayı unutmayın",
        "🌟 İpucu: Planınızda esneklik bırakın, spontane keşiflere açık olun",
        "📱 İpucu: Mekanların çalışma saatlerini önceden kontrol edin"
    ],
    en: [
        "💡 Tip: Having coffee at local cafes helps you know the city better",
        "🌍 Tip: Visit tourist spots early in the morning to avoid crowds",
        "📸 Tip: Check your plan for the best sunset viewpoints",
        "🍽️ Tip: Local restaurants are usually more affordable during lunch hours",
        "🚶 Tip: Walking is the best way to feel the soul of the city",
        "🎒 Tip: Always carry water and small snacks with you",
        "🗺️ Tip: Asking locals for directions can be more fun than using maps",
        "⏰ Tip: Don't forget to make reservations for popular venues",
        "🌟 Tip: Keep flexibility in your plan, be open to spontaneous discoveries",
        "📱 Tip: Check opening hours of places in advance"
    ]
};

export default function ItineraryLoadingScreen() {
    const { language } = useLanguage();
    const [currentHint, setCurrentHint] = useState(0);
    const hints = travelHints[language as keyof typeof travelHints] || travelHints.en;

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentHint((prev) => (prev + 1) % hints.length);
        }, 3000); // Her 3 saniyede bir ipucu değiştir

        return () => clearInterval(interval);
    }, [hints.length]);

    return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-sand-50 via-sand-100 to-plant-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center px-4"
            >
                {/* Animated Logo */}
                <motion.div
                    animate={{
                        rotate: [0, 360],
                        scale: [1, 1.1, 1],
                    }}
                    transition={{
                        rotate: { duration: 3, repeat: Infinity, ease: "linear" },
                        scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                    }}
                    className="inline-block mb-8"
                >
                    <div className="w-32 h-32 bg-white dark:bg-gray-700 rounded-3xl flex items-center justify-center shadow-2xl p-4">
                        <Image
                            src="/logo.png"
                            alt="RotApp"
                            width={120}
                            height={120}
                            className="w-full h-full object-contain"
                            priority
                        />
                    </div>
                </motion.div>

                {/* Enhanced Loading with Timer */}
                <LoadingState
                    message={language === "tr" ? "Rotanız Hazırlanıyor..." : "Preparing Your Route..."}
                    estimatedSeconds={25}
                    subMessage={language === "tr"
                        ? "Zevkinize uygun yerler ve detaylı zaman çizelgesi oluşturuluyor"
                        : "Creating places matching your preferences and detailed timeline"
                    }
                />

                <div className="h-8" /> {/* Spacer */}

                {/* Rotating Hints */}
                <div className="h-16 flex items-center justify-center">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentHint}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.5 }}
                            className="max-w-md mx-auto"
                        >
                            <p className="text-earth-700 dark:text-gray-300 text-sm font-medium px-6 py-3 bg-white/60 dark:bg-gray-800/60 rounded-xl backdrop-blur-sm">
                                {hints[currentHint]}
                            </p>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Pulsing Dots */}
                <div className="flex items-center justify-center gap-2 mt-8">
                    {[0, 1, 2].map((i) => (
                        <motion.div
                            key={i}
                            animate={{
                                scale: [1, 1.5, 1],
                                opacity: [0.3, 1, 0.3],
                            }}
                            transition={{
                                duration: 1.5,
                                repeat: Infinity,
                                delay: i * 0.2,
                            }}
                            className="w-2 h-2 rounded-full bg-gradient-to-r from-plant-500 to-water-500"
                        />
                    ))}
                </div>
            </motion.div>
        </div>
    );
}
