"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PreferenceWizard from "@/components/PreferenceWizard";
import SettingsBar from "@/components/SettingsBar";
import LoadingState from "@/components/LoadingState";
import type { UserPreferences } from "@/types";
import { saveToStorage, STORAGE_KEYS } from "@/lib/utils";

export default function HomeClient() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const handleFormSubmit = async (preferences: UserPreferences) => {
        setIsLoading(true);

        try {
            // Save preferences to localStorage
            saveToStorage(STORAGE_KEYS.USER_PREFERENCES, preferences);

            // Call API to generate places
            const response = await fetch("/api/generate-places", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(preferences),
            });

            const data = await response.json();

            if (!response.ok) {
                console.error("API Error:", data);
                throw new Error(data.details || "Failed to generate places");
            }

            // Check if we have valid data
            if (!data.places || data.places.length === 0) {
                throw new Error("No places were generated");
            }

            // Save generated places to localStorage
            saveToStorage(STORAGE_KEYS.ITINERARY, data);

            // Small delay to ensure storage is complete
            await new Promise(resolve => setTimeout(resolve, 100));

            // Navigate to swipe page - replace to avoid back button issues
            router.replace("/discover");
        } catch (error) {
            console.error("Error:", error);
            const errorMessage = error instanceof Error ? error.message : "Bilinmeyen bir hata oluştu";
            alert(`Hata: ${errorMessage}\n\nLütfen:\n1. Gemini API anahtarınızı kontrol edin\n2. İnternet bağlantınızı kontrol edin\n3. Tekrar deneyin`);
            setIsLoading(false);
        }
    };

    // Don't show form while loading - only loading screen
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-moss-50 via-sand-50 to-water-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
                <LoadingState
                    message="Harika Mekanlar Keşfediliyor..."
                    estimatedSeconds={20}
                    subMessage="Size özel seyahat deneyimi oluşturuluyor"
                />
            </div>
        );
    }

    return (
        <>
            <SettingsBar />
            <PreferenceWizard onSubmit={handleFormSubmit} />
        </>
    );
}
