# 🗺️ RotApp - AI-Powered Travel Route Planner

A hackathon MVP project built for personalized travel route planning using AI.

## 🎯 Project Overview

**RotApp** is an AI-powered travel route planning app that helps you discover the world's most popular destinations. Users get personalized recommendations based on their preferences, budget, and interests, presented through a fun Tinder-style swipe interface.

## ✨ Key Features

- 🎨 **Beautiful UI**: Nature-inspired color palette with glassmorphism effects
- 🤖 **AI-Powered**: Google Gemini API generates personalized recommendations
- 💃 **Tinder-Style Swipe**: Swipe right to save, left to skip
- 🗺️ **Interactive Map**: Leaflet integration with OpenStreetMap
- 👥 **Guide Personas**: Choose from 4 unique guide personalities
- 📍 **Smart Routing**: Automatic timeline generation
- 💾 **No Backend**: LocalStorage only (perfect for MVP)

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- Google Gemini API key ([Get it here](https://makersuite.google.com/app/apikey))

### Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Configure environment variables**:
```bash
# Edit .env.local and add your API key
GEMINI_API_KEY=your_api_key_here
```

3. **Run the development server**:
```bash
npm run dev
```

4. **Open your browser**: `http://localhost:3000`

## 🛠️ Tech Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS + Framer Motion
- React-Leaflet + OpenStreetMap
- Google Gemini API
- Lucide React Icons

## 📁 Project Structure

```
src/
├── app/
│   ├── api/generate-places/route.ts    # Gemini API
│   ├── discover/page.tsx               # Swipe interface
│   ├── itinerary/page.tsx             # Final route
│   └── page.tsx                        # Form page
├── components/
│   ├── PreferenceForm.tsx
│   ├── SwipeDeck.tsx
│   └── MapComponent.tsx
├── lib/
│   ├── constants.ts
│   └── utils.ts
└── types/index.ts
```

## 🎨 Color Palette

- Moss Green: #3d8b6a (Primary)
- Terracotta: #d87150 (Accent)
- Sand: #f2efe9 (Background)
- Clay: #9f846d (Secondary)

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
