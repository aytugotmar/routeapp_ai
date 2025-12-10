"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useState, useEffect } from "react";

interface LoadingAnimationProps {
    message?: string;
    estimatedTime?: string; // örn: "8-12 saniye"
}

const loadingTips = [
    { icon: "🗺️", text: "Harika mekanlar keşfediliyor..." },
    { icon: "🎯", text: "Tercihlerinize uygun yerler bulunuyor..." },
    { icon: "✨", text: "Kişiselleştirilmiş rota oluşturuluyor..." },
    { icon: "🎨", text: "En iyi deneyim hazırlanıyor..." },
    { icon: "🚀", text: "Yapay zeka planınızı optimize ediyor..." },
];

export default function LoadingAnimation({ message = "RotApp hazırlık yapıyor...", estimatedTime }: LoadingAnimationProps) {
    const [tipIndex, setTipIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setTipIndex((prev) => (prev + 1) % loadingTips.length);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-moss-50 via-sand-50 to-water-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 relative overflow-hidden">
            {/* Animated background blobs */}
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    rotate: [0, 90, 0],
                    opacity: [0.1, 0.2, 0.1],
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-20 left-20 w-96 h-96 bg-moss-300 dark:bg-moss-900 rounded-full blur-3xl"
            />
            <motion.div
                animate={{
                    scale: [1.2, 1, 1.2],
                    rotate: [90, 0, 90],
                    opacity: [0.1, 0.2, 0.1],
                }}
                transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute bottom-20 right-20 w-96 h-96 bg-water-300 dark:bg-water-900 rounded-full blur-3xl"
            />

            <div className="text-center relative z-10">
                {/* Animated Logo Container with Modern Effects */}
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
                    className="relative mb-12"
                >
                    {/* Outer rotating ring - particles */}
                    <motion.div className="absolute inset-0 -m-16">
                        {[...Array(12)].map((_, i) => (
                            <motion.div
                                key={i}
                                animate={{
                                    rotate: 360,
                                }}
                                transition={{
                                    duration: 8,
                                    repeat: Infinity,
                                    ease: "linear",
                                    delay: i * 0.1,
                                }}
                                className="absolute"
                                style={{
                                    left: '50%',
                                    top: '50%',
                                    transformOrigin: `0 ${60 + i * 2}px`,
                                }}
                            >
                                <div
                                    className="w-2 h-2 rounded-full bg-gradient-to-r from-moss-500 to-water-500"
                                    style={{
                                        opacity: 0.6 - i * 0.05,
                                    }}
                                />
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* Middle pulsing glow */}
                    <motion.div
                        animate={{
                            scale: [1, 1.3, 1],
                            opacity: [0.2, 0.4, 0.2],
                        }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute inset-0 -m-8"
                    >
                        <div className="w-40 h-40 rounded-full bg-gradient-to-r from-moss-400 via-water-400 to-moss-500 blur-2xl"></div>
                    </motion.div>

                    {/* Spinning hexagon background */}
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-0 -m-3 flex items-center justify-center"
                    >
                        <div className="w-32 h-32 rotate-45 bg-gradient-to-br from-moss-200/30 to-water-200/30 dark:from-moss-800/20 dark:to-water-800/20 rounded-2xl"></div>
                    </motion.div>

                    {/* Logo with 3D effect */}
                    <motion.div
                        animate={{
                            y: [0, -10, 0],
                        }}
                        transition={{
                            duration: 3,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className="relative w-28 h-28 mx-auto bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl shadow-2xl p-5 flex items-center justify-center border-4 border-white/50 dark:border-gray-700/50"
                    >
                        <motion.div
                            animate={{
                                rotate: [0, 5, -5, 0],
                            }}
                            transition={{
                                duration: 4,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                        >
                            <Image
                                src="/logo.png"
                                alt="RotApp"
                                width={72}
                                height={72}
                                className="w-full h-full object-contain drop-shadow-lg"
                            />
                        </motion.div>
                    </motion.div>
                </motion.div>

                {/* Main Loading Text with Gradient */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                >
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-moss-600 via-water-600 to-earth-600 dark:from-moss-400 dark:via-water-400 dark:to-earth-400 bg-clip-text text-transparent mb-3">
                        {message}
                    </h2>
                    {estimatedTime && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                            ⏱️ Tahmini bekleme: {estimatedTime}
                        </p>
                    )}

                    {/* Wave loading indicator */}
                    <div className="flex justify-center gap-1.5 mt-6 mb-8">
                        {[0, 1, 2, 3, 4].map((i) => (
                            <motion.div
                                key={i}
                                animate={{
                                    height: [8, 24, 8],
                                }}
                                transition={{
                                    duration: 1.2,
                                    repeat: Infinity,
                                    delay: i * 0.15,
                                    ease: "easeInOut",
                                }}
                                className="w-1.5 rounded-full bg-gradient-to-t from-moss-500 via-water-500 to-moss-600"
                            />
                        ))}
                    </div>
                </motion.div>

                {/* Progress Section with Tip Rotation */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="mt-8 space-y-6"
                >
                    {/* Rotating Tips */}
                    <div className="h-16 flex items-center justify-center">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={tipIndex}
                                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -20, scale: 0.9 }}
                                transition={{ duration: 0.5 }}
                                className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm px-8 py-4 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700"
                            >
                                <p className="text-base font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-3">
                                    <span className="text-2xl">{loadingTips[tipIndex].icon}</span>
                                    <span>{loadingTips[tipIndex].text}</span>
                                </p>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Modern Progress Bar */}
                    <div className="w-80 mx-auto">
                        <div className="h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden shadow-inner">
                            <motion.div
                                initial={{ width: "0%" }}
                                animate={{ width: "100%" }}
                                transition={{
                                    duration: 2.5,
                                    ease: "easeOut",
                                    repeat: Infinity,
                                    repeatDelay: 0.5
                                }}
                                className="h-full bg-gradient-to-r from-moss-500 via-water-500 to-moss-600 shadow-lg"
                            />
                        </div>
                    </div>

                    {/* Status indicators */}
                    <div className="flex justify-center gap-2 mt-4">
                        {[0, 1, 2, 3].map((i) => (
                            <motion.div
                                key={i}
                                animate={{
                                    scale: [1, 1.2, 1],
                                    opacity: [0.5, 1, 0.5],
                                }}
                                transition={{
                                    duration: 2,
                                    repeat: Infinity,
                                    delay: i * 0.3,
                                }}
                                className="w-2 h-2 rounded-full bg-moss-500"
                            />
                        ))}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
