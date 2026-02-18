'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Dumbbell, Zap, TrendingUp, ChevronLeft, Save, Check } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useWorkoutStore } from '@/store/workoutStore';
import { useCreateWorkout } from '@/hooks/useWorkout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { formatVolume } from '@/lib/helpers';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function StartWorkoutPage() {
    const router = useRouter();
    const { exercises, notes, addExercise, removeExercise, addSet, removeSet, updateSet, setNotes, getTotalVolume, reset } = useWorkoutStore();
    const createWorkout = useCreateWorkout();
    const [newExerciseName, setNewExerciseName] = useState('');

    const totalVolume = getTotalVolume();

    const handleAddExercise = useCallback(() => {
        if (!newExerciseName.trim()) return;
        addExercise(newExerciseName.trim());
        setNewExerciseName('');
    }, [newExerciseName, addExercise]);

    const handleFinish = () => {
        if (exercises.length === 0) return;
        createWorkout.mutate(
            { exercises, notes: notes || undefined },
            {
                onSuccess: () => {
                    reset();
                    router.push('/workout/summary');
                },
            }
        );
    };

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto space-y-10 pb-32">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-4">
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors group"
                        >
                            <ChevronLeft className="h-4 w-4 mr-1 transition-transform group-hover:-translate-x-1" />
                            To Dashboard
                        </Link>
                        <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F5F7]">
                            Strength <span className="text-primary">Session</span>
                        </h1>
                    </div>

                    <motion.div
                        className="p-5 rounded-[24px] bg-white/[0.03] border border-white/[0.06] backdrop-blur-xl relative overflow-hidden group min-w-[160px]"
                        animate={{
                            scale: totalVolume > 0 ? [1, 1.05, 1] : 1,
                            borderColor: totalVolume > 0 ? ["rgba(255,255,255,0.1)", "rgba(255,107,44,0.3)", "rgba(255,255,255,0.1)"] : "rgba(255,255,255,0.1)"
                        }}
                        transition={{ duration: 0.4 }}
                    >
                        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-125 transition-transform">
                            <TrendingUp className="h-10 w-10 text-primary" />
                        </div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Total Volume</p>
                        <div className="flex items-baseline gap-1.5 text-primary">
                            <span className="text-3xl font-black tabular-nums">{formatVolume(totalVolume)}</span>
                            <span className="text-xs font-bold uppercase tracking-widest">kg</span>
                        </div>
                    </motion.div>
                </div>

                {/* Quick Add Interface */}
                <div className="relative group p-1.5 rounded-[24px] bg-white/[0.02] border border-white/[0.06] focus-within:border-primary/50 transition-all">
                    <div className="flex gap-2">
                        <div className="flex-1 flex items-center pl-4 gap-3">
                            <Plus className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <input
                                placeholder="Initialize new exercise... (e.g. Bench Press)"
                                value={newExerciseName}
                                onChange={(e) => setNewExerciseName(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddExercise()}
                                className="w-full h-12 bg-transparent text-[#F5F5F7] placeholder:text-muted-foreground/50 border-0 focus:ring-0 text-lg font-medium outline-none"
                            />
                        </div>
                        <Button
                            onClick={handleAddExercise}
                            disabled={!newExerciseName.trim()}
                            className="rounded-[18px] px-8 h-12 text-sm font-bold uppercase tracking-widest shadow-xl shadow-primary/10"
                        >
                            Log Exercise
                        </Button>
                    </div>
                </div>

                {/* Activity Log - Exercise Cards */}
                <div className="space-y-6">
                    <AnimatePresence mode="popLayout">
                        {exercises.map((exercise, exIdx) => (
                            <motion.div
                                key={`${exercise.name}-${exIdx}`}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="group"
                            >
                                <Card className="p-0 overflow-hidden rounded-[32px] border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.03] transition-all hover:border-white/10 hover:shadow-2xl hover:shadow-black/20">
                                    <div className="p-6 lg:p-8 flex items-center justify-between border-b border-white/[0.04] bg-white/[0.01]">
                                        <div className="flex items-center gap-4">
                                            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 group-hover:scale-110 transition-transform">
                                                <Zap className="h-6 w-6 text-primary" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black text-[#F5F5F7] tracking-tight">{exercise.name}</h3>
                                                <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground mt-0.5">Strength Metrics / Active</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => removeExercise(exIdx)}
                                            className="h-10 w-10 flex items-center justify-center rounded-xl bg-red-500/5 text-red-500/80 hover:bg-red-500 hover:text-white transition-all scale-0 group-hover:scale-100 opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>

                                    <div className="p-6 lg:p-8 space-y-6">
                                        <div className="grid grid-cols-12 gap-4 px-2 mb-2">
                                            <div className="col-span-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Order</div>
                                            <div className="col-span-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Repetitions</div>
                                            <div className="col-span-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Load (KG)</div>
                                            <div className="col-span-2" />
                                        </div>

                                        <div className="space-y-4">
                                            {exercise.sets.map((set, setIdx) => (
                                                <motion.div
                                                    key={setIdx}
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    className="grid grid-cols-12 gap-4 items-center group/set"
                                                >
                                                    <div className="col-span-2">
                                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.06] text-sm font-black text-[#F5F5F7]">
                                                            {setIdx + 1}
                                                        </div>
                                                    </div>
                                                    <div className="col-span-4">
                                                        <input
                                                            type="number"
                                                            value={set.reps || ''}
                                                            onChange={(e) => updateSet(exIdx, setIdx, { ...set, reps: Number(e.target.value) || 0 })}
                                                            className="w-full h-12 rounded-2xl bg-white/[0.04] border-white/[0.08] focus:border-primary/50 focus:ring-0 text-[#F5F5F7] text-center font-black transition-all"
                                                            placeholder="0"
                                                        />
                                                    </div>
                                                    <div className="col-span-4">
                                                        <input
                                                            type="number"
                                                            step={0.5}
                                                            value={set.weight || ''}
                                                            onChange={(e) => updateSet(exIdx, setIdx, { ...set, weight: Number(e.target.value) || 0 })}
                                                            className="w-full h-12 rounded-2xl bg-white/[0.04] border-white/[0.08] focus:border-primary/50 focus:ring-0 text-[#F5F5F7] text-center font-black transition-all"
                                                            placeholder="0.0"
                                                        />
                                                    </div>
                                                    <div className="col-span-2 flex justify-end">
                                                        <button
                                                            onClick={() => removeSet(exIdx, setIdx)}
                                                            className="h-10 w-10 flex items-center justify-center rounded-xl text-muted-foreground/30 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>

                                        <button
                                            onClick={() => addSet(exIdx, { reps: 10, weight: 0 })}
                                            className="w-full h-14 rounded-2xl border-2 border-dashed border-white/[0.08] text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all flex items-center justify-center gap-2 group/add"
                                        >
                                            <Plus className="h-4 w-4 transition-transform group-hover/add:rotate-90" />
                                            Append Performance Set
                                        </button>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {/* Empty State Navigation */}
                    {exercises.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-32 text-center bg-white/[0.01] rounded-[48px] border-2 border-dashed border-white/[0.08]">
                            <div className="h-24 w-24 rounded-full bg-white/[0.04] flex items-center justify-center mb-8">
                                <Dumbbell className="h-12 w-12 text-muted-foreground/20" />
                            </div>
                            <h4 className="text-2xl font-black text-muted-foreground/60 tracking-tight">System Ready</h4>
                            <p className="text-sm text-muted-foreground/40 max-w-xs mt-3 font-medium">Add your first exercise to begin performance logging.</p>
                        </div>
                    )}
                </div>

                {/* Finalization Section */}
                {exercises.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6 pt-10 border-t border-white/[0.06]"
                    >
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground block px-2">Session Notes</label>
                            <input
                                placeholder="How did the system perform today? (optional)"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="w-full h-16 rounded-[24px] bg-white/[0.03] border-white/[0.06] focus:border-primary/50 text-[#F5F5F7] px-6 text-lg font-medium outline-none transition-all"
                            />
                        </div>

                        <Button
                            onClick={handleFinish}
                            disabled={createWorkout.isPending || exercises.every((e) => e.sets.length === 0)}
                            className="w-full h-24 rounded-[32px] text-2xl font-black shadow-2xl shadow-primary/30 group"
                        >
                            {createWorkout.isPending ? (
                                <span className="flex items-center gap-3">
                                    <div className="h-6 w-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                                    Synchronizing...
                                </span>
                            ) : (
                                <span className="flex items-center gap-3">
                                    <Save className="h-8 w-8 transition-transform group-hover:scale-110" />
                                    FINISH PERFORMANCE SESSION
                                </span>
                            )}
                        </Button>
                        <p className="text-center text-xs font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-30">
                            Total Load Verified: {formatVolume(totalVolume)} kg
                        </p>
                    </motion.div>
                )}
            </div>
        </DashboardLayout>
    );
}
