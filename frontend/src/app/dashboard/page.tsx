'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Play, Dumbbell, Activity, Flame, MapPin, Footprints, ArrowRight, Zap, Trophy, Calendar, TrendingUp } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import AIInsightCard from '@/components/dashboard/AIInsightCard';
import { CardSkeleton } from '@/components/shared/LoadingSkeleton';
import LevelBadge from '@/components/gamification/LevelBadge';
import StreakCounter from '@/components/gamification/StreakCounter';
import { useAuthStore } from '@/store/authStore';
import { useWorkouts } from '@/hooks/useWorkout';
import { useActivityStats } from '@/hooks/useActivityStats';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const fadeIn = {
    initial: { opacity: 0, y: 15 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 },
};

const StatCard = ({ icon: Icon, label, value, unit, colorClass, delay }: any) => (
    <motion.div
        variants={fadeIn}
        initial="initial"
        animate="animate"
        transition={{ delay }}
    >
        <Card className="p-6 border-white/[0.04] bg-white/[0.02] hover:bg-white/[0.04] transition-all group rounded-[24px]">
            <div className="flex items-center justify-between mb-4">
                <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl bg-opacity-10 transition-transform group-hover:scale-110", colorClass.replace('text-', 'bg-'))}>
                    <Icon className={cn("h-5 w-5", colorClass)} />
                </div>
                <div className="h-1.5 w-1.5 rounded-full bg-primary/20 group-hover:bg-primary transition-colors" />
            </div>
            <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-bold tracking-tight text-[#F5F5F7] tabular-nums">{value}</span>
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{unit}</span>
            </div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold mt-2 opacity-60">{label}</p>
        </Card>
    </motion.div>
);

export default function DashboardPage() {
    const user = useAuthStore((s) => s.user);
    const { data: workoutData, isLoading: workoutsLoading } = useWorkouts(1, 4);
    const { data: activityData } = useActivityStats('day');

    const todayStats = {
        steps: activityData?.totalSteps || 0,
        calories: activityData?.totalCalories || 0,
        distance: activityData?.totalDistance || 0,
        duration: activityData?.totalDuration || 0
    };

    const recentWorkouts = workoutData?.workouts || [];

    return (
        <DashboardLayout>
            <div className="space-y-10">
                {/* Header Section */}
                <motion.div {...fadeIn} className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-3">
                            <Zap className="h-3 w-3 text-primary fill-primary" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Performance Brief</span>
                        </div>
                        <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F5F7]">
                            Welcome back, <br className="md:hidden" />
                            <span className="text-primary">{user?.name?.split(' ')[0] || 'Athlete'}</span>
                        </h1>
                    </div>

                    <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-xl">
                        <StreakCounter />
                        <div className="h-10 w-px bg-white/[0.06] mx-1" />
                        <div className="flex items-center gap-3 px-3">
                            <LevelBadge />
                            <div className="flex flex-col">
                                <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">XP Balance</span>
                                <span className="text-sm font-bold text-[#F5F5F7]">1,240 <span className="text-[10px] text-primary">/ 2,400</span></span>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                    <StatCard
                        icon={Footprints}
                        label="Daily Steps"
                        value={todayStats.steps.toLocaleString()}
                        unit="steps"
                        colorClass="text-blue-400"
                        delay={0.1}
                    />
                    <StatCard
                        icon={Flame}
                        label="Energy Burn"
                        value={todayStats.calories}
                        unit="kcal"
                        colorClass="text-primary"
                        delay={0.15}
                    />
                    <StatCard
                        icon={MapPin}
                        label="Distance"
                        value={todayStats.distance.toFixed(1)}
                        unit="km"
                        colorClass="text-emerald-400"
                        delay={0.2}
                    />
                    <StatCard
                        icon={Activity}
                        label="Active Time"
                        value={Math.round(todayStats.duration / 60)}
                        unit="min"
                        colorClass="text-purple-400"
                        delay={0.25}
                    />
                </div>

                <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
                    {/* Main Actions & Activity Center */}
                    <div className="lg:col-span-8 space-y-10">
                        {/* Primary Quick Actions */}
                        <div className="grid md:grid-cols-2 gap-4">
                            <motion.div
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <Link href="/activity">
                                    <div className="relative overflow-hidden p-6 lg:p-8 rounded-[32px] bg-primary group border border-primary shadow-2xl shadow-primary/20 h-full">
                                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-500">
                                            <Play className="h-32 w-32 fill-white" />
                                        </div>
                                        <div className="relative z-10 space-y-4">
                                            <div className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                                                <Play className="h-6 w-6 fill-white text-white translate-x-0.5" />
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-bold text-white">Start Activity</h3>
                                                <p className="text-white/80 font-medium mt-1">Real-time GPS tracking for your run or walk.</p>
                                            </div>
                                            <div className="flex items-center text-xs font-bold uppercase tracking-widest text-white/60 pt-2 group-hover:text-white transition-colors">
                                                Enter Track Mode <ArrowRight className="ml-2 h-4 w-4" />
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>

                            <motion.div
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <Link href="/workout/start">
                                    <div className="relative overflow-hidden p-6 lg:p-8 rounded-[32px] bg-white/[0.03] border border-white/[0.06] hover:border-primary/50 transition-all h-full group">
                                        <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                            <Dumbbell className="h-32 w-32" />
                                        </div>
                                        <div className="relative z-10 space-y-4">
                                            <div className="h-14 w-14 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                                                <Dumbbell className="h-6 w-6 text-[#F5F5F7] group-hover:text-primary transition-colors" />
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-bold text-[#F5F5F7]">Log Workout</h3>
                                                <p className="text-muted-foreground font-medium mt-1">Track your strength progression and volume.</p>
                                            </div>
                                            <div className="flex items-center text-xs font-bold uppercase tracking-widest text-muted-foreground pt-2 group-hover:text-primary transition-colors">
                                                Open Log <ArrowRight className="ml-2 h-4 w-4" />
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        </div>

                        {/* Recent Performance History */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between px-2">
                                <div className="flex items-center gap-3">
                                    <h2 className="text-2xl font-bold tracking-tight">Recent Sessions</h2>
                                    <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">History</span>
                                </div>
                                <Button variant="ghost" size="sm" className="font-bold text-primary hover:bg-primary/10 rounded-xl" asChild>
                                    <Link href="/profile">View Full Log</Link>
                                </Button>
                            </div>

                            <div className="grid gap-4">
                                {workoutsLoading ? (
                                    <>
                                        <CardSkeleton />
                                        <CardSkeleton />
                                    </>
                                ) : recentWorkouts.length > 0 ? (
                                    recentWorkouts.map((workout, i) => (
                                        <motion.div
                                            key={workout._id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.1 * i }}
                                        >
                                            <Card className="p-5 border-white/[0.04] bg-white/[0.02] hover:bg-white/[0.04] transition-all group flex items-center gap-5 rounded-[24px]">
                                                <div className="h-14 w-14 rounded-2xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0 group-hover:border-primary/30 transition-colors">
                                                    <Dumbbell className="h-6 w-6 text-primary" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-0.5">
                                                        <h4 className="font-bold text-[#F5F5F7] truncate">Upper Body Session</h4>
                                                        <span className="h-1 w-1 rounded-full bg-white/20" />
                                                        <span className="text-[10px] font-bold text-muted-foreground uppercase">Today</span>
                                                    </div>
                                                    <p className="text-xs font-medium text-muted-foreground flex items-center gap-3">
                                                        <span className="flex items-center gap-1"><Zap className="h-3 w-3 text-primary" /> {workout.exercises.length} Exercises</span>
                                                        <span className="flex items-center gap-1"><Activity className="h-3 w-3 text-primary" /> {workout.totalVolume}kg Load</span>
                                                    </p>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <div className="text-sm font-bold text-primary mb-1">+240 XP</div>
                                                    <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest bg-white/5 py-1 px-2 rounded-lg border border-white/5">Complete</div>
                                                </div>
                                            </Card>
                                        </motion.div>
                                    ))
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-20 text-center bg-white/[0.01] rounded-[40px] border border-dashed border-white/[0.08]">
                                        <div className="h-20 w-20 rounded-full bg-white/[0.03] flex items-center justify-center mb-6">
                                            <Calendar className="h-10 w-10 text-muted-foreground/30" />
                                        </div>
                                        <h4 className="text-xl font-bold text-muted-foreground/80">System Idle</h4>
                                        <p className="text-sm text-muted-foreground/50 max-w-xs mt-2">Initialize your first session to begin performance tracking.</p>
                                        <Button className="mt-8 rounded-2xl px-10" asChild>
                                            <Link href="/workout/start">Start Now</Link>
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* AI Insights & sidebar Widgets */}
                    <div className="lg:col-span-4 space-y-10">
                        <AIInsightCard />

                        {/* Weekly Status Card */}
                        <Card className="p-8 border-white/[0.04] bg-white/[0.01] rounded-[32px]">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-6">Weekly Goal Progress</h3>
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                                        <span>Training Load</span>
                                        <span className="text-primary">85%</span>
                                    </div>
                                    <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                                        <div className="h-full w-[85%] bg-primary rounded-full neon-glow" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                                        <span>Step Count</span>
                                        <span className="text-blue-400">62%</span>
                                    </div>
                                    <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                                        <div className="h-full w-[62%] bg-blue-400 rounded-full" />
                                    </div>
                                </div>
                            </div>
                            <Button variant="ghost" className="w-full mt-8 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground hover:bg-white/5 rounded-xl">
                                System Overview
                            </Button>
                        </Card>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

