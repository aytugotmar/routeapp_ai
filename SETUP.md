# 🚀 RotApp - Setup & Development Guide

## 📋 Pre-Hackathon Checklist

### 1. Environment Setup ✅
- [x] Node.js 18+ installed
- [x] VS Code or preferred IDE
- [x] Git configured
- [ ] Google Gemini API key obtained

### 2. Get Your Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with Google account
3. Click "Create API Key"
4. Copy the key
5. Add to `.env.local`:
   ```
   GEMINI_API_KEY=your_actual_key_here
   ```

### 3. Install Dependencies

```bash
npm install
```

This installs:
- Next.js 15
- React 19
- Tailwind CSS
- Framer Motion
- Leaflet & React-Leaflet
- Google Generative AI SDK
- Lucide React (icons)
- TypeScript

## 🏃‍♂️ Running the App

### Development Mode

```bash
npm run dev
```

App will be available at: `http://localhost:3000`

### Build for Production

```bash
npm run build
npm start
```

## 🧪 Testing the App

### Test Flow

1. **Home Page** (`/`)
   - Fill out the preference form
   - Select location: "İstanbul, Karaköy"
   - Choose interests
   - Select a guide persona
   - Submit

2. **Discover Page** (`/discover`)
   - Swipe through AI-generated places
   - Right swipe = Add to itinerary
   - Left swipe = Skip
   - Complete all cards

3. **Itinerary Page** (`/itinerary`)
   - View selected places on map
   - See timeline with suggested times
   - Check your earned badge
   - Print or download

## 🐛 Common Issues & Fixes

### Issue: "GEMINI_API_KEY is not configured"
**Fix**: Make sure `.env.local` exists and has your API key

### Issue: Map not loading
**Fix**: Leaflet CSS might be missing. Check `MapComponent.tsx` has:
```tsx
import "leaflet/dist/leaflet.css";
```

### Issue: Hydration errors
**Fix**: Map component is already configured for client-side only rendering with `dynamic` import

### Issue: TypeScript errors
**Fix**: Run `npm run build` to see detailed errors

## 📊 Data Flow

```
User Input (Form)
    ↓
localStorage: USER_PREFERENCES
    ↓
API: /api/generate-places (Gemini)
    ↓
localStorage: ITINERARY
    ↓
Swipe Interface
    ↓
localStorage: SWIPE_HISTORY (liked places)
    ↓
Itinerary Page (Map + Timeline)
```

## 🎨 Customization

### Change Color Palette

Edit `tailwind.config.ts`:
```typescript
colors: {
  moss: { /* your greens */ },
  terracotta: { /* your reds */ },
  // ...
}
```

### Add New Guide Personas

Edit `src/lib/constants.ts`:
```typescript
export const GUIDE_PERSONAS: GuidePersonaOption[] = [
  // Add your persona here
  {
    id: "your-persona",
    name: "Your Persona Name",
    description: "Description",
    emoji: "🎭",
  },
];
```

Also update API route prompt in `src/app/api/generate-places/route.ts`

### Add New Interests

Edit `src/lib/constants.ts`:
```typescript
export const INTERESTS: InterestOption[] = [
  // Add your interest
  { id: "your-interest", label: "Label", emoji: "🎯" },
];
```

## 🔧 Advanced Configuration

### Change AI Model

In `src/app/api/generate-places/route.ts`:
```typescript
const model = genAI.getGenerativeModel({ 
  model: "gemini-pro"  // or "gemini-1.5-pro", "gemini-1.5-flash"
});
```

### Adjust AI Response

Modify the system instruction in the API route to change how places are described.

### Map Customization

In `MapComponent.tsx`, change:
- `TileLayer` URL for different map styles
- Marker icons (custom SVG markers)
- Polyline style for routes

## 📱 Mobile Responsiveness

All components are mobile-responsive using Tailwind's responsive classes:
- `sm:` - Small screens (640px+)
- `md:` - Medium screens (768px+)
- `lg:` - Large screens (1024px+)

Test on mobile:
```bash
# Your local IP might be needed
npm run dev -- -H 0.0.0.0
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import on Vercel
3. Add environment variable: `GEMINI_API_KEY`
4. Deploy!

### Other Platforms

Works on any Node.js hosting:
- Netlify
- Railway
- Render
- AWS Amplify

**Important**: Set `GEMINI_API_KEY` environment variable on your platform.

## 📈 Performance Tips

- Map component is lazy-loaded (no SSR)
- Images are placeholders (add real images later)
- LocalStorage limits: ~5-10MB per domain
- Consider IndexedDB for larger datasets

## 🎯 Hackathon Presentation Tips

1. **Demo Flow**: Have a rehearsed user story
2. **Backup Data**: Pre-populate localStorage if API fails
3. **Offline Mode**: Consider mock data for demos
4. **Screenshots**: Take them beforehand
5. **Video**: Record a demo video as backup

## 🆘 Emergency Fallback

If Gemini API fails during demo, create mock data:

```typescript
// In discover/page.tsx
const mockPlaces: Place[] = [
  {
    id: "1",
    name: "Karaköy Güllüoğlu",
    description: "En iyi baklava burda valla!",
    coordinates: { lat: 41.0236, lng: 28.9740 },
    vibeTags: ["tatlı", "geleneksel", "meşhur"],
    imagePrompt: "...",
    category: "restaurant",
    estimatedDuration: 45,
  },
  // ... more places
];
```

## 📚 Resources

- [Next.js Docs](https://nextjs.org/docs)
- [Gemini API Docs](https://ai.google.dev/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Framer Motion](https://www.framer.com/motion/)
- [React Leaflet](https://react-leaflet.js.org/)

## 🤝 Team Collaboration

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/your-feature

# Make changes
git add .
git commit -m "feat: your feature"

# Push
git push origin feature/your-feature
```

### Task Division

- **Frontend**: PreferenceForm, SwipeDeck styling
- **API**: Gemini integration, prompt engineering
- **Map**: MapComponent, route optimization
- **Design**: Colors, animations, UX flow

---

**Good luck with your hackathon! 🎉**
