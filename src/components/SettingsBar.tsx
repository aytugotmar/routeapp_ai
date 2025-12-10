"use client";

import { useState, useEffect } from "react";
import { useLanguage, Language } from "@/contexts/LanguageContext";
import { useTheme } from "@/lib/theme/ThemeContext";
import { Globe, Sun, Moon } from "lucide-react";
import { motion } from "framer-motion";

export default function SettingsBar() {
    const [mounted, setMounted] = useState(false);
    const { language, setLanguage, t } = useLanguage();
    const { theme, toggleTheme } = useTheme();

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed top-4 right-4 z-50 flex items-center gap-2"
        >
            {/* Language Toggle */}
            <button
                onClick={() => setLanguage(language === "tr" ? "en" : "tr")}
                className="flex items-center gap-2 px-4 py-2 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl border-2 border-earth-300 dark:border-gray-600 hover:border-water-500 dark:hover:border-water-400 transition-all shadow-lg"
                title={t("settings.language")}
            >
                <Globe className="w-5 h-5 text-water-600 dark:text-water-400" />
                <span className="font-bold text-earth-900 dark:text-gray-100">{language.toUpperCase()}</span>
            </button>

            {/* Theme Toggle */}
            <button
                onClick={toggleTheme}
                className="flex items-center justify-center w-11 h-11 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl border-2 border-earth-300 dark:border-gray-600 hover:border-plant-500 dark:hover:border-plant-400 transition-all shadow-lg"
                title={theme === "light" ? t("settings.darkMode") : t("settings.lightMode")}
            >
                {theme === "light" ? (
                    <Sun className="w-5 h-5 text-plant-600" />
                ) : (
                    <Moon className="w-5 h-5 text-blue-400" />
                )}
            </button>
        </motion.div>
    );
}
