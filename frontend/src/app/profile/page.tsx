'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Dumbbell, Trophy, LogOut, Shield, Zap, TrendingUp, Settings, ChevronRight, User } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import XPProgressBar from '@/components/gamification/XPProgressBar';
import LevelBadge from '@/components/gamification/LevelBadge';
import StreakCounter from '@/components/gamification/StreakCounter';
import { useAuthStore } from '@/store/authStore';
import { useGamificationStore } from '@/store/gamificationStore';
import { useWorkouts } from '@/hooks/useWorkout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatVolume, formatDate } from '@/lib/helpers';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const fadeIn = {
    initial: { opacity: 0, y: 15 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
};

export default function ProfilePage() {
    const user = useAuthStore((s) => s.user);
    const logout = useAuthStore((s) => s.logout);
    const xp = useGamificationStore((s) => s.xp);
    const totalWorkouts = useGamificationStore((s) => s.totalWorkouts);
    const { data } = useWorkouts(1, 100);

    const workouts = data?.workouts || [];
    const totalVolume = workouts.reduce((s, w) => s + w.totalVolume, 0);

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto space-y-12 pb-32">
                {/* Header / Identity Section */}
                <motion.div {...fadeIn} className="flex flex-col md:flex-row items-center md:items-end justify-between gap-8 pt-6">
                    <div className="flex flex-col md:flex-row items-center md:items-center gap-6 text-center md:text-left">
                        <div className="relative group">
                            <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full scale-110 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="relative flex h-24 w-24 items-center justify-center rounded-[32px] bg-white/[0.03] border border-white/[0.08] text-4xl font-black text-primary shadow-2xl">
                                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            <div className="absolute -bottom-1 -right-1 h-8 w-8 bg-primary rounded-xl border-4 border-[#0E0F12] flex items-center justify-center">
                                <Shield className="h-4 w-4 text-white fill-current" />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <h1 className="text-4xl font-black tracking-tight text-[#F5F5F7]">{user?.name || 'User'}</h1>
                            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest opacity-60">{user?.email}</p>
                            <div className="flex items-center justify-center md:justify-start gap-3 pt-2">
                                <div className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-bold text-primary uppercase tracking-[0.2em] shadow-lg shadow-primary/5">
                                    Lvl {Math.floor(xp / 100) + 1} Performance
                                </div>
                                {user?.subscription === 'pro' && (
                                    <div className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-[10px] font-bold text-amber-500 uppercase tracking-[0.2em] shadow-lg shadow-amber-500/5">
                                        PRO Elite
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-4 w-full md:w-auto">
                        <Button variant="ghost" className="flex-1 md:flex-none h-14 rounded-2xl bg-white/[0.03] border border-white/10 text-muted-foreground hover:text-white font-bold px-8">
                            <Settings className="h-4 w-4 mr-2" />
                            Settings
                        </Button>
                        <Button
                            onClick={() => { logout(); window.location.href = '/'; }}
                            className="flex-1 md:flex-none h-14 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold px-8 shadow-2xl shadow-red-600/10"
                        >
                            <LogOut className="h-4 w-4 mr-2" />
                            Sign Out
                        </Button>
                    </div>
                </motion.div>

                {/* Level Progress Visualizer */}
                <motion.div {...fadeIn} transition={{ delay: 0.1 }}>
                    <Card className="p-10 rounded-[40px] border-white/[0.06] bg-white/[0.01] relative overflow-hidden">
                        <div className="relative z-10 space-y-6">
                            <div className="flex justify-between items-end mb-2">
                                <h2 className="text-sm font-bold uppercase tracking-[0.3em] text-muted-foreground">Level Progression</h2>
                                <span className="text-xl font-black text-primary">{xp} <span className="text-xs text-muted-foreground">/ {(Math.floor(xp / 100) + 1) * 100} XP</span></span>
                            </div>
                            <XPProgressBar />
                            <p className="text-xs font-medium text-muted-foreground opacity-60 text-center">Your XP represents total system load and activity duration. Keep training to unlock elite badges.</p>
                        </div>
                        <div className="absolute -right-20 -top-20 h-64 w-64 bg-primary/5 blur-[100px] rounded-full" />
                    </Card>
                </motion.div>

                {/* Core Stats Matrix */}
                <motion.div {...fadeIn} transition={{ delay: 0.2 }} className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { label: 'Total XP Gained', value: xp, icon: Activity, color: 'text-primary' },
                        { label: 'Current Streak', value: <StreakCounter />, icon: TrendingUp, color: 'text-orange-400', isCustom: true },
                        { label: 'Sessions Complete', value: totalWorkouts || workouts.length, icon: Dumbbell, color: 'text-blue-400' },
                        { label: 'Tonnage Lifted', value: formatVolume(totalVolume), icon: Trophy, color: 'text-emerald-400', unit: 'KG' },
                    ].map((stat, i) => (
                        <Card key={i} className="p-6 lg:p-8 rounded-[32px] border-white/[0.04] bg-white/[0.02] hover:bg-white/[0.04] transition-all group overflow-hidden relative">
                            <div className={cn("inline-flex h-10 w-10 items-center justify-center rounded-xl bg-opacity-10 mb-6 group-hover:scale-110 transition-transform", stat.color.replace('text-', 'bg-'))}>
                                <stat.icon className={cn("h-5 w-5", stat.color)} />
                            </div>
                            {stat.isCustom ? (
                                <div className="text-left">{stat.value}</div>
                            ) : (
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-3xl font-black text-[#F5F5F7] tracking-tighter tabular-nums">{stat.value}</span>
                                    {stat.unit && <span className="text-[10px] font-bold text-muted-foreground uppercase">{stat.unit}</span>}
                                </div>
                            )}
                            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground opacity-40 mt-2">{stat.label}</p>
                            <div className="absolute -right-4 -bottom-4 h-16 w-16 bg-white/[0.02] rounded-full" />
                        </Card>
                    ))}
                </motion.div>

                {/* Performance History / Account Detail */}
                <div className="grid lg:grid-cols-2 gap-8">
                    <motion.div {...fadeIn} transition={{ delay: 0.3 }}>
                        <Card className="p-10 rounded-[40px] border-white/[0.06] bg-white/[0.02] h-full space-y-8">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                                    <Shield className="h-5 w-5 text-primary" />
                                </div>
                                <h2 className="text-xl font-black text-[#F5F5F7]">System Metadata</h2>
                            </div>
                            <div className="space-y-6">
                                <div className="flex justify-between items-center py-4 border-b border-white/[0.04]">
                                    <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground/60">Subscription Trace</span>
                                    <span className="text-[#F5F5F7] font-black uppercase tracking-widest text-sm bg-primary/20 px-4 py-1.5 rounded-xl border border-primary/30">
                                        {user?.subscription || 'Free Tier'}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center py-4 border-b border-white/[0.04]">
                                    <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground/60">Node Initialized</span>
                                    <span className="text-[#F5F5F7] font-black text-sm">
                                        {user?.createdAt ? formatDate(user.createdAt) : '24 JAN 2026'}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center py-4 border-b border-white/[0.04]">
                                    <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground/60">Device ID</span>
                                    <span className="text-[#F5F5F7] font-mono text-xs opacity-60">
                                        GXV-00234-AX
                                    </span>
                                </div>
                            </div>
                        </Card>
                    </motion.div>

                    <motion.div {...fadeIn} transition={{ delay: 0.4 }}>
                        <Card className="relative overflow-hidden p-10 rounded-[40px] border-white/[0.06] bg-gradient-to-br from-primary to-orange-800 h-full flex flex-col justify-between group">
                            <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:scale-125 transition-transform duration-700">
                                <Zap className="h-40 w-40 fill-white" />
                            </div>
                            <div className="relative z-10">
                                <h3 className="text-3xl font-black text-white leading-tight">Elite Analysis <br />Coming Soon</h3>
                                <p className="text-white/70 font-medium mt-4 max-w-[240px]">Deep-dive performance forecasting and AI coaching modules are being initialized.</p>
                            </div>
                            <Button className="relative z-10 w-full h-14 bg-white/20 backdrop-blur-md border border-white/30 text-white font-bold rounded-2xl hover:bg-white/30 transition-all mt-12">
                                VIEW THE MATRIX
                                <ChevronRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </DashboardLayout>
    );
}
