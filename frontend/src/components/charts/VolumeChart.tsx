'use client';

import { motion } from 'framer-motion';

interface VolumeChartProps {
    data: { label: string; value: number }[];
}

export default function VolumeChart({ data }: VolumeChartProps) {
    const max = Math.max(...data.map((d) => d.value), 1);

    return (
        <div className="space-y-3">
            <div className="flex items-end gap-1.5 h-32">
                {data.map((d, i) => (
                    <div key={d.label} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                        <span className="text-[10px] text-muted-foreground tabular-nums">
                            {d.value > 0 ? (d.value / 1000).toFixed(1) + 'k' : '0'}
                        </span>
                        <motion.div
                            className="w-full rounded-t-md bg-primary/80"
                            initial={{ height: 0 }}
                            animate={{ height: `${(d.value / max) * 100}%` }}
                            transition={{ duration: 0.6, delay: i * 0.08, ease: 'easeOut' }}
                            style={{ minHeight: d.value > 0 ? 4 : 0 }}
                        />
                    </div>
                ))}
            </div>
            <div className="flex gap-1.5">
                {data.map((d) => (
                    <span key={d.label} className="flex-1 text-center text-[10px] text-muted-foreground">
                        {d.label}
                    </span>
                ))}
            </div>
        </div>
    );
}
