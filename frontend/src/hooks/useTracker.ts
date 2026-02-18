import { useState, useEffect, useRef } from 'react';
import api from '@/lib/api';

export interface LocationPoint {
    lat: number;
    lng: number;
    timestamp: number;
}

export interface ActivityStats {
    duration: number; // seconds
    distance: number; // km
    calories: number;
    steps: number;
    pace: number; // min/km
}

const haversineDistance = (coords1: LocationPoint, coords2: LocationPoint) => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(coords2.lat - coords1.lat);
    const dLon = deg2rad(coords2.lng - coords1.lng);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(coords1.lat)) * Math.cos(deg2rad(coords2.lat)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
};

const deg2rad = (deg: number) => deg * (Math.PI / 180);

const calculateCalories = (distanceKm: number, weightKg: number, durationSec: number) => {
    // METs: Running (~10), Walking (~3.5)
    // Threshold: 7 km/h (~4.3 mph)
    const speedKmh = distanceKm / (durationSec / 3600);
    const met = speedKmh > 7 ? 10 : 3.5;
    const hours = durationSec / 3600;
    return Math.round(met * weightKg * hours);
};

export const useTracker = (userWeight: number = 70) => {
    const [isTracking, setIsTracking] = useState(false);
    const [currentPos, setCurrentPos] = useState<LocationPoint | null>(null);
    const [route, setRoute] = useState<LocationPoint[]>([]);
    const [stats, setStats] = useState<ActivityStats>({
        duration: 0,
        distance: 0,
        calories: 0,
        steps: 0,
        pace: 0,
    });
    const [activityId, setActivityId] = useState<string | null>(null);

    // Refs for mutable values during intervals
    const watchId = useRef<number | null>(null);
    const startTimeRef = useRef<number | null>(null); // To store the start timestamp of the activity

    const startTracking = async () => {
        try {
            const { data } = await api.post('/activity/start', { type: 'run' }); // Default to run for now, can be passed as arg
            setActivityId(data.activity._id);
            setIsTracking(true);
            setRoute([]);
            setStats({ duration: 0, distance: 0, calories: 0, pace: 0, steps: 0 });
            startTimeRef.current = Date.now();

            // Start GPS watch
            watchId.current = navigator.geolocation.watchPosition(
                (pos) => {
                    const { latitude, longitude } = pos.coords;
                    const point = { lat: latitude, lng: longitude, timestamp: pos.timestamp };

                    setRoute(prev => {
                        const newRoute = [...prev, point];
                        if (newRoute.length > 1) {
                            const lastPoint = newRoute[newRoute.length - 2];
                            const dist = haversineDistance(lastPoint, point);
                            if (dist > 0.005) { // Only count if moved > 5 meters to reduce drift
                                setStats(prevStats => {
                                    const newDist = prevStats.distance + dist;
                                    const durationSec = (Date.now() - startTimeRef.current!) / 1000;
                                    return {
                                        ...prevStats,
                                        distance: newDist,
                                        duration: durationSec,
                                        calories: calculateCalories(newDist, userWeight, durationSec), // Simplified
                                        pace: newDist > 0 ? (durationSec / 60) / newDist : 0,
                                        steps: prevStats.steps + Math.floor(dist * 1315) // Approx steps/km (1315 steps/km for 0.76m stride)
                                    };
                                });

                                // Send update to backend every 5 points or so to avoid spamming
                                if (newRoute.length % 5 === 0) {
                                    api.put(`/activity/${data.activity._id}/update`, {
                                        route: newRoute.slice(-5), // Send last 5 points
                                        duration: (Date.now() - startTimeRef.current!) / 1000,
                                        distance: stats.distance, // Note: using stats ref would be better here but simple for now
                                        calories: stats.calories,
                                        steps: stats.steps
                                    }).catch(console.error);
                                }
                            }
                        }
                        return newRoute;
                    });
                    setCurrentPos(point);
                },
                (err) => console.error(err),
                { enableHighAccuracy: true, distanceFilter: 5 }
            );

        } catch (error) {
            console.error('Failed to start tracking:', error);
        }
    };

    const stopTracking = async () => {
        if (watchId.current !== null) {
            navigator.geolocation.clearWatch(watchId.current);
            watchId.current = null;
        }
        setIsTracking(false);

        if (activityId) {
            try {
                await api.put(`/activity/${activityId}/end`);
            } catch (error) {
                console.error('Failed to end activity:', error);
            }
        }
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
        };
    }, []);

    return { isTracking, currentPos, route, stats, startTracking, stopTracking, setRoute };
};
