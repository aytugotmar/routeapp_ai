import type {
    GuidePersonaOption,
    InterestOption,
    GuidePersona,
    Interest,
    BudgetLevel,
    CurrencyOption,
    Currency,
} from "@/types";

// Currency Options
export const CURRENCIES: CurrencyOption[] = [
    { code: "TRY", symbol: "₺", label: "Türk Lirası" },
    { code: "USD", symbol: "$", label: "US Dollar" },
    { code: "EUR", symbol: "€", label: "Euro" },
];

// Currency Conversion Rates (base: TRY)
export const CURRENCY_RATES: Record<Currency, number> = {
    TRY: 1,
    USD: 0.034, // 1 TRY ≈ 0.034 USD
    EUR: 0.031, // 1 TRY ≈ 0.031 EUR
};

// Guide Persona Options (Turkish)
export const GUIDE_PERSONAS: GuidePersonaOption[] = [
    {
        id: "dedikoducu-teyze",
        name: "Yerel Bilge",
        description: "Özgün hikayeler ve gizli yerel sırlar",
        emoji: "👵",
    },
    {
        id: "melankolik-sair",
        name: "Kültür Küratörü",
        description: "Sanatsal bakış ve anlamlı anlatılar",
        emoji: "🎭",
    },
    {
        id: "enerjik-yerel",
        name: "Aktif Kaşif",
        description: "Yüksek enerjili aktiviteler ve deneyimler",
        emoji: "⚡",
    },
    {
        id: "tarihci-dede",
        name: "Tarih Uzmanı",
        description: "Derin tarihsel bağlam ve hikaye anlatımı",
        emoji: "📚",
    },
    {
        id: "foodie-influencer",
        name: "Lezzet Rehberi",
        description: "Yemek sahnesi ve restoran önerileri",
        emoji: "🍽️",
    },
    {
        id: "genc-gezgin",
        name: "Bütçe Gezgini",
        description: "Uygun fiyatlı ve trend seçenekler",
        emoji: "🎒",
    },
];

// Interest Options
export const INTERESTS: InterestOption[] = [
    { id: "history", label: "Tarih", emoji: "🏛️" },
    { id: "food", label: "Yemek", emoji: "🍽️" },
    { id: "nature", label: "Doğa", emoji: "🌿" },
    { id: "art", label: "Sanat", emoji: "🎨" },
    { id: "hidden-gems", label: "Gizli Yerler", emoji: "💎" },
    { id: "photography", label: "Fotoğraf", emoji: "📸" },
    { id: "shopping", label: "Alışveriş", emoji: "🛍️" },
    { id: "adventure", label: "Macera", emoji: "🧗" },
    { id: "nightlife", label: "Gece Hayatı", emoji: "🎉" },
    { id: "culture", label: "Kültür", emoji: "🎭" },
    { id: "relaxation", label: "Dinlenme", emoji: "🧘" },
    { id: "beach", label: "Plaj", emoji: "🏖️" },
    { id: "hiking", label: "Yürüyüş", emoji: "🥾" },
    { id: "wellness", label: "Wellness & Spa", emoji: "💆" },
    { id: "architecture", label: "Mimari", emoji: "🏗️" },
    { id: "music", label: "Müzik", emoji: "🎵" },
];

// Budget Labels
export const BUDGET_LABELS: Record<BudgetLevel, string> = {
    budget: "Ekonomik",
    "mid-range": "Orta Seviye",
    luxury: "Lüks",
};

// Helper Functions
export const getPersonaById = (id: GuidePersona): GuidePersonaOption => {
    return GUIDE_PERSONAS.find((p) => p.id === id) || GUIDE_PERSONAS[0];
};

export const getInterestById = (id: Interest): InterestOption => {
    return INTERESTS.find((i) => i.id === id) || INTERESTS[0];
};

// LocalStorage Keys
export const STORAGE_KEYS = {
    USER_PREFERENCES: "rotapp_preferences",
    ITINERARY: "rotapp_itinerary",
    SWIPE_HISTORY: "rotapp_swipe_history",
} as const;