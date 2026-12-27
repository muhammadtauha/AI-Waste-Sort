// Demo mode mock implementations for FYP presentation
// Simulates all backend responses with local browser storage

const DEMO_USER = {
    _id: 'demo-user-123',
    name: 'Demo User',
    email: 'demo@ecosort.ai',
    role: 'user',
    phone: '+923001234567',
    __v: 0
};

const DEMO_DETECTIONS = [
    { label: 'plastic', confidence: 0.95, bbox: [10, 10, 100, 100], areaRatio: 0.35 },
    { label: 'paper', confidence: 0.88, bbox: [120, 20, 200, 110], areaRatio: 0.25 },
    { label: 'glass', confidence: 0.92, bbox: [30, 130, 120, 220], areaRatio: 0.30 },
    { label: 'metal', confidence: 0.85, bbox: [140, 140, 230, 230], areaRatio: 0.28 },
    { label: 'cardboard', confidence: 0.91, bbox: [50, 250, 150, 350], areaRatio: 0.40 }
];

const DEMO_CENTERS = [
    { _id: 'c1', name: 'Karachi Recycling Hub', address: 'Gulshan-e-Iqbal, Block 10', coords: { type: 'Point', coordinates: [67.0824, 24.9097] }, distance: 2.3 },
    { _id: 'c2', name: 'Green Earth Center', address: 'Clifton, Block 4', coords: { type: 'Point', coordinates: [67.0289, 24.7994] }, distance: 3.8 },
    { _id: 'c3', name: 'EcoWaste Solutions', address: 'Saddar, Near Empress Market', coords: { type: 'Point', coordinates: [67.0012, 24.8570] }, distance: 4.1 },
    { _id: 'c4', name: 'Clean Karachi Initiative', address: 'North Nazimabad, Block H', coords: { type: 'Point', coordinates: [67.0334, 24.9289] }, distance: 5.2 },
    { _id: 'c5', name: 'Waste Wise Pakistan', address: 'DHA Phase 5', coords: { type: 'Point', coordinates: [67.0896, 24.7952] }, distance: 6.7 }
];

const STORAGE_KEYS = {
    DEMO_POINTS: 'demo_points',
    DEMO_STREAK: 'demo_streak',
    DEMO_SCANS: 'demo_scans',
    DEMO_HISTORY: 'demo_history'
};

// Initialize demo storage
const initDemoStorage = () => {
    if (!localStorage.getItem(STORAGE_KEYS.DEMO_POINTS)) {
        localStorage.setItem(STORAGE_KEYS.DEMO_POINTS, '150');
        localStorage.setItem(STORAGE_KEYS.DEMO_STREAK, '3');
        localStorage.setItem(STORAGE_KEYS.DEMO_SCANS, '12');
        localStorage.setItem(STORAGE_KEYS.DEMO_HISTORY, JSON.stringify([
            { _id: 'h1', label: 'plastic', confidence: 0.95, timestamp: new Date(Date.now() - 86400000).toISOString() },
            { _id: 'h2', label: 'glass', confidence: 0.88, timestamp: new Date(Date.now() - 172800000).toISOString() },
            { _id: 'h3', label: 'paper', confidence: 0.92, timestamp: new Date(Date.now() - 259200000).toISOString() }
        ]));
    }
};

initDemoStorage();

export const demoAuthService = {
    async login(email: string, password: string) {
        // Accept any credentials in demo mode
        await new Promise(r => setTimeout(r, 500));
        return {
            success: true,
            data: {
                user: { ...DEMO_USER, email, name: email.split('@')[0] },
                accessToken: 'demo-access-token',
                refreshToken: 'demo-refresh-token'
            }
        };
    },

    async register(data: any) {
        await new Promise(r => setTimeout(r, 600));
        return {
            success: true,
            data: {
                user: { ...DEMO_USER, email: data.email, name: data.name, phone: data.phoneNumber },
                accessToken: 'demo-access-token',
                refreshToken: 'demo-refresh-token'
            }
        };
    }
};

