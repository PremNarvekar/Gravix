'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, Zap, User, LayoutDashboard } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
    { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { href: '/activity', label: 'Activity', icon: Activity },
    { href: '/workout/start', label: 'Workout', icon: Zap },
    { href: '/profile', label: 'Profile', icon: User },
];

export default function MobileNav() {
    const pathname = usePathname();

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-[#0E0F12]/80 backdrop-blur-xl lg:hidden">
            <div className="flex items-center justify-between px-6 py-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex flex-col items-center gap-1.5 transition-all active:scale-90",
                                isActive ? "text-primary" : "text-muted-foreground"
                            )}
                        >
                            <div className={cn(
                                "relative flex items-center justify-center w-10 h-10 rounded-xl transition-colors",
                                isActive && "bg-primary/10"
                            )}>
                                <Icon className="h-5 w-5" />
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-widest">
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
