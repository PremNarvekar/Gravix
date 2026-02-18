'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocationPoint } from '@/hooks/useTracker';

// Fix Leaflet marker icons in Next.js
const icon = L.icon({
    iconUrl: '/images/marker-icon.png',
    shadowUrl: '/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

// Component to auto-center map on user
function RecenterAutomator({ lat, lng }: { lat: number, lng: number }) {
    const map = useMap();
    useEffect(() => {
        map.setView([lat, lng]);
    }, [lat, lng, map]);
    return null;
}

interface LiveMapProps {
    currentPos: LocationPoint | null;
    route: LocationPoint[];
    zoom?: number;
}

export default function LiveMap({ currentPos, route, zoom = 15 }: LiveMapProps) {
    if (!currentPos) {
        return (
            <div className="flex h-full w-full items-center justify-center bg-muted/20 text-muted-foreground animate-pulse">
                <p>Acquiring GPS Signal...</p>
            </div>
        );
    }

    return (
        <MapContainer
            center={[currentPos.lat, currentPos.lng]}
            zoom={zoom}
            scrollWheelZoom={true}
            className="h-full w-full rounded-2xl z-0"
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <RecenterAutomator lat={currentPos.lat} lng={currentPos.lng} />

            <Marker position={[currentPos.lat, currentPos.lng]}>
                <Popup>You are here</Popup>
            </Marker>

            {route.length > 1 && (
                <Polyline
                    positions={route.map(p => [p.lat, p.lng])}
                    pathOptions={{ color: '#4F8CFF', weight: 5 }}
                />
            )}
        </MapContainer>
    );
}
