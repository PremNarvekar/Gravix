'use client';

import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { useGamificationStore } from '@/store/gamificationStore';

export default function StreakCounter() {
    const streak = useGamificationStore((s) => s.streak);

    return (
        <motion.div
            className="flex items-center gap-2"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
        >
            <motion.div
                animate={streak > 0 ? { scale: [1, 1.15, 1] } : {}}
                transition={{ duration: 0.6, repeat: 0 }}
            >
                <Flame className="h-6 w-6 text-orange-500" />
            </motion.div>
            <div>
                <p className="text-2xl font-bold tabular-nums">{streak}</p>
                <p className="text-xs text-muted-foreground">day streak</p>
            </div>
        </motion.div>
    );
}
