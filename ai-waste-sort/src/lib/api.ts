import axios from 'axios';
import {
    demoAuthService,
    demoAiService,
    demoClassificationService,
    demoGamificationService,
    demoLocationService,
    demoRewardsService
} from './demo-mode';

// Demo mode toggle - set VITE_DEMO_MODE=true in .env for FYP demo
const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

// When the app is opened from another device on the LAN (e.g. phone via
// http://192.168.x.x:5173), "localhost" would point at that device itself.
// Rewrite localhost URLs to this machine's hostname so API calls still work.
const resolveHost = (url: string): string => {
    try {
        const { hostname } = window.location;
        if (hostname === 'localhost' || hostname === '127.0.0.1') return url;
        const parsed = new URL(url);
        if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
            parsed.hostname = hostname;
            return parsed.toString().replace(/\/$/, '');
        }
        return url;
    } catch {
        return url;
    }
};

// Get API URLs from environment variables (with fallbacks for development)
const AI_API_URL = resolveHost(import.meta.env.VITE_AI_API_URL || 'http://localhost:8000');
const REST_API_URL = resolveHost(import.meta.env.VITE_REST_API_URL || 'http://localhost:3000/v1');

// Create separate instances for different services
export const aiApi = axios.create({
    baseURL: AI_API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const restApi = axios.create({
    baseURL: REST_API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

// Add auth token interceptor for REST API
restApi.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Add response interceptor to handle token refresh
restApi.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                // Try to refresh the token
                const refreshResponse = await restApi.post('/refresh', {
                    refreshToken: localStorage.getItem('refreshToken')
                });
                
                if (refreshResponse.data.success) {
                    const { accessToken, refreshToken } = refreshResponse.data.data;
                    
                    // Update stored tokens
                    localStorage.setItem('accessToken', accessToken);
                    localStorage.setItem('refreshToken', refreshToken);
                    
                    // Retry the original request with new token
                    originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                    return restApi(originalRequest);
                }
            } catch (refreshError) {
                // If refresh fails, redirect to login
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('user');
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

// Demo mode exports - override axios calls when VITE_DEMO_MODE=true
export const authApi = IS_DEMO_MODE ? demoAuthService : {
    async login(email: string, password: string) {
        return restApi.post('/authentication/login', { email, password });
    },
    async register(data: any) {
        return restApi.post('/authentication/register', data);
    }
};

export const scanApi = IS_DEMO_MODE ? demoAiService : {
    async scanImage(file: File) {
        const formData = new FormData();
        formData.append('image', file);
        return aiApi.post('/scan', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    }
};

export const classificationApi = IS_DEMO_MODE ? demoClassificationService : {
    async saveClassification(data: any) {
        return restApi.post('/classification/classify', data);
    },
    async getHistory(userId: string) {
        return restApi.get(`/classification/history/${userId}`);
    }
};

export const gamificationApi = IS_DEMO_MODE ? demoGamificationService : {
    async getStats() {
        return restApi.get('/game/me');
    },
    async awardPoints(data: any) {
        return restApi.post('/game/classify', data);
    },
    async getLeaderboard() {
        return restApi.get('/game/leaderboard');
    },
    async redeemPoints() {
        return restApi.post('/game/redeem');
    }
};

export const locationApi = IS_DEMO_MODE ? demoLocationService : {
    async getCenters(lat?: number, lng?: number) {
        const params = lat && lng ? `?lat=${lat}&lng=${lng}` : '';
        return restApi.get(`/location/centers${params}`);
    }
};

export const rewardsApi = IS_DEMO_MODE ? demoRewardsService : {
    async getStats() {
        return restApi.get('/game/me');
    },
    async redeem(points: number) {
        return restApi.post('/game/redeem');
    }
};

// Default export for backward compatibility
export default restApi;
