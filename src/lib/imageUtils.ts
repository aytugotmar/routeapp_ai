/**
 * Yardımcı fonksiyonlar - Hangi kategorilerde AI görsel üretileceğini belirler
 */

// AI görsel üretilecek kategoriler - sadece tarihi ve ikonik yerler
export const AI_IMAGE_CATEGORIES = ["historic", "museum", "viewpoint"];

/**
 * Bir kategorinin AI görsel gerektirip gerektirmediğini kontrol eder
 */
export function shouldUseAIImage(category: string): boolean {
    return AI_IMAGE_CATEGORIES.includes(category);
}

/**
 * Place objesi için AI görsel URL'i döndürür (eğer kategori uygunsa)
 */
export function getPlaceImageUrl(place: { imagePrompt?: string; category: string; id: string }, size: { width: number; height: number } = { width: 400, height: 300 }): string | null {
    // Sadece AI görsel kategorilerinde ve imagePrompt varsa AI görseli döndür
    if (shouldUseAIImage(place.category) && place.imagePrompt && place.imagePrompt.trim() !== '') {
        return `https://image.pollinations.ai/prompt/${encodeURIComponent(place.imagePrompt)}?width=${size.width}&height=${size.height}&nologo=true&model=flux&seed=${place.id}`;
    }

    return null; // Default emoji kullanılacak
}
