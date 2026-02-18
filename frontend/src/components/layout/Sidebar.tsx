'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { LayoutDashboard, Activity, Zap, User } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useGamificationStore } from '@/store/gamificationStore';
import { getLevelFromXP } from '@/lib/helpers';
import { cn } from '@/lib/utils';

const navItems = [
    { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { href: '/activity', label: 'Activity', icon: Activity },
    { href: '/workout/start', label: 'Workout', icon: Zap },
    { href: '/profile', label: 'Profile', icon: User },
];

export default function Sidebar() {
    const pathname = usePathname();
    const user = useAuthStore((s) => s.user);
    const xp = useGamificationStore((s) => s.xp);
    const level = useMemo(() => getLevelFromXP(xp), [xp]);

    return (
        <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 border-r border-border bg-[#0E0F12]">
            {/* Logo */}
            <div className="flex h-20 items-center px-8">
                <Link href="/dashboard" className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground text-xl font-bold italic">
                        G
                    </div>
                    <span className="text-xl font-bold tracking-tight">GRAVIX</span>
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 mt-4 space-y-2">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "group relative flex items-center gap-4 rounded-xl px-4 py-3.5 text-[15px] font-medium transition-all duration-200",
                                isActive
                                    ? "bg-primary/10 text-primary"
                                    : "text-muted-foreground hover:text-foreground hover:bg-white/[0.03]"
                            )}
                        >
                            <Icon className={cn(
                                "h-5 w-5 transition-transform duration-200 group-hover:scale-110",
                                isActive ? "text-primary" : "text-muted-foreground"
                            )} />
                            <span>{item.label}</span>

                            {isActive && (
                                <motion.div
                                    layoutId="sidebar-active-indicator"
                                    className="absolute left-0 w-1 h-6 bg-primary rounded-r-full"
                                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                                />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Performance Footer */}
            <div className="mt-auto border-t border-border p-6 space-y-6">
                <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        <span>Lvl {level.level} · {level.name}</span>
                        <span className="text-primary">{xp} XP</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted/30 overflow-hidden">
                        <motion.div
                            className="h-full rounded-full bg-primary neon-glow"
                            initial={{ width: 0 }}
                            animate={{ width: `${level.progress}%` }}
                            transition={{ duration: 1, ease: 'circOut' }}
                        />
                    </div>
                </div>

                <Link href="/profile" className="flex items-center gap-4 group">
                    <div className="relative">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted border border-border group-hover:border-primary/50 transition-colors">
                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-green-500 border-2 border-[#0E0F12]" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[15px] font-semibold truncate">{user?.name || 'Athlete'}</p>
                        <p className="text-xs text-muted-foreground truncate opacity-70">Premium Plan</p>
                    </div>
                </Link>
            </div>
        </aside>
    );
}
