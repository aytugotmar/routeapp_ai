import { GoogleGenerativeAI } from "@google/generative-ai";
import type { UserPreferences, Place, ItineraryItem } from "@/types";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// Calculate hours between time range
function calculateHoursInRange(start: string, end: string): number {
    const [startHour, startMin] = start.split(':').map(Number);
    const [endHour, endMin] = end.split(':').map(Number);
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    return Math.floor((endMinutes - startMinutes) / 60);
}

// Add hours to time string
function addHour(time: string, hours: number): string {
    const [hour, min] = time.split(':').map(Number);
    const totalMinutes = hour * 60 + min + (hours * 60);
    const newHour = Math.floor(totalMinutes / 60);
    const newMin = totalMinutes % 60;
    return `${String(newHour).padStart(2, '0')}:${String(newMin).padStart(2, '0')}`;
}

interface GenerateItineraryRequest {
    preferences: UserPreferences;
    likedPlaces: Place[];
}

interface DayPlan {
    day: number;
    date: string;
    places: {
        place: Place;
        startTime: string;
        endTime: string;
        travelTime?: number;
        notes?: string;
    }[];
    totalCost: number;
    totalDuration: number;
}

export async function POST(request: Request) {
    try {
        const { preferences, likedPlaces }: GenerateItineraryRequest = await request.json();

        console.log("Generating smart itinerary for:", {
            location: preferences.location,
            days: preferences.endDate && preferences.startDate
                ? Math.ceil((new Date(preferences.endDate).getTime() - new Date(preferences.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1
                : 1,
            places: likedPlaces.length,
            budget: preferences.budget,
        });

        // Validate API key
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "your_api_key_here") {
            // Return simple time slot fallback
            return generateSimpleItinerary(preferences, likedPlaces);
        }

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

        // Calculate trip duration
        const startDate = new Date(preferences.startDate || new Date());
        const endDate = new Date(preferences.endDate || new Date());
        const tripDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

        // Persona instructions
        const personaInstructions: Record<string, string> = {
            "dedikoducu-teyze": "🗣️ DEDİKODUCU TEYZE karakterinde notlar yaz! 'Bak şimdi dikkat et...', 'Sakın unutma...' gibi samimi uyarılar!",
            "melankolik-sair": "🎭 MELANKOLİK ŞAİR karakterinde notlar yaz! Şiirsel, duygusal öneriler ver.",
            "enerjik-yerel": "⚡ ENERJİK YEREL karakterinde notlar yaz! HEYECANLI ipuçları! MUHTEŞEM öneriler!",
            "tarihci-dede": "📚 TARİHÇİ DEDE karakterinde notlar yaz! Tarihi detaylar ve referanslarla zenginleştir.",
            "foodie-influencer": "📸 FOODIE INFLUENCER karakterinde notlar yaz! 'Insta-worthy!', 'Must-try!', '#foodporn' gibi trend ifadeler kullan!",
            "genc-gezgin": "🎒 GENÇ GEZGİN karakterinde notlar yaz! Budget-friendly, backpacker tavsiyeleri, gençlere hitap eden cool mekanlar!"
        };

        const placesDescription = likedPlaces.map((p, i) =>
            `${i + 1}. ${p.name} (${p.category}) - ${p.estimatedDuration} dakika - ${p.description.substring(0, 100)}...`
        ).join("\n");

        const prompt = `Sen akıllı bir seyahat planlama asistanısın. Kullanıcının beğendiği yerlerden mantıklı, optimize edilmiş bir gezi planı oluştur.

KULLANICI TERCİHLERİ:
- Konum: ${preferences.location}
- Kişi Sayısı: ${preferences.numberOfPeople}
- Tarih Aralığı: ${startDate.toLocaleDateString("tr-TR")} - ${endDate.toLocaleDateString("tr-TR")} (${tripDays} gün)
- Saat Aralığı: ${preferences.timeRangeStart} - ${preferences.timeRangeEnd}
- Kişi Başı Bütçe: ${preferences.budget} ${preferences.currency}
- Toplam Bütçe: ${Number(preferences.budget || 0) * Number(preferences.numberOfPeople || 1)} ${preferences.currency}
- Konaklama: ${preferences.needsAccommodation ? "Evet" : "Hayır"}
- Rehber Tarzı: ${preferences.guidePersona || "enerjik-yerel"}

⚠️ KARAKTER ROLÜ: ${personaInstructions[preferences.guidePersona || "enerjik-yerel"]}

BEĞENİLEN YERLER (${likedPlaces.length} adet):
${placesDescription}

ÖNEMLİ TALİMATLAR:
1. 🚨 KRİTİK KURAL - HER GÜNÜ SAAT SAAT DOLDUR:
   - Günlük saat aralığı: ${preferences.timeRangeStart || "09:00"} - ${preferences.timeRangeEnd || "22:00"}
   - Toplam süre: ${calculateHoursInRange(preferences.timeRangeStart || "09:00", preferences.timeRangeEnd || "22:00")} SAAT
   - 🚨 HER GÜNDE MİNİMUM 8-12 FARKLI MEKAN ZORUNLU!
   - 🚨 HER SAATİ DOLDUR - Boş saat olmasın!
   
   ÖRNEK GÜNLÜK PLAN (${preferences.timeRangeStart || "09:00"} - ${preferences.timeRangeEnd || "22:00"}):
   • ${preferences.timeRangeStart || "09:00"}-${addHour(preferences.timeRangeStart || "09:00", 1)}: Kahvaltı Cafesi
   • ${addHour(preferences.timeRangeStart || "09:00", 1)}-${addHour(preferences.timeRangeStart || "09:00", 2.5)}: Müze/Tarihi Alan
   • ${addHour(preferences.timeRangeStart || "09:00", 2.5)}-${addHour(preferences.timeRangeStart || "09:00", 3)}: Kahve Molası
   • ${addHour(preferences.timeRangeStart || "09:00", 3)}-${addHour(preferences.timeRangeStart || "09:00", 4.5)}: Park/Yürüyüş
   • ${addHour(preferences.timeRangeStart || "09:00", 4.5)}-${addHour(preferences.timeRangeStart || "09:00", 6)}: Öğle Yemeği
   • ${addHour(preferences.timeRangeStart || "09:00", 6)}-${addHour(preferences.timeRangeStart || "09:00", 7.5)}: Alışveriş/Pazar
   • ${addHour(preferences.timeRangeStart || "09:00", 7.5)}-${addHour(preferences.timeRangeStart || "09:00", 8.5)}: Çay Bahçesi
   • ${addHour(preferences.timeRangeStart || "09:00", 8.5)}-${addHour(preferences.timeRangeStart || "09:00", 10)}: Manzara Noktası/Gezi
   • ${addHour(preferences.timeRangeStart || "09:00", 10)}-${preferences.timeRangeEnd || "22:00"}: Akşam Yemeği
   
   = TOPLAM 8-9 MEKAN/GÜNDE!
   
2. 🚨 YENİ MEKAN EKLEME - ZORUNLU:
   - Kullanıcı sadece ${likedPlaces.length} mekan beğendi - BU ÇOK AZ!
   - 'newSuggestedPlaces' dizisine ${Math.max(likedPlaces.length * 6, 30)} YENİ mekan ekle
   - Her beğenilen mekan için 6 benzer alternatif bul
   - Benzer özelliklerde: aynı kategori, yakın vibe tags, benzer fiyat aralığı
   - TOPLAM ${likedPlaces.length + Math.max(likedPlaces.length * 6, 30)} MEKAN PLANLA
   
3. 🚨 GÜNLÜK DAĞILIM HEDEFİ:
   - ${tripDays} gün var, her güne 8-12 mekan = ${tripDays * 10} mekan hedef
   - HER GÜNÜN YAPISI:
     * Sabah (2-3 mekan): Kahvaltı + 2 aktivite
     * Öğlen (3-4 mekan): Öğle yemeği + 2-3 aktivite  
     * Akşam (2-3 mekan): Aktivite + Akşam yemeği + Son durak
   - Kategori dengesi: cafe→museum→park→restaurant→viewpoint→shopping→cafe
   
4. Seyahat süreleri: Yerler arası 10-20 dakika ekle

5. Bütçe kontrolü: Günlük max ${Math.floor(Number(preferences.budget || 0) * Number(preferences.numberOfPeople || 1) / tripDays)} ${preferences.currency}

6. Her yer için KESIN başlama ve bitiş saati ver (örn: "10:00" - "11:30")

7. Mantıklı sıralama: coğrafi yakınlık, akış mantığı (müze→kafe→park→restoran)

8. Yeni önerilen yerleri dayPlans içinde "isAiSuggestion": true ile işaretle

9. Her yere özel notlar ekle (PERSONA karakterinde):
   - Nasıl gidilir, Ne zaman gitmek ideal, Özel ipuçları, Yakındaki noktalar

10. ⚠️ KONAKLAMA ZORUNLU (needsAccommodation: ${preferences.needsAccommodation}):
    ${preferences.needsAccommodation ? `
    - 'accommodationOptions' dizisine MUTLAKA 4 SEÇENEK ekle:
      1. Ekonomik (hostel/pansiyon): ₺${Math.floor(Number(preferences.budget || 500) * 0.2)}-${Math.floor(Number(preferences.budget || 500) * 0.3)}/gece
      2. Orta segment (3★ otel): ₺${Math.floor(Number(preferences.budget || 500) * 0.4)}-${Math.floor(Number(preferences.budget || 500) * 0.6)}/gece
      3. Lüks (4-5★): ₺${Math.floor(Number(preferences.budget || 500) * 0.8)}-${Math.floor(Number(preferences.budget || 500) * 1.2)}/gece
      4. Butik/Alternatif: ₺${Math.floor(Number(preferences.budget || 500) * 0.5)}-${Math.floor(Number(preferences.budget || 500) * 0.7)}/gece
    - Her seçeneğe advantages (3-4 tane), amenities ekle (imagePrompt EKLEME - görsel yok)
    - ${tripDays - 1} gece × fiyat = toplam fiyat hesapla
    ` : '- Konaklama istenmiyor, accommodationOptions boş dizi olabilir'}
    
11. Yeni önerdiğin yerler için şu bilgileri ekle:
    - name, description, coordinates, category, vibeTags, imagePrompt, estimatedDuration, estimatedPrice
    - ⚠️ GÖRSEL OPTİMİZASYONU: Sadece tarihi, ikonik veya önemli yerlere (müze, anıt, viewpoint, tarihi mekan) imagePrompt ekle. Sıradan cafe/restaurant/park gibi günlük yerlere EKLEME (boş string "").
    - ⚠️ ÖNEMLİ: estimatedPrice MUTLAKA "KİŞİ BAŞI" olmalı! Kullanıcı bütçesi ${preferences.budget} ${preferences.currency} / kişi olduğuna göre, önerdiğin yerlerin fiyatları bu bütçeyi aşmamalı.

12. 🚨 FİYAT GÜNCELLİĞİ - ${new Date().getFullYear()} YILI FİYATLARI:
    - ⚠️ GERÇEK GÜNCEL FİYATLAR kullan, eski/düşük fiyatlar verme
    - Mevcut tarih: ${new Date().toLocaleDateString("tr-TR")}
    - ${preferences.location} bölgesi için ${new Date().getFullYear()} yılı gerçekçi piyasa fiyatları:
      * Ortalama cafe kahve: ₺60-120
      * Ortalama restoran menü: ₺300-600 (kişi başı)
      * Müze giriş: ₺100-400
      * Ulaşım (taksi/toplu taşıma): ₺50-200
      * Sokak yiyecekleri: ₺80-150
    - ⚠️ Enflasyon ve güncel ekonomik durumu dikkate al
    - ⚠️ Turistik yerlerde fiyatlar %30-50 daha yüksek olabilir
    - Konaklama için de ${new Date().getFullYear()} yılı güncel otel fiyatları kullan

JSON formatında dön (sadece JSON, başka hiçbir şey yazma):
{
  "newSuggestedPlaces": [
    {
      "id": "ai-suggested-1",
      "name": "Yer Adı",
      "description": "PERSONA karakterinde detaylı açıklama",
      "coordinates": { "lat": 41.0082, "lng": 28.9784 },
      "category": "cafe|museum|park|restaurant|viewpoint|historic|shopping",
      "vibeTags": ["tag1", "tag2", "tag3"],
      "imagePrompt": "3D isometric illustration prompt (SADECE tarihi/ikonik yerler için, diğerleri için boş string)",
      "estimatedDuration": 60,
      "estimatedPrice": "₺150-200 (Muhtemel fiyat)"
    }
  ],
  "dayPlans": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "places": [
        {
          "placeId": "place-xxx veya ai-suggested-xxx",
          "startTime": "10:00",
          "endTime": "11:30",
          "travelTime": 15,
          "notes": "Persona karakterinde yazılmış özel notlar ve ipuçları",
          "isAiSuggestion": false
        }
      ],
      "totalCost": 500,
      "totalDuration": 360,
      "accommodationNote": "Konaklama notu (eğer gerekiyorsa)"
    }
  ],
  "accommodationOptions": [
    {
      "id": "accommodation-1",
      "name": "Otel/Konaklama Adı",
      "type": "hotel|hostel|apartment|boutique|resort",
      "description": "PERSONA karakterinde detaylı açıklama",
      "coordinates": { "lat": 41.0082, "lng": 28.9784 },
      "pricePerNight": "₺800-1200",
      "totalPrice": "₺2400-3600 (3 gece)",
      "rating": "4.5",
      "advantages": [
        "Avantaj 1 (merkezi konum, ücretsiz kahvaltı vb.)",
        "Avantaj 2",
        "Avantaj 3"
      ],
      "amenities": ["WiFi", "Kahvaltı", "Havuz", "Spa", "Otopark"],
      "distance": "Ana turistik alanlara 500m"
    }
  ],
  "summary": {
    "totalCost": 1500,
    "totalDays": ${tripDays},
    "totalPlaces": ${likedPlaces.length},
    "tips": [
      "Genel ipucu 1 (PERSONA karakterinde)",
      "Genel ipucu 2 (PERSONA karakterinde)"
    ]
  }
}

ÖNEMLİ: Konaklama isteniyorsa, 'accommodationOptions' dizisine 3-4 FARKLI seçenek ekle:
1. Ekonomik seçenek (hostel/pansiyon)
2. Orta segment (3 yıldız otel)
3. Lüks seçenek (4-5 yıldız)
4. Alternatif (butik otel/apart)

⚠️ KONAKLAMA İÇİN imagePrompt EKLEME - Görsel olmayacak!
Her seçenek için sadece avantajlarını açıkça belirt!`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        console.log("Gemini API Raw Response (itinerary):", responseText.substring(0, 500));

        // Clean the response
        let cleanedResponse = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            cleanedResponse = jsonMatch[0];
        }

        const itineraryData = JSON.parse(cleanedResponse);

        console.log("✅ Itinerary Generated:", {
            newPlaces: itineraryData.newSuggestedPlaces?.length || 0,
            days: itineraryData.dayPlans?.length || 0,
            accommodations: itineraryData.accommodationOptions?.length || 0,
            totalPlacesInPlan: itineraryData.dayPlans?.reduce((sum: number, day: any) => sum + (day.places?.length || 0), 0) || 0
        });

        // Combine liked places with AI suggested places
        const allPlaces = [
            ...likedPlaces,
            ...(itineraryData.newSuggestedPlaces || [])
        ];

        // Map place IDs back to actual places and create itinerary items
        const itineraryItems: ItineraryItem[] = [];
        let order = 1;

        for (const dayPlan of itineraryData.dayPlans) {
            for (const slot of dayPlan.places) {
                const place = allPlaces.find(p => p.id === slot.placeId);
                if (place) {
                    itineraryItems.push({
                        place,
                        order: order++,
                        startTime: slot.startTime,
                        isFavorite: !slot.isAiSuggestion,
                        dayNumber: dayPlan.day,
                        date: dayPlan.date
                    });
                }
            }
        }

        console.log(`Successfully generated ${itineraryData.dayPlans.length}-day itinerary with ${itineraryItems.length} items (${likedPlaces.length} liked + ${(itineraryData.newSuggestedPlaces || []).length} AI suggested)`);

        return Response.json({
            itineraryItems,
            dayPlans: itineraryData.dayPlans,
            summary: itineraryData.summary,
            accommodationOptions: itineraryData.accommodationOptions || [],
            badge: itineraryData.badge
        });

    } catch (error) {
        console.error("Error generating itinerary:", error);

        // Fallback to simple generation
        const { preferences, likedPlaces } = await request.json();
        return generateSimpleItinerary(preferences, likedPlaces);
    }
}

// Fallback simple itinerary generator
function generateSimpleItinerary(preferences: UserPreferences, likedPlaces: Place[]) {
    const timeSlots = generateTimeSlots(
        preferences.timeRangeStart || "10:00",
        preferences.timeRangeEnd || "18:00",
        likedPlaces.length
    );

    const itineraryItems: ItineraryItem[] = likedPlaces.map((place, index) => ({
        place,
        order: index + 1,
        startTime: timeSlots[index],
        isFavorite: true,
    }));

    return Response.json({
        itineraryItems,
        dayPlans: [{
            day: 1,
            date: new Date(preferences.startDate || new Date()).toISOString().split('T')[0],
            places: itineraryItems.map(item => ({
                placeId: item.place.id,
                startTime: item.startTime,
                endTime: addMinutes(item.startTime || "10:00", item.place.estimatedDuration || 60),
                notes: ""
            })),
            totalCost: 0,
            totalDuration: likedPlaces.reduce((sum, p) => sum + (p.estimatedDuration || 60), 0)
        }],
        summary: {
            totalCost: 0,
            totalDays: 1,
            totalPlaces: likedPlaces.length,
            tips: []
        }
    });
}

function generateTimeSlots(startTime: string, endTime: string, count: number): string[] {
    const [startHour, startMin] = startTime.split(":").map(Number);
    const [endHour, endMin] = endTime.split(":").map(Number);

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    const totalMinutes = endMinutes - startMinutes;
    const slotDuration = Math.floor(totalMinutes / count);

    const slots: string[] = [];
    for (let i = 0; i < count; i++) {
        const slotMinutes = startMinutes + i * slotDuration;
        const hour = Math.floor(slotMinutes / 60);
        const min = slotMinutes % 60;
        slots.push(`${hour.toString().padStart(2, "0")}:${min.toString().padStart(2, "0")}`);
    }

    return slots;
}

function addMinutes(time: string, minutes: number): string {
    const [hour, min] = time.split(":").map(Number);
    const totalMinutes = hour * 60 + min + minutes;
    const newHour = Math.floor(totalMinutes / 60) % 24;
    const newMin = totalMinutes % 60;
    return `${newHour.toString().padStart(2, "0")}:${newMin.toString().padStart(2, "0")}`;
}
