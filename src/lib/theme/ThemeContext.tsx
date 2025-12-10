"use client";

import { createContext, useContext, ReactNode, useState, useEffect } from "react";

type Theme = "light" | "dark";

interface ThemeContextType {
    theme: Theme;
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Sistem temasını algıla
const detectSystemTheme = (): Theme => {
    if (typeof window === "undefined") return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<Theme>("light");
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        // localStorage'dan oku veya sistem temasını algıla
        const savedTheme = localStorage.getItem("rotapp_theme") as Theme | null;
        const detectedTheme = savedTheme || detectSystemTheme();
        setThemeState(detectedTheme);
        applyTheme(detectedTheme);

        // Sistem teması değişikliğini dinle
        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const handleChange = (e: MediaQueryListEvent) => {
            if (!localStorage.getItem("rotapp_theme")) {
                const newTheme = e.matches ? "dark" : "light";
                setThemeState(newTheme);
                applyTheme(newTheme);
            }
        };
        mediaQuery.addEventListener("change", handleChange);
        return () => mediaQuery.removeEventListener("change", handleChange);
    }, []);

    const applyTheme = (newTheme: Theme) => {
        const root = document.documentElement;
        if (newTheme === "dark") {
            root.classList.add("dark");
        } else {
            root.classList.remove("dark");
        }
    };

    const setTheme = (newTheme: Theme) => {
        setThemeState(newTheme);
        localStorage.setItem("rotapp_theme", newTheme);
        applyTheme(newTheme);
    };

    const toggleTheme = () => {
        const newTheme = theme === "light" ? "dark" : "light";
        setTheme(newTheme);
    };

    return (
        <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        // Return safe defaults for SSR
        if (typeof window === "undefined") {
            return {
                theme: "light" as const,
                setTheme: () => { },
                toggleTheme: () => { },
            };
        }
        throw new Error("useTheme must be used within ThemeProvider");
    }
    return context;
}
