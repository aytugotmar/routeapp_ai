# 🚀 RotApp - Hackathon Quick Reference

## 🏗️ Complete Project Structure

```
rotapp_v1/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── generate-places/
│   │   │       └── route.ts              # ✅ Gemini API integration
│   │   ├── discover/
│   │   │   └── page.tsx                  # ✅ Swipe interface
│   │   ├── itinerary/
│   │   │   └── page.tsx                  # ✅ Final itinerary + map
│   │   ├── favicon.ico
│   │   ├── globals.css                   # ✅ Tailwind + custom styles
│   │   ├── layout.tsx                    # Root layout
│   │   └── page.tsx                      # ✅ Home with form
│   ├── components/
│   │   ├── PreferenceForm.tsx            # ✅ User input form (all fields)
│   │   ├── SwipeDeck.tsx                 # ✅ Tinder-style cards
│   │   └── MapComponent.tsx              # ✅ Leaflet integration
│   ├── lib/
│   │   ├── constants.ts                  # ✅ Personas, interests, budgets
│   │   └── utils.ts                      # ✅ Helper functions
│   └── types/
│       └── index.ts                      # ✅ All TypeScript types
├── public/
├── .env.local                            # ✅ API keys (gitignored)
├── .env.local.example                    # ✅ Template
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── next-env.d.ts
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── README.md                             # ✅ Full documentation
├── SETUP.md                              # ✅ Detailed setup guide
├── tailwind.config.ts                    # ✅ Custom color palette
└── tsconfig.json
```

## ✅ Completed Features

### 1. Onboarding & Preferences Form ✅
- [x] Location input
- [x] Number of people (counter with +/-)
- [x] Date range picker (start/end)
- [x] Time range (start/end)
- [x] Budget selection (3 options)
- [x] Accommodation checkbox
- [x] Interests (7 multi-select pills)
- [x] Guide persona selection (4 personas)
- [x] Form validation
- [x] Beautiful animations (Framer Motion)

### 2. AI Integration ✅
- [x] Gemini API route (`/api/generate-places`)
- [x] System instruction with persona context
- [x] JSON response parsing
- [x] Error handling
- [x] Turkish language support

### 3. Swipe Interface ✅
- [x] Tinder-style cards with Framer Motion
- [x] Drag-to-swipe functionality
- [x] Visual feedback (BEĞEN/ATLA overlays)
- [x] Stack effect (3 cards visible)
- [x] Card counter
- [x] Smooth transitions
- [x] Manual buttons (Heart/X)

### 4. Map & Itinerary ✅
- [x] Leaflet + OpenStreetMap integration
- [x] Custom markers with SVG
- [x] Route polyline
- [x] Popups with place details
- [x] Timeline view
- [x] Time slots generation
- [x] Badge system (gamification)
- [x] Trip info display
- [x] Print functionality

### 5. Design System ✅
- [x] Nature color palette (Moss, Terracotta, Sand, Clay)
- [x] Glassmorphism effects
- [x] Rounded corners & shadows
- [x] Responsive design (mobile-first)
- [x] Smooth animations throughout
- [x] Consistent spacing & typography

## 🎨 Design Tokens

```css
/* Primary Colors */
--moss-500: #3d8b6a
--terracotta-500: #d87150
--sand-50: #faf9f7
--clay-500: #9f846d

/* Effects */
.glass-card: backdrop-blur-lg + shadow
.glass: backdrop-blur-md + border

/* Spacing */
Consistent: p-4, p-6, p-8
Gap: gap-2, gap-4, gap-6
```

## 📱 Responsive Breakpoints

```
Mobile:  < 640px (default)
Tablet:  640px+ (sm:)
Desktop: 1024px+ (lg:)
```

## 🔑 Environment Variables

```bash
GEMINI_API_KEY=your_key_here
```

## 🎭 Guide Personas

1. **Dedikoducu Teyze** 👵
   - Style: Komik, yerel sırlar
   - Voice: Esprili, mahalle teyze

2. **Melankolik Şair** 🎭
   - Style: Duygusal, şiirsel
   - Voice: Romantik, nostaljik

3. **Enerjik Yerel** ⚡
   - Style: Coşkulu, heyecanlı
   - Voice: Ünlemler, enerji dolu

4. **Tarihçi Dede** 📚
   - Style: Bilgi dolu, akademik
   - Voice: Tarihi detaylar

## 🏷️ Available Interests

- 🏛️ Tarih (History)
- 🍽️ Yemek (Food)
- 🌿 Doğa (Nature)
- 🎨 Sanat (Art)
- 💎 Gizli Yerler (Hidden Gems)
- 📸 Fotoğraf (Photography)
- 🛍️ Alışveriş (Shopping)

## 💾 LocalStorage Structure

```typescript
// Key: vibequest_preferences
{
  location: string,
  numberOfPeople: number,
  startDate: Date,
  endDate: Date,
  timeRangeStart: "HH:MM",
  timeRangeEnd: "HH:MM",
  budget: "budget" | "mid-range" | "luxury",
  needsAccommodation: boolean,
  interests: Interest[],
  guidePersona: GuidePersona
}

// Key: vibequest_itinerary
{
  places: Place[],
  accommodation?: Accommodation,
  badge: { title: string, emoji: string }
}

// Key: vibequest_swipe_history
ItineraryItem[]
```

## 🚀 Quick Commands

```bash
# Start development
npm run dev

# Build for production
npm run build

# Start production
npm start

# Lint code
npm run lint

# Type check
npx tsc --noEmit
```

## 🎬 Demo Flow (3 minutes)

1. **Intro (30s)**
   - Problem: Generic travel guides
   - Solution: AI + Personality

2. **Form Demo (45s)**
   - Fill out preferences
   - Show persona selection
   - Submit

3. **Swipe Demo (60s)**
   - Swipe a few cards
   - Show animations
   - Complete deck

4. **Itinerary Demo (45s)**
   - Show map with route
   - Scroll timeline
   - Display badge

## 🐛 Known Issues (MVP)

- [ ] No real image generation (placeholders)
- [ ] No user authentication
- [ ] No database (localStorage only)
- [ ] Coordinates from AI (may be inaccurate)
- [ ] Limited error handling
- [ ] No offline mode

## 🔮 Future Features (Post-Hackathon)

- Real-time place availability
- Social sharing
- User accounts
- Save multiple trips
- Collaborative planning
- Weather integration
- Expense tracking
- Route optimization
- Reviews & ratings
- Photo uploads

## 🎯 Judging Criteria Alignment

- **Innovation**: AI-powered with personality 🤖
- **Design**: Beautiful nature-inspired UI 🎨
- **Functionality**: Full user flow working 💪
- **Technical**: Modern stack, clean code 🔧
- **Market Fit**: Real problem solved 🎯

## 📞 Quick Troubleshooting

**API Error?**
→ Check `.env.local` has valid `GEMINI_API_KEY`

**Map not showing?**
→ Component is client-side only (using `dynamic` import)

**Build failing?**
→ Run `npm install` again

**TypeScript errors?**
→ Check `types/index.ts` exports

## 🎉 You're Ready!

All core features are implemented and working. Just:

1. Get your Gemini API key
2. Add to `.env.local`
3. Run `npm run dev`
4. Test the flow
5. Deploy to Vercel

**Good luck! 🚀**
