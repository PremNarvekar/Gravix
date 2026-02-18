'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircle2, Zap, ArrowRight, Trophy, TrendingUp, Calendar, LayoutDashboard } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import XPProgressBar from '@/components/gamification/XPProgressBar';
import { useGamificationStore } from '@/store/gamificationStore';
import { useWorkouts } from '@/hooks/useWorkout';
import { formatVolume, calculateWorkoutXP } from '@/lib/helpers';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export default function WorkoutSummaryPage() {
    const { data } = useWorkouts(1, 1);
    const { triggerXPAnimation, addXP } = useGamificationStore();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const latestWorkout = data?.workouts?.[0];
    const totalSets = latestWorkout?.exercises.reduce((s, e) => s + e.sets.length, 0) || 0;
    const xpGained = calculateWorkoutXP(totalSets);

    useEffect(() => {
        if (latestWorkout && mounted) {
            addXP(xpGained);
            triggerXPAnimation(xpGained);
        }
    }, [latestWorkout?._id, mounted]);

    const motivationalMessages = [
        'CONSISTENCY BEATS PERFECTION.',
        'ANOTHER STEP TOWARDS PEAK PERFORMANCE.',
        'MOMENTUM SUSTAINED. KEEP PUSHING.',
        'CHAMPIONS ARE BUILT IN THE DARK.',
    ];
    // Use a fixed index for server/client consistency if needed, but here simple choice is fine
    const message = motivationalMessages[0];

    const fadeIn = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5 }
    };

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-2xl space-y-12 py-10 pb-32">
                {/* Header Success Visualization */}
                <div className="text-center space-y-6">
                    <motion.div
                        initial={{ scale: 0, rotate: -20 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', damping: 12, stiffness: 100 }}
                        className="relative inline-block"
                    >
                        <div className="absolute inset-0 bg-primary/20 blur-[40px] rounded-full scale-150" />
                        <div className="relative z-10 mx-auto flex h-28 w-28 items-center justify-center rounded-[40px] bg-primary shadow-2xl shadow-primary/40">
                            <Trophy className="h-12 w-12 text-white" />
                        </div>
                        <motion.div
                            className="absolute -top-2 -right-2 h-10 w-10 bg-[#0E0F12] border-2 border-primary rounded-full flex items-center justify-center"
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.5 }}
                        >
                            <CheckCircle2 className="h-6 w-6 text-primary" />
                        </motion.div>
                    </motion.div>

                    <motion.div {...fadeIn} transition={{ delay: 0.2 }}>
                        <h1 className="text-4xl lg:text-5xl font-black tracking-tighter text-[#F5F5F7] uppercase">
                            Session <span className="text-primary">Accomplished</span>
                        </h1>
                        <p className="text-xs font-bold tracking-[0.4em] text-muted-foreground mt-4 opacity-60">
                            {message}
                        </p>
                    </motion.div>
                </div>

                {/* Performance Metrics Grid */}
                <div className="grid grid-cols-3 gap-4 lg:gap-6">
                    {[
                        { label: 'Total Load', value: formatVolume(latestWorkout?.totalVolume || 0), unit: 'kg', icon: TrendingUp, color: 'text-primary' },
                        { label: 'Exercises', value: latestWorkout?.exercises.length || 0, unit: 'moves', icon: Zap, color: 'text-blue-400' },
                        { label: 'Work Sets', value: totalSets, unit: 'sets', icon: Calendar, color: 'text-emerald-400' },
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            {...fadeIn}
                            transition={{ delay: 0.3 + i * 0.1 }}
                        >
                            <Card className="p-6 border-white/[0.04] bg-white/[0.02] flex flex-col items-center text-center rounded-[24px]">
                                <stat.icon className={cn("h-4 w-4 mb-3", stat.color)} />
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl lg:text-3xl font-black text-[#F5F5F7] tabular-nums">{stat.value}</span>
                                    <span className="text-[10px] font-bold text-muted-foreground uppercase">{stat.unit}</span>
                                </div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40 mt-2">{stat.label}</p>
                            </Card>
                        </motion.div>
                    ))}
                </div>

                {/* Gamification Reward Card */}
                <motion.div
                    {...fadeIn}
                    transition={{ delay: 0.6 }}
                >
                    <Card className="relative overflow-hidden p-10 lg:p-12 border-primary/20 bg-white/[0.02] rounded-[40px] text-center border-2 shadow-2xl shadow-primary/5">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />

                        <div className="relative z-10 space-y-8">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-primary mb-2">Performance Bonus</p>
                                <motion.h2
                                    className="text-6xl font-black text-primary tracking-tighter"
                                    initial={{ scale: 1 }}
                                    animate={{ scale: [1, 1.1, 1] }}
                                    transition={{ delay: 1, duration: 0.5 }}
                                >
                                    +{xpGained} XP
                                </motion.h2>
                            </div>

                            <div className="space-y-4 max-w-sm mx-auto">
                                <XPProgressBar />
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-relaxed">
                                    You are <span className="text-white">420 XP</span> away from Level 12
                                </p>
                            </div>
                        </div>

                        {/* Decorative Background Elements */}
                        <div className="absolute -left-10 -bottom-10 h-40 w-40 bg-primary/5 blur-[80px] rounded-full" />
                        <div className="absolute -right-10 -top-10 h-40 w-40 bg-primary/10 blur-[80px] rounded-full" />
                    </Card>
                </motion.div>

                {/* Action Interface */}
                <motion.div
                    className="grid sm:grid-cols-2 gap-4 lg:gap-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                >
                    <Button
                        asChild
                        variant="ghost"
                        className="h-20 rounded-[28px] text-sm font-bold uppercase tracking-[0.2em] text-[#F5F5F7] bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.08] hover:text-white"
                    >
                        <Link href="/dashboard">
                            <LayoutDashboard className="h-5 w-5 mr-3 opacity-60" />
                            Return to Status
                        </Link>
                    </Button>

                    <Button
                        asChild
                        className="h-20 rounded-[28px] text-sm font-bold uppercase tracking-[0.2em] shadow-2xl shadow-primary/20"
                    >
                        <Link href="/workout/start">
                            <Zap className="h-5 w-5 mr-3" />
                            Initialize New Session
                        </Link>
                    </Button>
                </motion.div>

                <p className="text-center text-[10px] font-bold text-muted-foreground uppercase opacity-20 tracking-[0.5em]">
                    System Synchronized · Gravity v.8.4
                </p>
            </div>
        </DashboardLayout>
    );
}
