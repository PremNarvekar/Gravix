'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { useGamificationStore } from '@/store/gamificationStore';
import { getLevelFromXP } from '@/lib/helpers';

export default function LevelBadge() {
    const xp = useGamificationStore((s) => s.xp);
    const level = useMemo(() => getLevelFromXP(xp), [xp]);

    return (
        <motion.div
            className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1"
            whileHover={{ scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 300 }}
        >
            <Trophy className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-semibold text-primary">
                Lvl {level.level} · {level.name}
            </span>
        </motion.div>
    );
}
