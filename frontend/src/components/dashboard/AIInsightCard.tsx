'use client';

import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Brain, TrendingUp, Zap, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface HolisticPlan {
    analysis: {
        currentPerformance: string;
        riskFlags: string[];
    };
    strategy: {
        focus: string;
        weeklyTarget: string;
    };
}

export default function AIInsightCard() {
    const [isGenerating, setIsGenerating] = useState(false);

    const { data: plan, refetch } = useQuery({
        queryKey: ['holisticPlan'],
        queryFn: async () => {
            const { data } = await api.post('/ai/generate-holistic-plan');
            return data.plan as HolisticPlan;
        },
        enabled: false, // Only fetch on button click
    });

    const handleGenerate = async () => {
        setIsGenerating(true);
        try {
            await refetch();
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <Card className="relative overflow-hidden border-primary/20 bg-white/[0.03] transition-all hover:border-primary/40 group rounded-[32px]">
            {/* Ambient Background Glow */}
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
            <div className="absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-primary/5 blur-[100px] pointer-events-none" />

            <CardHeader className="relative z-10 pb-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
                            <Brain className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <CardTitle className="text-xl font-bold tracking-tight">Gravix Intelligence</CardTitle>
                            <CardDescription className="text-muted-foreground mt-0.5 font-medium">
                                Advanced Performance Analysis
                            </CardDescription>
                        </div>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="relative z-10">
                {!plan ? (
                    <div className="space-y-6">
                        <p className="text-[15px] text-muted-foreground leading-relaxed">
                            Analyze your gym and cardio performance to get a personalized 30-day strategy. Expert insight, zero guesswork.
                        </p>
                        <Button
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            variant="default"
                            size="lg"
                            className="w-full text-md font-bold rounded-2xl shadow-xl shadow-primary/20"
                        >
                            {isGenerating ? (
                                <span className="flex items-center gap-2">
                                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Analyzing Data...
                                </span>
                            ) : (
                                <span className="flex items-center gap-2">
                                    <Zap className="h-4 w-4 fill-current" />
                                    Generate 30-Day Strategy
                                </span>
                            )}
                        </Button>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        <div className="rounded-2xl bg-white/[0.02] p-6 border border-white/[0.05]">
                            <div className="flex items-start gap-4">
                                <TrendingUp className="mt-1 h-5 w-5 text-primary shrink-0" />
                                <div>
                                    <h4 className="text-xs font-bold uppercase tracking-widest text-primary mb-2">Performance Summary</h4>
                                    <p className="text-sm text-[#F5F5F7] leading-relaxed font-medium">
                                        {plan.analysis.currentPerformance}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {plan.analysis.riskFlags?.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {plan.analysis.riskFlags.map((flag, i) => (
                                    <span key={i} className="px-3 py-1.5 rounded-xl bg-orange-500/10 text-primary text-[11px] font-bold border border-primary/20 uppercase tracking-wider">
                                        ⚠️ {flag}
                                    </span>
                                ))}
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                            <div className="rounded-2xl bg-white/5 p-5 border border-white/5">
                                <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Weekly Focus</h4>
                                <p className="text-sm font-bold text-white">{plan.strategy.focus}</p>
                            </div>
                            <div className="rounded-2xl bg-white/5 p-5 border border-white/5">
                                <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Target</h4>
                                <p className="text-sm font-bold text-white">{plan.strategy.weeklyTarget}</p>
                            </div>
                        </div>

                        <Button variant="ghost" className="w-full text-primary font-bold hover:bg-primary/5 hover:text-primary rounded-xl">
                            View Full Analysis
                            <ChevronRight className="ml-1 h-4 w-4" />
                        </Button>
                    </motion.div>
                )}
            </CardContent>
        </Card>
    );
}
