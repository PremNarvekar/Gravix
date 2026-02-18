'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useRegister } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';

export default function RegisterPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const register = useRegister();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !email || !password) return;
        register.mutate({ name, email, password });
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center px-4 bg-[#0E0F12] overflow-hidden">
            {/* Background Glow */}
            <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-primary/5 blur-[150px] rounded-full" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-[440px] relative z-10"
            >
                <div className="text-center mb-8">
                    <Link href="/" className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground text-2xl font-bold italic mb-6 shadow-xl shadow-primary/20">
                        G
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight">Create Athlete ID</h1>
                    <p className="text-muted-foreground mt-2 font-medium">Initialize your performance tracking profile</p>
                </div>

                <Card className="p-8 border-white/[0.06] bg-white/[0.02] backdrop-blur-3xl rounded-[32px] variant-major shadow-2xl">
                    <div className="space-y-6">
                        {/* Google Button */}
                        <button
                            type="button"
                            className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/[0.1] bg-white/[0.05] py-3 text-sm font-semibold transition-all hover:bg-white/[0.1] active:scale-[0.98]"
                        >
                            <svg className="h-5 w-5" viewBox="0 0 24 24">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#F5F5F7" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#F5F5F7" opacity="0.8" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#F5F5F7" opacity="0.6" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#F5F5F7" opacity="0.7" />
                            </svg>
                            Continue with Google
                        </button>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-white/[0.08]" />
                            </div>
                            <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest">
                                <span className="bg-[#121318] px-3 text-muted-foreground rounded-full border border-white/[0.05]">registration details</span>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider ml-1 opacity-70">Athlete Alias</Label>
                                <Input
                                    id="name"
                                    type="text"
                                    placeholder="John Doe"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    autoComplete="name"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider ml-1 opacity-70">Communication Port</Label>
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
                                    placeholder="Min. 6 characters"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={6}
                                    autoComplete="new-password"
                                />
                            </div>
                            <Button type="submit" size="lg" className="w-full rounded-2xl h-12 text-md font-bold shadow-xl shadow-primary/20" disabled={register.isPending}>
                                {register.isPending ? 'Initializing...' : 'Initialize Profile'}
                            </Button>
                        </form>
                    </div>
                </Card>

                <div className="mt-8 text-center space-y-4">
                    <p className="text-sm text-muted-foreground font-medium">
                        Existing Athlete?{' '}
                        <Link href="/login" className="text-primary hover:underline font-bold transition-all">
                            Performance Login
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
