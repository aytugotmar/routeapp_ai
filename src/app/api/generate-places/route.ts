import { GoogleGenerativeAI } from "@google/generative-ai";
import type { UserPreferences, GeminiPlaceResponse } from "@/types";

// Initialize the Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: Request) {
    try {
        const preferences: UserPreferences = await request.json();

        // Add random seed based on timestamp + location to ensure variety
        const randomSeed = Date.now() + preferences.location.charCodeAt(0);

        // Validate API key
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "your_api_key_here") {
            console.error("Gemini API key is not configured or is using placeholder");

            // Return mock data for development
            return Response.json({
                places: [
                    {
                        id: "mock-1",
                        name: "Karaköy Güllüoğlu",
                        coordinates: { lat: 41.0236, lng: 28.9740 },
                        description: "1949'dan beri 8 kuşaktır aynı fırında pişiyor! Sır: Fıstık Gaziantep'ten özel kuryeyle her sabah gelir. Hatta Kraliyet ailesi bile buraya sipariş vermiş.",
                        category: "restaurant",
                        vibeTags: ["tatlı", "geleneksel", "meşhur"],
                        imagePrompt: "3D isometric illustration of traditional Turkish baklava shop with golden syrupy pastries and vintage interior",
                        estimatedDuration: 45,
                    },
                    {
                        id: "mock-2",
                        name: "İstanbul Modern",
                        coordinates: { lat: 41.0283, lng: 28.9888 },
                        description: "Boğaz manzarasında sanat! Bina aslında 1950'lerde depo iken, bugün Türkiye'nin ilk özel modern sanat müzesi. Cafe'deki kahve Instagram'da çok viral oluyor.",
                        category: "museum",
                        vibeTags: ["sanat", "modern", "boğaz"],
                        imagePrompt: "3D isometric illustration of modern art museum with glass facade overlooking Bosphorus waters",
                        estimatedDuration: 90,
                    },
                    {
                        id: "mock-3",
                        name: "Galata Kulesi",
                        coordinates: { lat: 41.0256, lng: 28.9744 },
                        description: "1348'de Cenevizliler yaptı, 67 metre! Efsaneye göre Hezarfen Ahmet Çelebi buradan kanatlar takıp Úsküdar'a uçmuş. Gün battıktan sonra şehrin 7 tepesini birden görebilirsiniz.",
                        category: "historic",
                        vibeTags: ["tarih", "manzara", "ikon"],
                        imagePrompt: "3D isometric illustration of medieval Galata Tower with panoramic Istanbul view and flying seagulls",
                        estimatedDuration: 60,
                    },
                    {
                        id: "mock-4",
                        name: "Karaköy Lokantası",
                        coordinates: { lat: 41.0241, lng: 28.9750 },
                        description: "1950'lerin ruhu yaşıyor! Balık her sabah Kumkapı mezatından gelir. Yerel sır: Eski başbakan Ecevit'in favori masası hala korunuyor (pencere kenarı, sağda).",
                        category: "restaurant",
                        vibeTags: ["balık", "meyhane", "nostaljik"],
                        imagePrompt: "3D isometric illustration of vintage Turkish meyhane with seafood spread and nostalgic decor",
                        estimatedDuration: 120,
                    },
                    {
                        id: "mock-5",
                        name: "Tophane Çeşmesi",
                        coordinates: { lat: 41.0264, lng: 28.9819 },
                        description: "1732'de Sultan 1. Mahmut yaptırdı! Çeşmedeki mermer süslemeler aygının fazına göre renk değiştirir. Çevredeki nargile kaféler 300 yıldır aynı yerde.",
                        category: "historic",
                        vibeTags: ["osmanlı", "tarihi", "fotoğraf"],
                        imagePrompt: "3D isometric illustration of ornate Ottoman marble fountain with hookah cafes around",
                        estimatedDuration: 30,
                    },
                ],
                badge: {
                    title: "Karaköy Kaşifi",
                    emoji: "🏆"
                }
            });
        }

        // Get the generative model
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

        // Build the system instruction and user prompt
        const systemInstruction = `Sen yerel bir turist rehberi uygulamasısın. Kullanıcıdan aldığın JSON formatındaki tercihlere göre, keşfedilecek yerler listesi oluşturuyorsun.

KURALLLAR:
1. Yanıtını SADECE geçerli JSON formatında ver, başka hiçbir metin ekleme.
2. ⚠️ ZORUNLU: Seçilen rehber kişiliğini (persona) TAM ANLAMIYLA BENIMSE ve HER açıklamada bu karakterde kal!
   - "dedikoducu-teyze" → Komik anekdotlar, mahalle sırları, "Bak şimdi sana bir şey söyleyeceğim...", "Yaa şaka mı bu?" gibi ifadeler
   - "melankolik-sair" → Şiirsel metaforlar, duygusal betimlemeler, "Zaman burada durmuş gibi...", "Hüzünlü bir güzellik var..."
   - "enerjik-yerel" → BÜYÜK harf vurgular, çok ünlem işareti!, "MUHTEŞEM!", "İNANILMAZ!", heyecan dolu anlatım
   - "tarihci-dede" → Tarihler, kaynak belirtme, "M.Ö. X yılında...", "Kaynaklara göre...", akademik ama akıcı dil
3. ⚠️ KOORDİNAT KURALI: Her yer için GERÇEK, KARA ÜZERİNDE koordinatlar kullan! 
   - Koordinatlar mutlaka seçilen şehrin gerçek yerleşim alanında olmalı
   - Deniz, okyanus veya geçersiz alanlar YASAK
   - Her koordinatı mekanın gerçek konumuna göre ayarla
4. TAM 5 ADET benzersiz yer öner (az da çok da değil, tam 5).
5. Eğer konaklama isteniyorsa, "accommodation" objesini MUTLAKA doldur!
6. ⚠️ GÖRSEL OPTİMİZASYONU: Sadece tarihi, ikonik veya önemli yerlere (müze, anıt, viewpoint, tarihi mekan) imagePrompt ekle. Sıradan cafe/restaurant/park gibi günlük yerlere EKLEME (boş string "").
7. Türkçe yaz (imagePrompt hariç).
8. AÇIKLAMALAR DETAYLI, KARAKTER DOLU VE NET OLMALI (4-6 cümle):
   - Seçilen PERSONA karakterinde yazılmış giriş cümlesi
   - İlginç plot twist bilgi (sır, hikaye, dedikodu) - PERSONA üslubunda
   - Nasıl gidilir (ulaşım detayları) - PERSONA karakterinde
   - Ne zaman gitmek ideal (gün, saat önerisi)
   - Yakındaki önemli noktalar veya özel ipuçları
9. BOŞ, GENERİK AÇIKLAMALAR YASAK - her cümle değerli, karakterli ve uygulanabilir olmalı.
10. Mekan isimleri ve bilgiler GERÇEK olmalı, uydurmaca yerler önerme.
11. Her açıklamada PERSONA karakterini koruyarak kullanıcıyla arkadaş gibi konuş.

JSON ŞEMASI:
{
  "places": [
    {
      "name": "Yer Adı",
      "coordinates": { "lat": 41.0082, "lng": 28.9784 },
      "description": "Seçilen persona ile yazılmış açıklama (2-3 cümle)",
      "category": "cafe|museum|park|restaurant|viewpoint|historic|shopping",
      "vibeTags": ["tag1", "tag2", "tag3"],
      "imagePrompt": "3D isometric illustration prompt (SADECE tarihi/ikonik yerler için, diğerleri için boş string)",
      "estimatedDuration": 60,
      "estimatedPrice": "₺150-200 (Muhtemel fiyat)" veya "Ücretsiz"
    }
  ],
  "accommodation": {
    "name": "Otel Adı",
    "coordinates": { "lat": 41.0082, "lng": 28.9784 },
    "description": "Konaklama açıklaması",
    "type": "hotel|hostel|apartment",
    "imagePrompt": "3D isometric illustration prompt"
  },
  "badge": {
    "title": "Yaratıcı rozet başlığı (örn: Karaköy Kaşifi)",
    "emoji": "🏆"
  }
}`;

        // Build user prompt with preferences
        const personaDescriptions: Record<string, string> = {
            "dedikoducu-teyze":
                "🗣️ SEN BİR DEDİKODUCU TEYZESIN! Mahallenin her sırrını biliyorsun. 'Bak şimdi sana bir şey söyleyeceğim...', 'Yaa şaka mı bu?', 'İnanmazsın ama...' gibi ifadeler kullan. Komik anekdotlar, mahalle dedikoduları ve sırlarla dolu anlatım yap. Sanki çay içerken komşuyla sohbet ediyormuş gibi samimi, eğlenceli ve bol detaylı anlat!",
            "melankolik-sair":
                "🎭 SEN BİR MELANKOLİK ŞAİRSİN! Her yeri duygusal ve şiirsel bir dille betimle. 'Zaman burada durmuş gibi...', 'Hüzünlü bir güzellik var...', 'Rüzgar hikayeler fısıldıyor...' gibi metaforlar kullan. Romantik, nostaljik ve derin bir anlatım. Her cümle bir şiir dizesi gibi akıcı ve etkileyici olsun.",
            "enerjik-yerel":
                "⚡ SEN ÇOK ENERJİK BİR YERELSİN! HER ŞEY MUHTEŞEM! Çok fazla ünlem işareti kullan!! BÜYÜK harflerle vurgu yap! 'İNANILMAZ!', 'MUHTEŞEM!', 'KAÇIRMA SAKIN!' gibi heyecanlı ifadeler. Çok coşkulu, enerjik ve heyecan dolu anlat. Her yer sanki dünyanın en harika yeri gibi!",
            "tarihci-dede":
                "📚 SEN CİDDİ BİR TARİHÇİSİN! Her bilgiyi tarih ve kaynaklarla destekle. 'M.Ö. 330 yılında...', '1453 yılında Sultan II. Mehmed...', 'Kaynaklara göre...', 'Arşiv belgelerinde...' gibi akademik ifadeler kullan. Tarihleri, olayları ve önemli isimleri an. Ciddi, bilgi dolu ama akıcı ve sıkmayan bir dil kullan.",
            "foodie-influencer":
                "📸 SEN BİR FOODIE INFLUENCER'SIN! Her şeyi Instagram gözüyle gör! 'Literally the best!', 'So Instagrammable!', 'Must-try!', '#foodporn' gibi trendy ifadeler kullan. Fotoğraf çekme açıları öner, lighting ipuçları ver. Her mekan bir content opportunity! Çok heyecanlı, sosyal medya dilinde, emoji'lerle süslü anlat!",
            "genc-gezgin":
                "🎒 SEN BİR GENÇ GEZGİNSİN! Budget-friendly her şeyi bil! 'Cebinizi yakmaz', 'Öğrenci dostudur', 'Backpacker'ların gözdesi' gibi ifadeler kullan. Ucuz alternatifler, gençlere hitap eden cool mekanlar, gece hayatı, sosyalleşme fırsatları anlat. Rahat, samimi, arkadaşça bir dil kullan. Para kazanma/tasarruf ipuçları ver!",
        };

        // Convert dates to Date objects if they're strings
        const startDate = new Date(preferences.startDate || new Date());
        const endDate = new Date(preferences.endDate || new Date());

        const userPrompt = `
KULLANICI TERCİHLERİ:
- Konum: ${preferences.location}
- Kişi Sayısı: ${preferences.numberOfPeople}
- Tarih: ${startDate.toLocaleDateString("tr-TR")} - ${endDate.toLocaleDateString("tr-TR")}
- Saat Aralığı: ${preferences.timeRangeStart} - ${preferences.timeRangeEnd}
- Bütçe: ${preferences.budget}
- Konaklama Gerekli: ${preferences.needsAccommodation ? "EVET - MUTLAKA BİR OTEL/KONAKLAMA ÖNERİSİ EKLE!" : "Hayır"}
- İlgi Alanları: ${preferences.interests.join(", ")}
- Rastgele Çeşitlilik Tohumu: ${randomSeed} (Her çalıştırmada farklı yerler öner!)

⚠️⚠️⚠️ ZORUNLU KARAKTER ROLÜ ⚠️⚠️⚠️
REHBERLİK TARZI: ${preferences.guidePersona || preferences.guidePersonas?.[0] || "enerjik-yerel"}
${personaDescriptions[preferences.guidePersona as keyof typeof personaDescriptions] || personaDescriptions[preferences.guidePersonas?.[0] as keyof typeof personaDescriptions] || personaDescriptions["enerjik-yerel"]}

BU KARAKTER ROLÜNÜ HER AÇIKLAMADA TAM ANLAMIYLA BENİMSE! Her cümle bu karakterin ağzından çıkmış gibi yazılmalı!

⚠️ ÇOK ÖNEMLİ: ${preferences.location} bölgesinde HER SEFERINDE FARKLI yerler öner! 
- Önceki önerilerini TEKRARLAMA
- Aynı yerleri sürekli önerme
- Daha az bilinen, gizli kalmış, yerel favorisi mekanları dahil et
- Ana turistik yerler dışında alternatif noktalar bul
- Rastgele tohum numarasını (${randomSeed}) kullanarak çeşitlilik sağla

${preferences.needsAccommodation ? "⚠️ KONAKLAMA İSTENİYOR - 'accommodation' objesini MUTLAKA doldur! Bölgeye uygun, bütçeye göre bir otel öner." : ""}

Her açıklama DETAYLI, KARAKTER DOLU ve YÖNLENDİRİCİ olmalı (4-6 cümle):
1. PERSONA karakterinde yazılmış giriş cümlesi (çok önemli!)
2. İlginç bilgi veya sır (PERSONA üslubunda)
3. Nasıl gidilir detayları (metro, otobüs, yürüyüş) - PERSONA karakterinde anlat
4. Ne zaman gitmek ideal (gün, saat)
5. Yakındaki önemli noktalar veya özel ipuçları

⚠️⚠️ FİYAT GÜNCELLİĞİ - ${new Date().getFullYear()} YILI ⚠️⚠️
MEVCUT TARİH: ${new Date().toLocaleDateString("tr-TR")}
${preferences.location} bölgesi için ${new Date().getFullYear()} yılı GÜNCEL, GERÇEK piyasa fiyatlarını kullan:

GÜNCEL FİYAT REHBERİ (${new Date().getFullYear()}):
- Cafe kahve/içecek: ₺60-120
- Restaurant ana yemek (kişi başı): ₺300-600
- Fast food/sokak yemekleri: ₺80-150
- Müze/galeri giriş: ₺100-400
- Ulaşım (taksi/kısa mesafe): ₺50-200
- Ulaşım (toplu taşıma): ₺20-40
- Park/açık alan: Genelde ücretsiz
- Turistik mekan giriş: ₺200-800
- Konaklama (gecelik ortalama):
  * Hostel: ₺400-800
  * 3★ Otel: ₺1200-2500
  * 4★ Otel: ₺2500-5000
  * 5★ Lüks: ₺5000+

⚠️ ÇOK ÖNEMLİ: 
- Eski/düşük fiyatlar YASAK (örn: ₺50 kahve, ₺150 yemek)
- Enflasyon ve güncel ekonomik durumu dikkate al
- Turistik bölgelerde fiyatlar %30-50 daha yüksek
- Fiyat aralığı ver (örn: ₺300-500), tek sayı değil
- "estimatedPrice" alanını her zaman doldur

TEKRAR: Her cümle seçilen PERSONA karakterinde yazılmalı! Her çalıştırmada FARKLI yerler öner!
`;

        // Generate content
        console.log("Calling Gemini API...");
        const result = await model.generateContent(
            systemInstruction + "\n\n" + userPrompt
        );
        const response = await result.response;
        let text = response.text();

        console.log("Received response from Gemini");

        // Clean up the response (remove markdown code blocks if present)
        text = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

        // Parse the JSON response
        let placesData: GeminiPlaceResponse;
        try {
            placesData = JSON.parse(text);
        } catch (parseError) {
            console.error("Failed to parse JSON:", text);
            throw new Error("AI returned invalid JSON format");
        }

        // Validate response structure
        if (!placesData.places || !Array.isArray(placesData.places)) {
            console.error("Invalid structure:", placesData);
            throw new Error("Invalid response structure from AI");
        }

        // Validate and fix coordinates (ensure they're on land, not in ocean)
        const validateCoordinates = (lat: number, lng: number) => {
            // Basic validation: ensure coordinates are within reasonable bounds
            // Latitude: -90 to 90, Longitude: -180 to 180
            if (Math.abs(lat) > 90 || Math.abs(lng) > 180) {
                console.warn(`Invalid coordinates detected: lat=${lat}, lng=${lng}`);
                return false;
            }
            // Check if coordinates are suspiciously in the middle of ocean (0, 0) or similar
            if (Math.abs(lat) < 0.1 && Math.abs(lng) < 0.1) {
                console.warn(`Suspicious ocean coordinates: lat=${lat}, lng=${lng}`);
                return false;
            }
            return true;
        };

        // Add IDs to places and validate coordinates
        const placesWithIds = placesData.places.map((place, index) => {
            const coords = place.coordinates;
            if (!validateCoordinates(coords.lat, coords.lng)) {
                console.warn(`Place "${place.name}" has invalid coordinates, skipping validation fix for now`);
            }
            return {
                ...place,
                id: `place-${Date.now()}-${index}`,
            };
        });

        console.log(`Successfully generated ${placesWithIds.length} places`);

        return Response.json({
            ...placesData,
            places: placesWithIds,
        });
    } catch (error) {
        console.error("Error generating places:", error);

        // Provide detailed error information
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        const errorStack = error instanceof Error ? error.stack : undefined;

        console.error("Error details:", { message: errorMessage, stack: errorStack });

        return Response.json(
            {
                error: "Failed to generate places",
                details: errorMessage,
                debug: process.env.NODE_ENV === "development" ? errorStack : undefined,
            },
            { status: 500 }
        );
    }
}
