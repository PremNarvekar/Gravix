import { LEVELS, XP_PER_WORKOUT, XP_PER_SET } from './constants';

// ─── XP Calculations ──────────────────────────────────────────────────────
export function getLevelFromXP(xp: number) {
    let current: typeof LEVELS[number] = LEVELS[0];
    for (const level of LEVELS) {
        if (xp >= level.xpRequired) current = level;
        else break;
    }
    const next = LEVELS.find((l) => l.level === current.level + 1);
    const xpInCurrentLevel = xp - current.xpRequired;
    const xpForNextLevel = next ? next.xpRequired - current.xpRequired : 0;
    const progress = next ? (xpInCurrentLevel / xpForNextLevel) * 100 : 100;

    return { ...current, xpInCurrentLevel, xpForNextLevel, progress: Math.min(progress, 100) };
}

export function calculateWorkoutXP(totalSets: number): number {
    return XP_PER_WORKOUT + totalSets * XP_PER_SET;
}

// ─── Formatting ────────────────────────────────────────────────────────────
export function formatVolume(volume: number): string {
    if (volume >= 1000) return `${(volume / 1000).toFixed(1)}k`;
    return volume.toLocaleString();
}

export function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

export function formatRelativeDate(dateStr: string): string {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return formatDate(dateStr);
}

export function formatDuration(seconds: number): string {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
        return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// ─── Validation ────────────────────────────────────────────────────────────
export function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
    return classes.filter(Boolean).join(' ');
}
