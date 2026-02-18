'use client';

import { AlertTriangle, RefreshCcw, LayoutDashboard, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-6 bg-[#0E0F12] text-[#F5F5F7]">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] bg-red-600/10 blur-[120px] rounded-full" />
            </div>

            <div className="mx-auto max-w-lg text-center space-y-10 relative z-10">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="mx-auto flex h-24 w-24 items-center justify-center rounded-[32px] bg-red-600/10 border border-red-600/20 shadow-2xl shadow-black/40"
                >
                    <AlertTriangle className="h-10 w-10 text-red-500" />
                </motion.div>

                <div className="space-y-4">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <h1 className="text-4xl lg:text-5xl font-black tracking-tight uppercase">System <span className="text-red-500">Overload</span></h1>
                        <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-red-500/60 mt-4">
                            Severe neural link instability detected.
                        </p>
                    </motion.div>

                    <motion.p
                        className="text-muted-foreground/80 font-medium max-w-xs mx-auto text-sm leading-relaxed"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                    >
                        The core processing unit encountered a critical deviation. Attempting to re-synchronize the node might restore stability.
                    </motion.p>
                </div>

                <motion.div
                    className="flex flex-col sm:flex-row items-center justify-center gap-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                >
                    <Button
                        onClick={reset}
                        className="h-16 rounded-2xl px-10 text-sm font-bold uppercase tracking-widest bg-white/[0.05] border border-white/10 text-white hover:bg-white/10 transition-all"
                    >
                        <RefreshCcw className="h-5 w-5 mr-3" />
                        Re-Synchronize
                    </Button>

                    <Button asChild className="h-16 rounded-2xl px-10 text-sm font-bold uppercase tracking-widest shadow-2xl shadow-primary/20">
                        <Link href="/dashboard">
                            <LayoutDashboard className="h-5 w-5 mr-3" />
                            Return Home
                        </Link>
                    </Button>
                </motion.div>

                <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-20 tracking-[0.5em] pt-10">
                    Secure Protocol Active · System v8.4
                </p>
            </div>
        </div>
    );
}
