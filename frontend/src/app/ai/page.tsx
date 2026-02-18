'use client';

import { motion } from 'framer-motion';
import { Brain, Sparkles, TrendingUp, Zap, Activity, Shield, ChevronLeft, ArrowRight, BarChart3, Target, Info } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import Link from 'next/link';
import { useState } from 'react';

const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
};

export default function AIInsightsPage() {
    const [isGenerating, setIsGenerating] = useState(false);

    const { data: report, refetch } = useQuery({
        queryKey: ['fullAIReport'],
        queryFn: async () => {
            const { data } = await api.post('/ai/generate-holistic-plan');
            return data.plan;
        },
        enabled: true,
    });

    const handleRefresh = async () => {
        setIsGenerating(true);
        try {
            await refetch();
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-5xl mx-auto space-y-12 pb-32">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-6">
                    <div className="space-y-4">
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors group"
                        >
                            <ChevronLeft className="h-4 w-4 mr-1 transition-transform group-hover:-translate-x-1" />
                            Return to Matrix
                        </Link>
                        <h1 className="text-4xl lg:text-5xl font-black tracking-tight text-[#F5F5F7]">
                            Gravix <span className="text-primary">Intelligence</span>
                        </h1>
                        <p className="text-muted-foreground max-w-md font-medium">Neural analysis of your performance patterns and biometric data.</p>
                    </div>

                    <Button
                        onClick={handleRefresh}
                        disabled={isGenerating}
                        className="h-16 rounded-2xl px-10 text-sm font-bold uppercase tracking-widest shadow-2xl shadow-primary/20"
                    >
                        {isGenerating ? (
                            <span className="flex items-center gap-3">
                                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                RECALIBRATING...
                            </span>
                        ) : (
                            <span className="flex items-center gap-3">
                                <Sparkles className="h-5 w-5 fill-current" />
                                REGENERATE ANALYSIS
                            </span>
                        )}
                    </Button>
                </div>

                {/* The 5-Card Intelligence Grid */}
                <div className="grid lg:grid-cols-12 gap-6 lg:gap-8">
                    {/* 1. Core Synthesis (Main Card) */}
                    <motion.div {...fadeIn} className="lg:col-span-8">
                        <Card className="h-full p-10 rounded-[40px] border-primary/20 bg-white/[0.02] relative overflow-hidden group">
                            <div className="absolute -right-20 -top-20 h-80 w-80 bg-primary/10 blur-[100px] rounded-full pointer-events-none group-hover:opacity-20 transition-opacity" />

                            <div className="relative z-10 space-y-8">
                                <div className="flex items-center gap-4">
                                    <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                        <Brain className="h-8 w-8 text-primary" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black tracking-tight text-[#F5F5F7]">Neural Synthesis</h2>
                                        <p className="text-[10px] uppercase font-bold tracking-widest text-primary">Biometric Performance Report</p>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <p className="text-xl font-medium text-[#F5F5F7]/90 leading-relaxed italic">
                                        "{report?.analysis?.currentPerformance || 'Analyzing your performance patterns to synthesize a high-impact strategy...'}"
                                    </p>
                                    <div className="h-px w-20 bg-primary/50" />
                                    <div className="flex flex-wrap gap-4">
                                        {report?.analysis?.riskFlags?.map((flag: string, i: number) => (
                                            <div key={i} className="px-4 py-2 rounded-xl bg-red-600/10 border border-red-600/20 text-red-500 text-[11px] font-bold uppercase tracking-wider">
                                                ⚠️ Risk Detected: {flag}
                                            </div>
                                        )) || (
                                                <div className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[11px] font-bold uppercase tracking-wider">
                                                    ✅ Biometrics Nominal
                                                </div>
                                            )}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </motion.div>

                    {/* 2. Tactical Focus */}
                    <motion.div {...fadeIn} transition={{ delay: 0.1 }} className="lg:col-span-4">
                        <Card className="h-full p-10 rounded-[40px] border-white/[0.06] bg-white/[0.03] space-y-8">
                            <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                <Target className="h-6 w-6 text-blue-400" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">Tactical Focus</h3>
                                <p className="text-3xl font-black text-[#F5F5F7] tracking-tight">{report?.strategy?.focus || 'Calibrating...'}</p>
                            </div>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Your current training volume indicates a high capacity for {report?.strategy?.focus?.toLowerCase() || 'progress'}. Focus on controlled eccentric phases to maximize fiber recruitment.
                            </p>
                        </Card>
                    </motion.div>

                    {/* 3. Objective Target */}
                    <motion.div {...fadeIn} transition={{ delay: 0.2 }} className="lg:col-span-4">
                        <Card className="p-10 rounded-[40px] border-white/[0.06] bg-white/[0.03] flex flex-col justify-between group">
                            <div className="space-y-6">
                                <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                                    <BarChart3 className="h-6 w-6 text-emerald-400 group-hover:text-inherit" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground underline underline-offset-8 decoration-white/5 decoration-2">Weekly Objective</h3>
                                    <p className="text-2xl font-black text-white pt-2">{report?.strategy?.weeklyTarget || 'Defining Targets...'}</p>
                                </div>
                            </div>
                        </Card>
                    </motion.div>

                    {/* 4. Momentum Status */}
                    <motion.div {...fadeIn} transition={{ delay: 0.3 }} className="lg:col-span-4">
                        <Card className="p-10 rounded-[40px] border-white/[0.06] bg-white/[0.03] space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">Momentum</h3>
                                <div className="flex items-center gap-1 text-primary">
                                    <TrendingUp className="h-4 w-4" />
                                    <span className="text-xs font-bold">+12%</span>
                                </div>
                            </div>
                            <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                                <motion.div
                                    className="h-full bg-primary"
                                    initial={{ width: 0 }}
                                    animate={{ width: '72%' }}
                                    transition={{ duration: 1.5, delay: 0.5 }}
                                />
                            </div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-40">System Consistency Index: 0.84</p>
                        </Card>
                    </motion.div>

                    {/* 5. Insight Log */}
                    <motion.div {...fadeIn} transition={{ delay: 0.4 }} className="lg:col-span-4">
                        <Card className="p-10 rounded-[40px] bg-gradient-to-br from-primary to-orange-800 border-none group cursor-pointer relative overflow-hidden">
                            <div className="relative z-10 flex flex-col h-full justify-between min-h-[140px]">
                                <h3 className="text-2xl font-black text-white leading-tight">Historical <br />Audit</h3>
                                <div className="flex items-center gap-2 text-white/80 font-bold group-hover:translate-x-2 transition-transform">
                                    View Past Logs <ArrowRight className="h-5 w-5" />
                                </div>
                            </div>
                            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-700">
                                <Zap className="h-24 w-24 fill-white" />
                            </div>
                        </Card>
                    </motion.div>
                </div>

                {/* Footer Insight */}
                <motion.div
                    {...fadeIn}
                    transition={{ delay: 0.5 }}
                    className="flex flex-col md:flex-row items-center gap-8 p-10 rounded-[40px] bg-white/[0.02] border border-white/[0.06] border-dashed"
                >
                    <Info className="h-10 w-10 text-primary shrink-0" />
                    <p className="text-sm font-medium text-muted-foreground leading-relaxed text-center md:text-left">
                        Our intelligence engine cross-references your current session volume with historical biometric data to predict future performance output. Recalibrate manually after every major session for maximum accuracy.
                    </p>
                </motion.div>
            </div>
        </DashboardLayout>
    );
}
