"use client";

import { createContext, useContext, ReactNode, useState, useEffect } from "react";

type Locale = "tr" | "en";

interface I18nContextType {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    t: (key: string) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

// Tarayıcı dilini algıla
const detectBrowserLanguage = (): Locale => {
    if (typeof window === "undefined") return "tr";
    const browserLang = navigator.language.toLowerCase();
    return browserLang.startsWith("tr") ? "tr" : "en";
};

export function I18nProvider({ children }: { children: ReactNode }) {
    const [locale, setLocaleState] = useState<Locale>("tr");
    const [translations, setTranslations] = useState<Record<string, any>>({});
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        // Tarayıcı dilini algıla ve localStorage'dan oku
        if (typeof window !== "undefined") {
            const savedLocale = localStorage.getItem("rotapp_locale") as Locale | null;
            const detectedLocale = savedLocale || detectBrowserLanguage();
            setLocaleState(detectedLocale);
            loadTranslations(detectedLocale);
        }
    }, []);

    const loadTranslations = async (lang: Locale) => {
        try {
            const data = await import(`./locales/${lang}.json`);
            setTranslations(data.default || data);
        } catch (error) {
            console.error("Failed to load translations:", error);
        }
    };

    const setLocale = (newLocale: Locale) => {
        setLocaleState(newLocale);
        if (typeof window !== "undefined") {
            localStorage.setItem("rotapp_locale", newLocale);
        }
        loadTranslations(newLocale);
    };

    const t = (key: string): string => {
        const keys = key.split(".");
        let value: any = translations;
        for (const k of keys) {
            value = value?.[k];
            if (value === undefined) return key;
        }
        return value || key;
    };

    return (
        <I18nContext.Provider value={{ locale, setLocale, t }}>
            {children}
        </I18nContext.Provider>
    );
}

export function useI18n() {
    const context = useContext(I18nContext);
    if (!context) {
        // Return safe defaults for SSR
        if (typeof window === "undefined") {
            return {
                locale: "tr" as const,
                setLocale: () => { },
                t: (key: string) => key,
            };
        }
        throw new Error("useI18n must be used within I18nProvider");
    }
    return context;
}
