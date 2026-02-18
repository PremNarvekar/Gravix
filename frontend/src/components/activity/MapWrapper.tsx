'use client';

import dynamic from 'next/dynamic';

const LiveMap = dynamic(() => import('./LiveMap'), {
    ssr: false,
    loading: () => (
        <div className="flex h-full w-full items-center justify-center bg-muted/20 text-muted-foreground">
            <p>Loading Map...</p>
        </div>
    ),
});

export default LiveMap;
