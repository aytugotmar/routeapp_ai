"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface LoadingStateProps {
    message: string;
    estimatedSeconds: number; // Estimated time in seconds
    subMessage?: string;
}

/**
 * Reusable loading component with countdown timer
 * Shows estimated time and transitions to "Almost there" when timer completes
 */
export default function LoadingState({
    message,
    estimatedSeconds,
    subMessage
}: LoadingStateProps) {
    const [timeRemaining, setTimeRemaining] = useState(estimatedSeconds);
    const [showFallback, setShowFallback] = useState(false);

    useEffect(() => {
        setTimeRemaining(estimatedSeconds);
        setShowFallback(false);
    }, [estimatedSeconds]);

    useEffect(() => {
        if (timeRemaining <= 0) {
            setShowFallback(true);
            return;
        }

        const timer = setInterval(() => {
            setTimeRemaining((prev) => {
                if (prev <= 1) {
                    setShowFallback(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [timeRemaining]);

    const progressPercentage = ((estimatedSeconds - timeRemaining) / estimatedSeconds) * 100;

    return (
        <div className="flex flex-col items-center justify-center gap-4 p-6">
            {/* Spinner */}
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
                <Loader2 className="w-12 h-12 text-water-600 dark:text-water-400" />
            </motion.div>

            {/* Main Message */}
            <div className="text-center space-y-2">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    {message}
                </h3>

                {subMessage && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        {subMessage}
                    </p>
                )}

                {/* Timer Display */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm font-medium text-water-700 dark:text-water-300"
                >
                    {!showFallback ? (
                        <>
                            ⏱️ Tahmini süre: <span className="font-bold">{timeRemaining} saniye</span>
                        </>
                    ) : (
                        <motion.span
                            initial={{ scale: 0.9 }}
                            animate={{ scale: [1, 1.05, 1] }}
                            transition={{ duration: 1, repeat: Infinity }}
                            className="text-amber-600 dark:text-amber-400"
                        >
                            ✨ Neredeyse hazır... son dokunuşlar yapılıyor
                        </motion.span>
                    )}
                </motion.div>
            </div>

            {/* Progress Bar */}
            <div className="w-full max-w-xs">
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{
                            width: showFallback ? "100%" : `${Math.min(progressPercentage, 100)}%`
                        }}
                        transition={{ duration: 0.3 }}
                        className={`h-full rounded-full ${showFallback
                            ? "bg-gradient-to-r from-amber-500 to-amber-600"
                            : "bg-gradient-to-r from-water-500 to-water-600"
                            }`}
                    />
                </div>

                {/* Progress Percentage */}
                <div className="mt-1 text-xs text-center text-gray-500 dark:text-gray-400">
                    {showFallback ? "99%" : `${Math.floor(progressPercentage)}%`}
                </div>
            </div>
        </div>
    );
}
