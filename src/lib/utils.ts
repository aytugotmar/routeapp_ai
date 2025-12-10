import type { UserPreferences } from "@/types";
import { STORAGE_KEYS } from "./constants";

// Export STORAGE_KEYS
export { STORAGE_KEYS };

// Save to localStorage
export const saveToStorage = <T>(key: string, data: T): void => {
    if (typeof window === "undefined") return;
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.error("Failed to save to localStorage:", error);
    }
};

// Load from localStorage
export const loadFromStorage = <T>(key: string): T | null => {
    if (typeof window === "undefined") return null;
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    } catch (error) {
        console.error("Failed to load from localStorage:", error);
        return null;
    }
};

// Clear localStorage
export const clearStorage = (key: string): void => {
    if (typeof window === "undefined") return;
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.error("Failed to clear localStorage:", error);
    }
};

// Calculate trip duration in days
export const calculateTripDuration = (
    startDate: Date,
    endDate: Date
): number => {
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
};

// Generate suggested times for places based on time range and duration
export const generateTimeSlots = (
    startTime: string,
    endTime: string,
    numberOfPlaces: number
): string[] => {
    // If no time range specified, generate full day schedule (09:00 - 21:00)
    const defaultStart = "09:00";
    const defaultEnd = "21:00";

    const actualStart = startTime && startTime.trim() !== "" ? startTime : defaultStart;
    const actualEnd = endTime && endTime.trim() !== "" ? endTime : defaultEnd;

    const [startHour, startMin] = actualStart.split(":").map(Number);
    const [endHour, endMin] = actualEnd.split(":").map(Number);

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    const totalMinutes = endMinutes - startMinutes;
    const interval = Math.floor(totalMinutes / numberOfPlaces);

    const slots: string[] = [];
    for (let i = 0; i < numberOfPlaces; i++) {
        const slotMinutes = startMinutes + i * interval;
        const hour = Math.floor(slotMinutes / 60);
        const min = slotMinutes % 60;
        slots.push(`${hour.toString().padStart(2, "0")}:${min.toString().padStart(2, "0")}`);
    }

    return slots;
};

// Format date for display
export const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat("tr-TR", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(date);
};
