export default function LoadingSkeleton({ className = '' }: { className?: string }) {
    return (
        <div className={`animate-pulse rounded-lg bg-muted ${className}`} />
    );
}

export function CardSkeleton() {
    return (
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <LoadingSkeleton className="h-4 w-1/3" />
            <LoadingSkeleton className="h-8 w-2/3" />
            <LoadingSkeleton className="h-3 w-full" />
        </div>
    );
}

export function DashboardSkeleton() {
    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
                <CardSkeleton key={i} />
            ))}
        </div>
    );
}
