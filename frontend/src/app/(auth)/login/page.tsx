'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useLogin } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import GoogleAuthButton from '@/components/auth/GoogleAuthButton';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const login = useLogin();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) return;
        login.mutate({ email, password });
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center px-4 bg-[#0E0F12] overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 blur-[120px] rounded-full" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-[420px] relative z-10"
            >
                <div className="text-center mb-8">
                    <Link href="/" className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground text-2xl font-bold italic mb-6 shadow-xl shadow-primary/20">
                        G
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight">Performance Login</h1>
                    <p className="text-muted-foreground mt-2 font-medium">Continue your training journey</p>
                </div>

                <Card className="p-8 border-white/[0.06] bg-white/[0.02] backdrop-blur-3xl rounded-[32px] variant-major shadow-2xl">
                    <div className="space-y-6">
                        {/* Google Button */}
                        <GoogleAuthButton />

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-white/[0.08]" />
                            </div>
                            <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest">
                                <span className="bg-[#121318] px-3 text-muted-foreground rounded-full border border-white/[0.05]">or email</span>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider ml-1 opacity-70">Email Address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="athlete@gravix.ai"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    autoComplete="email"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password" aria-label="Password" className="text-xs font-bold uppercase tracking-wider ml-1 opacity-70">Security Key</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    autoComplete="current-password"
                                />
                            </div>
                            <Button type="submit" size="lg" className="w-full rounded-2xl h-12 text-md font-bold shadow-xl shadow-primary/20" disabled={login.isPending}>
                                {login.isPending ? 'Syncing...' : 'Enter System'}
                            </Button>
                        </form>
                    </div>
                </Card>

                <div className="mt-8 text-center space-y-4">
                    <p className="text-sm text-muted-foreground font-medium">
                        New Athlete?{' '}
                        <Link href="/register" className="text-primary hover:underline font-bold transition-all">
                            Initialize Account
                        </Link>
                    </p>
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-all"
                    >
                        <ArrowLeft className="h-3 w-3" />
                        Back to Terminal
                    </Link>
                </div>
            </motion.div>
        </div>
    );
}
