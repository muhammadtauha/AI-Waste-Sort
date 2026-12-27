import { restApi } from '../lib/api';

export interface GameUser {
    _id: string;
    name: string;
    email: string;
    userId?: string;
    points: number;
    badges: string[];
    dailyStreak: number;
    scans?: number;
}

export interface LeaderboardEntry {
    rank: number;
    name: string;
    initials: string;
    points: number;
    scans: number;
    badges: string[];
    dailyStreak: number;
    userId?: string;
    isCurrentUser?: boolean;
}

export interface ClassificationResult {
    success: boolean;
    pointsAwarded: number;
    streak: number;
    badgesUnlocked: string[];
}

const getInitials = (name: string): string =>
    name
        .split(' ')
        .map((part) => part[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase() || '?';

// Record a scan result — awards points, updates streak, unlocks badges
export const recordClassification = async (
    label: string,
    confidence: number
): Promise<ClassificationResult> => {
    const response = await restApi.post('/game/classify', { label, confidence });
    return response.data;
};

export interface MyStats {
    points: number;
    badges: string[];
    dailyStreak: number;
    scans: number;
    lastActive: string | null;
}

export interface RedeemResult {
    success: boolean;
    message: string;
    data: { points: number };
}

// Get current user's gamification stats
export const getMyStats = async (): Promise<MyStats> => {
    const response = await restApi.get('/game/me');
    return response.data.data;
};

// Redeem points for a reward
export const redeemReward = async (pointsCost: number, label: string): Promise<RedeemResult> => {
    const response = await restApi.post('/game/redeem', { pointsCost, label });
    return response.data;
};

// Get global leaderboard (top 10 by points)
export const getLeaderboard = async (currentUserId?: string): Promise<LeaderboardEntry[]> => {
    const response = await restApi.get('/game/leaderboard');
    const users: GameUser[] = response.data.data || [];

    return users.map((user, index) => ({
        rank: index + 1,
        name: user.name,
        initials: getInitials(user.name),
        points: user.points,
        scans: user.scans ?? 0,
        badges: user.badges,
        dailyStreak: user.dailyStreak,
        userId: user.userId,
        isCurrentUser: !!currentUserId && user.userId === currentUserId,
    }));
};
