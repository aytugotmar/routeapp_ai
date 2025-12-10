"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface LazyImageProps {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    className?: string;
    priority?: boolean;
}

export default function LazyImage({ src, alt, width, height, className = "", priority = false }: LazyImageProps) {
    const [isLoading, setIsLoading] = useState(true);
    const [isInView, setIsInView] = useState(false);
    const [error, setError] = useState(false);
    const imgRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (priority) {
            setIsInView(true);
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsInView(true);
                    observer.disconnect();
                }
            },
            {
                rootMargin: "50px",
            }
        );

        if (imgRef.current) {
            observer.observe(imgRef.current);
        }

        return () => {
            observer.disconnect();
        };
    }, [priority]);

    return (
        <div ref={imgRef} className={`relative overflow-hidden ${className}`}>
            <AnimatePresence mode="wait">
                {isLoading && (
                    <motion.div
                        key="skeleton"
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-gradient-to-br from-earth-200 via-sand-200 to-plant-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700"
                    >
                        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                    </motion.div>
                )}
            </AnimatePresence>

            {isInView && !error && (
                <img
                    src={src}
                    alt={alt}
                    width={width || 800}
                    height={height || 400}
                    className={className}
                    onLoad={() => setIsLoading(false)}
                    onError={() => {
                        setError(true);
                        setIsLoading(false);
                    }}
                    loading={priority ? "eager" : "lazy"}
                />
            )}

            {error && (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-earth-100 to-sand-100 dark:from-gray-800 dark:to-gray-700">
                    <div className="text-center">
                        <span className="text-4xl mb-2">🖼️</span>
                        <p className="text-xs text-earth-600 dark:text-gray-400">Görsel yüklenemedi</p>
                    </div>
                </div>
            )}
        </div>
    );
}
