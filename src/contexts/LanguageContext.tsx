"use client";

import { createContext, useContext, ReactNode, useState, useEffect } from "react";

export type Language = "tr" | "en";

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
    isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Storage key
const LANGUAGE_STORAGE_KEY = "rotapp_language";

// Browser language detection
const detectBrowserLanguage = (): Language => {
    if (typeof window === "undefined") return "tr";
    const browserLang = navigator.language.toLowerCase();
    return browserLang.startsWith("tr") ? "tr" : "en";
};

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguageState] = useState<Language>("tr");
    const [translations, setTranslations] = useState<Record<string, any>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [mounted, setMounted] = useState(false);

    // Load translations
    const loadTranslations = async (lang: Language) => {
        try {
            setIsLoading(true);
            const data = await import(`./locales/${lang}.json`);
            setTranslations(data.default || data);
        } catch (error) {
            console.error(`Failed to load ${lang} translations:`, error);
            setTranslations({});
        } finally {
            setIsLoading(false);
        }
    };

    // Initialize on mount
    useEffect(() => {
        setMounted(true);

        if (typeof window !== "undefined") {
            // Try to get saved language
            const savedLang = localStorage.getItem(LANGUAGE_STORAGE_KEY) as Language | null;
            const initialLang = savedLang || detectBrowserLanguage();

            setLanguageState(initialLang);
            loadTranslations(initialLang);
        }
    }, []);

    // Change language
    const setLanguage = (newLang: Language) => {
        setLanguageState(newLang);

        if (typeof window !== "undefined") {
            localStorage.setItem(LANGUAGE_STORAGE_KEY, newLang);
        }

        loadTranslations(newLang);
    };

    // Translation function with nested key support
    const t = (key: string): string => {
        if (!mounted) return key;

        const keys = key.split(".");
        let value: any = translations;

        for (const k of keys) {
            value = value?.[k];
            if (value === undefined) return key;
        }

        return typeof value === "string" ? value : key;
    };

    // Always provide context, even during SSR/initial mount
    return (
        <LanguageContext.Provider value={{ language, setLanguage, t, isLoading }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);

    if (!context) {
        // SSR fallback
        if (typeof window === "undefined") {
            return {
                language: "tr" as Language,
                setLanguage: () => { },
                t: (key: string) => key,
                isLoading: false,
            };
        }
        throw new Error("useLanguage must be used within LanguageProvider");
    }

    return context;
}
