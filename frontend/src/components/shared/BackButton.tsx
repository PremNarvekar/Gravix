'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

interface BackButtonProps {
    href?: string;
    label?: string;
}

export default function BackButton({ href, label = 'Back' }: BackButtonProps) {
    const router = useRouter();

    const handleClick = () => {
        if (href) return;
        router.back();
    };

    if (href) {
        return (
            <Link
                href={href}
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                <span>{label}</span>
            </Link>
        );
    }

    return (
        <button
            onClick={handleClick}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
            <ArrowLeft className="h-4 w-4" />
            <span>{label}</span>
        </button>
    );
}
