'use client';

import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import ErrorBoundary from '@/components/shared/ErrorBoundary';
import { useProfile } from '@/hooks/useAuth';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    // Fetch profile on mount (populates auth store)
    useProfile();

    return (
        <ErrorBoundary>
            <div className="min-h-screen bg-background selection:bg-primary/30 selection:text-primary">
                <Sidebar />
                <main className="lg:pl-72">
                    <div className="mx-auto max-w-[1400px] px-6 py-8 pb-32 lg:px-12 lg:py-10 lg:pb-12 page-transition">
                        {children}
                    </div>
                </main>
                <MobileNav />
            </div>
        </ErrorBoundary>
    );
}
