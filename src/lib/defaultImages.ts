// Kategori bazlı emoji/sembol görselleri (data URL SVG)
// CRITICAL FIX: Using UTF-8 safe encoding instead of btoa to handle Unicode emojis
const createEmojiImage = (emoji: string, bgColor: string = '#f0f0f0'): string => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300"><rect width="400" height="300" fill="${bgColor}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="120" font-family="Arial, sans-serif">${emoji}</text></svg>`;
    // Use UTF-8 safe encoding - no btoa() to avoid InvalidCharacterError with emojis
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const getCategoryImage = (category: string): string => {
    const categoryImages: Record<string, string> = {
        cafe: createEmojiImage('☕', '#FFF8DC'),
        restaurant: createEmojiImage('🍽️', '#FFE4E1'),
        park: createEmojiImage('🌳', '#E8F5E9'),
        museum: createEmojiImage('🏛️', '#F3E5F5'),
        viewpoint: createEmojiImage('🌅', '#E3F2FD'),
        historic: createEmojiImage('🏯', '#FFF3E0'),  // 🏯 Tarihi bina (sinagog, cami, kilise gibi)
        shopping: createEmojiImage('🛍️', '#FCE4EC'),
        nightlife: createEmojiImage('🎉', '#E8EAF6'),
        beach: createEmojiImage('🏖️', '#E0F7FA'),
        hiking: createEmojiImage('🥾', '#F1F8E9'),
        default: createEmojiImage('📍', '#ECEFF1'),
    };

    return categoryImages[category] || categoryImages.default;
};

export const getPlaceImage = (place: { imagePrompt?: string; category: string; id: string }): string => {
    // Eğer imagePrompt varsa AI görsel kullan
    if (place.imagePrompt && place.imagePrompt.trim() !== '') {
        return `https://image.pollinations.ai/prompt/${encodeURIComponent(place.imagePrompt)}?width=600&height=450&nologo=true&model=flux&seed=${place.id}&enhance=true`;
    }

    // Yoksa kategori bazlı default görsel
    return getCategoryImage(place.category);
};

export const shouldGenerateImage = (category: string): boolean => {
    const categoriesWithAI = ['museum', 'viewpoint', 'historic', 'cultural'];
    return categoriesWithAI.includes(category);
};
