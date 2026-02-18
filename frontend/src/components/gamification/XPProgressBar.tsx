'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useGamificationStore } from '@/store/gamificationStore';
import { getLevelFromXP } from '@/lib/helpers';

export default function XPProgressBar({ compact = false }: { compact?: boolean }) {
    const xp = useGamificationStore((s) => s.xp);
    const animatingXP = useGamificationStore((s) => s.animatingXP);
    const level = useMemo(() => getLevelFromXP(xp), [xp]);

    return (
        <div className={compact ? 'space-y-1' : 'space-y-2'}>
            <div className="flex items-center justify-between">
                <span className={`font-medium ${compact ? 'text-xs' : 'text-sm'}`}>
                    Level {level.level} · {level.name}
                </span>
                <div className="flex items-center gap-2">
                    {animatingXP > 0 && (
                        <motion.span
                            initial={{ opacity: 1, y: 0 }}
                            animate={{ opacity: 0, y: -20 }}
                            transition={{ duration: 1.5 }}
                            className="text-xs font-semibold text-green-500"
                        >
                            +{animatingXP} XP
                        </motion.span>
                    )}
                    <span className={`text-muted-foreground ${compact ? 'text-[10px]' : 'text-xs'}`}>
                        {xp} / {level.xpForNextLevel > 0 ? level.xpInCurrentLevel + level.xpForNextLevel : '∞'} XP
                    </span>
                </div>
            </div>
            <div className={`rounded-full bg-muted overflow-hidden ${compact ? 'h-1' : 'h-2'}`}>
                <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-primary/80"
                    initial={{ width: 0 }}
                    animate={{ width: `${level.progress}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                />
            </div>
        </div>
    );
}
