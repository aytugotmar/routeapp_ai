"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import { Icon, LatLngExpression } from "leaflet";

import "leaflet/dist/leaflet.css";
import "@/styles/map.css";
import type { Place, ItineraryItem } from "@/types";
import { MapPin, Clock, Navigation } from "lucide-react";

interface MapComponentProps {
    places: ItineraryItem[];
    center?: [number, number];
    zoom?: number;
}

// Fix for default marker icons in Next.js - Modern gradient design
const createCustomIcon = (index: number, total: number) => {
    // Create gradient colors from start (teal) to end (coral)
    const hue = 170 - (index / total) * 50; // 170 (teal) to 120 (green)
    const color = `hsl(${hue}, 65%, 45%)`;
    const shadowColor = `hsl(${hue}, 65%, 30%)`;

    return new Icon({
        iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 42" width="40" height="52">
        <defs>
          <linearGradient id="grad${index}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style="stop-color:${color};stop-opacity:1" />
            <stop offset="100%" style="stop-color:${shadowColor};stop-opacity:1" />
          </linearGradient>
          <filter id="shadow${index}" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2"/>
            <feOffset dx="0" dy="2" result="offsetblur"/>
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.3"/>
            </feComponentTransfer>
            <feMerge>
              <feMergeNode/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <g filter="url(#shadow${index})">
          <path d="M16 2 C9 2 4 7 4 14 C4 23 16 40 16 40 S28 23 28 14 C28 7 23 2 16 2 Z" 
                fill="url(#grad${index})" stroke="white" stroke-width="2"/>
          <circle cx="16" cy="14" r="5" fill="white" opacity="0.95"/>
          <text x="16" y="18" font-family="Arial, sans-serif" font-size="13" font-weight="bold" 
                fill="${shadowColor}" text-anchor="middle">${index + 1}</text>
        </g>
      </svg>
    `)}`,
        iconSize: [40, 52],
        iconAnchor: [20, 52],
        popupAnchor: [0, -52],
    });
};

export default function MapComponent({
    places,
    center,
    zoom = 13,
}: MapComponentProps) {
    const [isClient, setIsClient] = useState(false);

    // Ensure we only render map on client side
    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) {
        return (
            <div className="w-full h-full bg-sand-100 rounded-2xl flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-moss-500 border-t-transparent mx-auto mb-4"></div>
                    <p className="text-earth-700 dark:text-gray-300">Harita yükleniyor...</p>
                </div>
            </div>
        );
    }

    // Calculate center if not provided
    const mapCenter: [number, number] = center || [
        places[0]?.place.coordinates.lat || 41.0082,
        places[0]?.place.coordinates.lng || 28.9784,
    ];

    // Create route line coordinates
    const routeCoordinates: LatLngExpression[] = places.map((item) => [
        item.place.coordinates.lat,
        item.place.coordinates.lng,
    ]);

    const MapContent = () => (
        <>
            <MapContainer
                center={mapCenter}
                zoom={zoom}
                scrollWheelZoom={true}
                className="w-full h-full"
                style={{ minHeight: "400px" }}
                zoomControl={false}
            >
                {/* Modern, minimal harita stili - Carto Voyager */}
                <TileLayer
                    attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    subdomains="abcd"
                    maxZoom={20}
                />

                {/* Route lines removed for cleaner view - only markers shown */}

                {/* Place Markers */}
                {places.map((item, index) => (
                    <Marker
                        key={item.place.id}
                        position={[
                            item.place.coordinates.lat,
                            item.place.coordinates.lng,
                        ]}
                        icon={createCustomIcon(index, places.length)}
                    >
                        <Popup
                            className="modern-popup"
                            maxWidth={280}
                        >
                            <div className="p-3">
                                {/* Header with gradient badge */}
                                <div className="flex items-start justify-between mb-3">
                                    <h3 className="font-bold text-gray-900 text-base leading-tight pr-2">
                                        {item.place.name}
                                    </h3>
                                    <span className="bg-gray-900 dark:bg-gray-800 text-white text-xs px-3 py-1.5 rounded-full font-bold shadow-md flex-shrink-0">
                                        #{index + 1}
                                    </span>
                                </div>

                                {/* Description */}
                                <p className="text-gray-600 text-sm mb-3 line-clamp-3 leading-relaxed">
                                    {item.place.description}
                                </p>

                                {/* Tags with modern style */}
                                <div className="flex flex-wrap gap-1.5 mb-3">
                                    {Array.isArray(item.place.vibeTags) && item.place.vibeTags.slice(0, 3).map((tag, idx) => (
                                        <span
                                            key={idx}
                                            className="text-xs bg-gradient-to-r from-sand-200 to-sand-300 text-earth-800 px-2.5 py-1 rounded-lg font-semibold border border-sand-400/50 shadow-sm"
                                        >
                                            #{tag}
                                        </span>
                                    ))}
                                </div>

                                {/* Time & Duration with icons */}
                                <div className="space-y-2 pt-2 border-t border-gray-200">
                                    {item.startTime && (
                                        <div className="flex items-center gap-2.5 text-moss-700">
                                            <div className="w-6 h-6 bg-moss-100 rounded-lg flex items-center justify-center">
                                                <Clock className="w-3.5 h-3.5" />
                                            </div>
                                            <span className="text-sm font-semibold">{item.startTime}</span>
                                        </div>
                                    )}
                                    {item.place.estimatedDuration && (
                                        <div className="flex items-center gap-2.5 text-water-700">
                                            <div className="w-6 h-6 bg-water-100 rounded-lg flex items-center justify-center">
                                                <Navigation className="w-3.5 h-3.5" />
                                            </div>
                                            <span className="text-sm font-semibold">{item.place.estimatedDuration} dakika</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </>
    );

    return (
        <div className="w-full h-full rounded-2xl overflow-hidden shadow-lg relative">
            <MapContent />
        </div>
    );
}
