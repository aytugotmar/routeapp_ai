import { GoogleGenerativeAI } from "@google/generative-ai";
import type { UserPreferences, Place } from "@/types";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

interface GenerateMorePlacesRequest {
    preferences: UserPreferences;
    likedPlaces: Place[];
    existingPlaceIds: string[];
    existingVenueNames?: string[];
}

export async function POST(request: Request) {
    try {
        const { preferences, likedPlaces, existingPlaceIds, existingVenueNames = [] }: GenerateMorePlacesRequest = await request.json();

        console.log("Generating more places based on:", {
            likedCount: likedPlaces.length,
            existingCount: existingPlaceIds.length,
            existingVenueNamesCount: existingVenueNames.length
        });

        // Validate API key
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "your_api_key_here") {
            return Response.json({
                places: []
            });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

        // Analyze liked places to understand user preferences
        const likedCategories = likedPlaces.map(p => p.category);
        const likedVibes = likedPlaces.flatMap(p => p.vibeTags);
        const likedDescriptions = likedPlaces.map(p => `${p.name}: ${p.description}`).join("\n");

        // Persona descriptions matching the main API
        const personaInstructions: Record<string, string> = {
            "dedikoducu-teyze": "🗣️ DEDİKODUCU TEYZE karakterinde yaz! 'Bak şimdi sana bir şey söyleyeceğim...', 'Yaa şaka mı bu?' gibi ifadeler kullan. Mahalle dedikodularıyla dolu, komik ve samimi anlat!",
            "melankolik-sair": "🎭 MELANKOLİK ŞAİR karakterinde yaz! 'Zaman burada durmuş gibi...', şiirsel metaforlar kullan. Duygusal, romantik ve nostaljik betimle!",
            "enerjik-yerel": "⚡ ENERJİK YEREL karakterinde yaz! ÇOK FAZLA ünlem işareti!!! BÜYÜK harflerle vurgu! 'MUHTEŞEM!', 'İNANILMAZ!' gibi heyecanlı ifadeler!",
            "tarihci-dede": "📚 TARİHÇİ DEDE karakterinde yaz! Tarihler, kaynak belirtme, 'M.Ö. X yılında...', 'Kaynaklara göre...' gibi akademik ama akıcı dil kullan!"
        };

        const prompt = `Sen akıllı bir yerel rehbersin. Kullanıcı bazı yerleri beğendi ve benzer yerler istiyoruz.

KULLANICI TERCİHLERİ:
- Konum: ${preferences.location}
- Kişi sayısı: ${preferences.numberOfPeople}
- Bütçe: ${preferences.budget} ${preferences.currency}
- İlgi alanları: ${preferences.interests.join(", ")}
- Rehber tarzı: ${preferences.guidePersona || preferences.guidePersonas?.[0] || "enerjik-yerel"}

⚠️ ZORUNLU KARAKTER ROLÜ: ${personaInstructions[(preferences.guidePersona || preferences.guidePersonas?.[0]) as keyof typeof personaInstructions] || personaInstructions["enerjik-yerel"]}
HER AÇIKLAMADA BU KARAKTERİ TAM ANLAMIYLA BENİMSE!

BEĞENİLEN YERLER (Bu yerlere benzer şeyler öner):
${likedDescriptions}

BEĞENİLEN KATEGORİLER: ${[...new Set(likedCategories)].join(", ")}
BEĞENİLEN VİBELER: ${[...new Set(likedVibes)].join(", ")}

⚠️ ZATEN GÖSTERİLEN YERLER (ASLA bunları önerme):
${existingVenueNames.length > 0 ? existingVenueNames.join(", ") : "Henüz yok"}

ÖNEMLİ TALIMATLAR:
1. TAM OLARAK 10 YENİ yer öner (10+10 batch loading için)
2. ⚠️ ZATEN GÖSTERİLEN YERLERİ ASLA ÖNERİLMEYECEK - Yukarıdaki listeye bakıp tekrar etme!
3. Beğenilen yerlerin tarzına ve kategorilerine benzer olsun
4. Aynı bölgede veya yakın bölgelerde olsun
5. Benzer atmosfer ve vibe'a sahip olsun
6. Her yer için detaylı, KARAKTER DOLU açıklama yaz (4-6 cümle)
7. ⚠️ HER AÇIKLAMAYI ${preferences.guidePersona} KARAKTERINDE YAZ - Bu çok önemli!
8. MUTLAKA gerçek koordinat ver (gerçek mekanlar için gerçek koordinatlar)
9. Her cümle seçilen PERSONA karakterinin ağzından çıkmış gibi yazılmalı!

${preferences.needsAccommodation ? "⚠️ KONAKLAMA İSTENİYOR - Bir konaklama önerisi de ekle!" : ""}

JSON formatında dön (sadece JSON, başka hiçbir şey yazma):
{
  "places": [
    {
      "id": "unique-id-xxx",
      "name": "Mekan İsmi",
      "coordinates": { "lat": 41.xxx, "lng": 28.xxx },
      "description": "Detaylı, ilgi çekici açıklama...",
      "category": "cafe|museum|park|restaurant|viewpoint|historic|shopping|accommodation",
      "vibeTags": ["etiket1", "etiket2", "etiket3"],
      "imagePrompt": "3D isometric illustration of...",
      "estimatedDuration": 60,
      "estimatedCost": 150
    }
  ]
}`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        console.log("Gemini API Raw Response (more places):", responseText);

        // Clean the response
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error("No valid JSON found in response");
        }

        const cleanedResponse = jsonMatch[0];
        const data = JSON.parse(cleanedResponse);

        // Filter out already seen places
        const newPlaces = data.places.filter(
            (place: Place) => !existingPlaceIds.includes(place.id)
        );

        console.log(`Generated ${newPlaces.length} new places`);

        return Response.json({
            places: newPlaces
        });

    } catch (error) {
        console.error("Error generating more places:", error);
        return Response.json(
            {
                error: "Failed to generate more places",
                details: error instanceof Error ? error.message : "Unknown error"
            },
            { status: 500 }
        );
    }
}
