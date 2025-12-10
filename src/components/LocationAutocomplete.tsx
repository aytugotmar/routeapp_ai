"use client";

import { useState, useEffect, useRef } from "react";
import { MapPin, Loader2, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface LocationSuggestion {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
    type: string;
    importance: number;
}

interface LocationAutocompleteProps {
    value: string;
    onChange: (value: string) => void;
    onSelect?: (suggestion: LocationSuggestion) => void;
    placeholder?: string;
    className?: string;
}

export default function LocationAutocomplete({
    value,
    onChange,
    onSelect,
    placeholder,
    className = "",
}: LocationAutocompleteProps) {
    const { t } = useLanguage();
    const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const inputRef = useRef<HTMLInputElement>(null);
    const suggestionsRef = useRef<HTMLDivElement>(null);
    const debounceRef = useRef<NodeJS.Timeout | null>(null);

    // Fetch suggestions from OpenStreetMap Nominatim
    const fetchSuggestions = async (query: string) => {
        if (query.length < 2) {
            setSuggestions([]);
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?` +
                new URLSearchParams({
                    q: query,
                    format: "json",
                    addressdetails: "1",
                    limit: "5",
                    "accept-language": "en",
                })
            );

            if (!response.ok) {
                throw new Error("Failed to fetch suggestions");
            }

            const data: LocationSuggestion[] = await response.json();

            // Filter to only show cities, towns, villages
            const filtered = data.filter(item =>
                ["city", "town", "village", "municipality", "administrative"].includes(item.type) ||
                item.display_name.includes("City") ||
                item.display_name.includes("Town")
            );

            setSuggestions(filtered.length > 0 ? filtered : data.slice(0, 5));
        } catch (error) {
            console.error("Error fetching location suggestions:", error);
            setSuggestions([]);
        } finally {
            setIsLoading(false);
        }
    };

    // Debounced search
    useEffect(() => {
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        if (value.trim()) {
            debounceRef.current = setTimeout(() => {
                fetchSuggestions(value.trim());
            }, 300);
        } else {
            setSuggestions([]);
        }

        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        };
    }, [value]);

    // Click outside handler
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                suggestionsRef.current &&
                !suggestionsRef.current.contains(event.target as Node) &&
                !inputRef.current?.contains(event.target as Node)
            ) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Keyboard navigation
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!showSuggestions || suggestions.length === 0) return;

        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                setSelectedIndex(prev =>
                    prev < suggestions.length - 1 ? prev + 1 : 0
                );
                break;
            case "ArrowUp":
                e.preventDefault();
                setSelectedIndex(prev =>
                    prev > 0 ? prev - 1 : suggestions.length - 1
                );
                break;
            case "Enter":
                e.preventDefault();
                if (selectedIndex >= 0 && suggestions[selectedIndex]) {
                    handleSelect(suggestions[selectedIndex]);
                }
                break;
            case "Escape":
                setShowSuggestions(false);
                setSelectedIndex(-1);
                break;
        }
    };

    // Select suggestion
    const handleSelect = (suggestion: LocationSuggestion) => {
        // Extract city name from display_name
        const cityName = suggestion.display_name.split(",")[0].trim();
        onChange(cityName);
        onSelect?.(suggestion);
        setShowSuggestions(false);
        setSelectedIndex(-1);
    };

    // Clear input
    const handleClear = () => {
        onChange("");
        setSuggestions([]);
        setShowSuggestions(false);
        inputRef.current?.focus();
    };

    return (
        <div className="relative">
            <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-water-600 dark:text-water-400 pointer-events-none" />

                <input
                    ref={inputRef}
                    type="text"
                    value={value}
                    onChange={(e) => {
                        onChange(e.target.value);
                        setShowSuggestions(true);
                        setSelectedIndex(-1);
                    }}
                    onFocus={() => {
                        if (suggestions.length > 0) {
                            setShowSuggestions(true);
                        }
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder || t("preferences.destination.placeholder")}
                    className={`
                        w-full px-11 py-3 bg-white dark:bg-gray-800 
                        border-2 border-earth-300 dark:border-gray-600 
                        rounded-xl text-earth-900 dark:text-gray-100
                        placeholder-earth-500 dark:placeholder-gray-400
                        focus:outline-none focus:border-water-500 dark:focus:border-water-400
                        transition-all
                        ${className}
                    `}
                />

                {isLoading && (
                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-water-600 dark:text-water-400 animate-spin" />
                )}

                {!isLoading && value && (
                    <button
                        onClick={handleClear}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-earth-500 dark:text-gray-400 hover:text-earth-700 dark:hover:text-gray-200 transition-colors"
                        aria-label="Clear input"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>

            {/* Suggestions dropdown */}
            {showSuggestions && suggestions.length > 0 && (
                <div
                    ref={suggestionsRef}
                    className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 border-2 border-earth-300 dark:border-gray-600 rounded-xl shadow-2xl overflow-hidden z-[9999] max-h-[300px] overflow-y-auto"
                >
                    {suggestions.map((suggestion, index) => {
                        const parts = suggestion.display_name.split(",");
                        const mainText = parts[0].trim();
                        const subText = parts.slice(1, 3).join(",").trim();

                        return (
                            <button
                                key={suggestion.place_id}
                                onClick={() => handleSelect(suggestion)}
                                className={`
                                    w-full px-4 py-3 text-left transition-colors
                                    hover:bg-water-50 dark:hover:bg-gray-700
                                    ${index === selectedIndex ? "bg-water-100 dark:bg-gray-700" : ""}
                                    ${index !== suggestions.length - 1 ? "border-b border-earth-200 dark:border-gray-700" : ""}
                                `}
                            >
                                <div className="flex items-start gap-3">
                                    <MapPin className="w-5 h-5 text-water-600 dark:text-water-400 flex-shrink-0 mt-0.5" />
                                    <div className="flex-1 min-w-0">
                                        <div className="font-semibold text-earth-900 dark:text-gray-100 truncate">
                                            {mainText}
                                        </div>
                                        {subText && (
                                            <div className="text-sm text-earth-600 dark:text-gray-400 truncate">
                                                {subText}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
