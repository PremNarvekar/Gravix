'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Square, Navigation, Flame, Timer, Activity, MapPin, ChevronLeft } from 'lucide-react';
import { useTracker } from '@/hooks/useTracker';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import MapWrapper from '@/components/activity/MapWrapper';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatDuration } from '@/lib/helpers';
import { cn } from '@/lib/utils';
import DashboardLayout from '@/components/layout/DashboardLayout';

const activityTypes = [
    { id: 'run', label: 'Running', icon: '🏃‍♂️', color: 'bg-primary' },
    { id: 'walk', label: 'Walking', icon: '🚶', color: 'bg-emerald-500' },
    { id: 'cycling', label: 'Cycling', icon: '🚴', color: 'bg-blue-500' },
];

export default function ActivityPage() {
    const router = useRouter();
    const user = useAuthStore((s) => s.user);
    const { isTracking, currentPos, route, stats, startTracking, stopTracking } = useTracker(user?.profile?.weight || 70);
    const [activityType, setActivityType] = useState('run');
    const [isPaused, setIsPaused] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const handleStart = () => {
        startTracking();
        setIsPaused(false);
    };

    const handleStop = async () => {
        stopTracking();
        setIsSaving(true);
        try {
            await api.post('/activity', {
                type: activityType,
                duration: stats.duration,
                distance: stats.distance,
                calories: stats.calories,
                steps: stats.steps,
                route: route
            });
            router.push('/dashboard');
        } catch (error) {
            console.error('Failed to save activity:', error);
            setIsSaving(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="relative min-h-[calc(100vh-160px)] lg:min-h-0">
                <AnimatePresence mode="wait">
                    {!isTracking ? (
                        <motion.div
                            key="selection"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="space-y-8 lg:space-y-12"
                        >
                            {/* Header */}
                            <div>
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-4">
                                    <Navigation className="h-3 w-3 text-primary fill-primary" />
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary">GPS READY</span>
                                </div>
                                <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F5F7]">
                                    Start <span className="text-primary">Track Mode</span>
                                </h1>
                                <p className="text-muted-foreground mt-2 font-medium">Select your activity and hit the pavement.</p>
                            </div>

                            {/* Activity Type Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6">
                                {activityTypes.map((type) => (
                                    <button
                                        key={type.id}
                                        onClick={() => setActivityType(type.id)}
                                        className={cn(
                                            "relative flex flex-col items-center justify-center p-8 rounded-[32px] border-2 transition-all duration-300 group",
                                            activityType === type.id
                                                ? "border-primary bg-primary/10 shadow-2xl shadow-primary/10"
                                                : "border-white/[0.04] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/10"
                                        )}
                                    >
                                        <div className={cn(
                                            "flex h-16 w-16 items-center justify-center rounded-2xl text-3xl mb-4 transition-transform group-hover:scale-110",
                                            activityType === type.id ? "bg-primary text-white" : "bg-white/[0.05]"
                                        )}>
                                            {type.icon}
                                        </div>
                                        <span className={cn(
                                            "text-lg font-bold tracking-tight",
                                            activityType === type.id ? "text-primary" : "text-muted-foreground"
                                        )}>{type.label}</span>
                                        {activityType === type.id && (
                                            <motion.div
                                                layoutId="active-bg"
                                                className="absolute inset-0 rounded-[30px] border border-primary/50 pointer-events-none"
                                            />
                                        )}
                                    </button>
                                ))}
                            </div>

                            {/* Map Preview Container */}
                            <Card className="relative h-80 lg:h-96 w-full overflow-hidden rounded-[32px] border-white/[0.08] shadow-2xl">
                                <MapWrapper currentPos={currentPos || { lat: 0, lng: 0, timestamp: 0 }} route={[]} zoom={13} />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />

                                {!currentPos && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-md">
                                        <div className="text-center space-y-4">
                                            <div className="h-12 w-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
                                            <p className="text-xs font-bold uppercase tracking-widest text-[#F5F5F7]">Sychnoizing GPS...</p>
                                        </div>
                                    </div>
                                )}
                            </Card>

                            {/* Start Button */}
                            <div className="max-w-md mx-auto">
                                <Button
                                    onClick={handleStart}
                                    disabled={!currentPos}
                                    size="lg"
                                    className="w-full h-20 rounded-[28px] text-2xl font-bold shadow-2xl shadow-primary/30 group"
                                >
                                    <Play className="mr-3 h-8 w-8 fill-current transition-transform group-hover:scale-110" />
                                    START TRACKING
                                </Button>
                                <p className="text-center text-xs font-bold text-muted-foreground uppercase tracking-[0.2em] mt-6 opacity-40">
                                    Performance OS · GPS v2.4
                                </p>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="tracking"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.05 }}
                            className="fixed inset-0 z-[100] bg-black lg:relative lg:inset-auto lg:z-0 lg:h-[calc(100vh-200px)] lg:bg-transparent"
                        >
                            {/* Stats Interface - Full Screen Layout */}
                            <div className="flex flex-col h-full lg:rounded-[40px] lg:overflow-hidden lg:border lg:border-white/10 lg:shadow-2xl">
                                {/* Top Stats Bar */}
                                <div className="p-8 lg:p-10 bg-gradient-to-b from-black/90 to-transparent relative z-20">
                                    <div className="flex flex-col items-center mb-10">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary mb-2">Elapsed Time</p>
                                        <h1 className="text-7xl lg:text-8xl font-black tracking-tighter tabular-nums text-white">
                                            {formatDuration(stats.duration)}
                                        </h1>
                                    </div>

                                    <div className="grid grid-cols-3 gap-6 lg:gap-12">
                                        {[
                                            { icon: MapPin, label: 'Distance', value: stats.distance.toFixed(2), unit: 'KM', color: 'text-blue-400' },
                                            { icon: Flame, label: 'Energy', value: stats.calories, unit: 'KCAL', color: 'text-primary' },
                                            { icon: Activity, label: 'Pace', value: stats.pace.toFixed(1), unit: 'M/K', color: 'text-emerald-400' },
                                        ].map((stat, i) => (
                                            <div key={i} className="text-center space-y-2">
                                                <div className={cn("inline-flex items-center gap-1.5 font-bold uppercase tracking-widest text-[10px]", stat.color)}>
                                                    <stat.icon className="h-3 w-3" />
                                                    {stat.label}
                                                </div>
                                                <div className="flex items-baseline justify-center gap-1">
                                                    <span className="text-3xl lg:text-4xl font-black text-white tabular-nums">{stat.value}</span>
                                                    <span className="text-[10px] font-bold text-muted-foreground">{stat.unit}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Map Area */}
                                <div className="flex-1 relative">
                                    <MapWrapper currentPos={currentPos} route={route} zoom={16} />
                                    <div className="absolute inset-0 bg-black/10 pointer-events-none" />
                                </div>

                                {/* Control Dock */}
                                <div className="p-10 bg-gradient-to-t from-black to-transparent relative z-20">
                                    <div className="flex items-center justify-center gap-8">
                                        <motion.button
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => setIsPaused(!isPaused)}
                                            className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/5 border border-white/10 backdrop-blur-3xl text-white transition-colors hover:bg-white/10"
                                        >
                                            {isPaused ? <Play className="h-8 w-8 fill-current" /> : <Pause className="h-8 w-8 fill-current" />}
                                        </motion.button>

                                        <motion.button
                                            whileTap={{ scale: 0.9 }}
                                            onClick={handleStop}
                                            disabled={isSaving}
                                            className="flex h-28 w-28 items-center justify-center rounded-[40px] bg-red-600 shadow-2xl shadow-red-600/40 text-white transition-transform hover:scale-105 disabled:opacity-50"
                                        >
                                            {isSaving ? (
                                                <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white" />
                                            ) : (
                                                <Square className="h-12 w-12 fill-current" />
                                            )}
                                        </motion.button>

                                        <div className="hidden lg:block absolute left-10 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground opacity-30">
                                            LIVE DATA STREAM
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </DashboardLayout>
    );
}