export const demoAiService = {
    async scanImage(file: File) {
        await new Promise(r => setTimeout(r, 800));
        // Return random 2-3 detections
        const count = Math.floor(Math.random() * 2) + 2;
        const shuffled = [...DEMO_DETECTIONS].sort(() => Math.random() - 0.5);
        return {
            detections: shuffled.slice(0, count),
            count
        };
    }
};

export const demoClassificationService = {
    async saveClassification(data: any) {
        await new Promise(r => setTimeout(r, 400));
        const history = JSON.parse(localStorage.getItem(STORAGE_KEYS.DEMO_HISTORY) || '[]');
        history.unshift({
            _id: `h${Date.now()}`,
            label: data.detections[0]?.label || 'unknown',
            confidence: data.detections[0]?.confidence || 0.8,
            timestamp: new Date().toISOString()
        });
        localStorage.setItem(STORAGE_KEYS.DEMO_HISTORY, JSON.stringify(history.slice(0, 20)));
        return { success: true, data: { _id: `c${Date.now()}` } };
    },

    async getHistory(userId: string) {
        await new Promise(r => setTimeout(r, 300));
        return {
            success: true,
            data: JSON.parse(localStorage.getItem(STORAGE_KEYS.DEMO_HISTORY) || '[]')
        };
    }
};

export const demoGamificationService = {
    async getStats() {
        await new Promise(r => setTimeout(r, 200));
        return {
            success: true,
            data: {
                points: parseInt(localStorage.getItem(STORAGE_KEYS.DEMO_POINTS) || '0'),
                streak: parseInt(localStorage.getItem(STORAGE_KEYS.DEMO_STREAK) || '0'),
                totalScans: parseInt(localStorage.getItem(STORAGE_KEYS.DEMO_SCANS) || '0'),
                badges: ['First Scan', 'Streak Master', 'Eco Warrior']
            }
        };
    },

    async awardPoints(confidence: number) {
        await new Promise(r => setTimeout(r, 300));
        const points = parseInt(localStorage.getItem(STORAGE_KEYS.DEMO_POINTS) || '0');
        const scans = parseInt(localStorage.getItem(STORAGE_KEYS.DEMO_SCANS) || '0');
        const newPoints = points + (confidence > 0.9 ? 10 : 5);
        localStorage.setItem(STORAGE_KEYS.DEMO_POINTS, newPoints.toString());
        localStorage.setItem(STORAGE_KEYS.DEMO_SCANS, (scans + 1).toString());
        return { success: true, data: { pointsAwarded: confidence > 0.9 ? 10 : 5, totalPoints: newPoints } };
    },

    async getLeaderboard() {
        await new Promise(r => setTimeout(r, 300));
        return {
            success: true,
            data: [
                { userId: 'u1', name: 'Ayesha Khan', points: 450, scans: 32, streak: 7 },
                { userId: 'u2', name: 'Ahmed Ali', points: 380, scans: 28, streak: 5 },
                { userId: 'u3', name: 'Demo User', points: parseInt(localStorage.getItem(STORAGE_KEYS.DEMO_POINTS) || '150'), scans: parseInt(localStorage.getItem(STORAGE_KEYS.DEMO_SCANS) || '12'), streak: 3 },
                { userId: 'u4', name: 'Sara Ahmed', points: 290, scans: 22, streak: 4 },
                { userId: 'u5', name: 'Omar Farooq', points: 240, scans: 18, streak: 2 }
            ]
        };
    },

    async redeemPoints() {
        await new Promise(r => setTimeout(r, 400));
        const points = parseInt(localStorage.getItem(STORAGE_KEYS.DEMO_POINTS) || '0');
        if (points < 50) return { success: false, message: 'Not enough points' };
        localStorage.setItem(STORAGE_KEYS.DEMO_POINTS, (points - 50).toString());
        return { success: true, data: { newBalance: points - 50 } };
    }
};

export const demoLocationService = {
    async getCenters(lat?: number, lng?: number) {
        await new Promise(r => setTimeout(r, 300));
        return {
            success: true,
            data: DEMO_CENTERS
        };
    }
};

export const demoRewardsService = {
    async getStats() {
        return demoGamificationService.getStats();
    },

    async redeem(points: number) {
        return demoGamificationService.redeemPoints();
    }
};
