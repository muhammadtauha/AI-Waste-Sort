import { locationApi } from '../lib/api';

export interface RecyclingCenter {
    id: string;
    name: string;
    address: string;
    distance: string;
    types: string[];
    hours: string;
    phone: string;
    isOpen: boolean;
    location: {
        lat: number;
        lng: number;
    };
    rating?: number;
}

export interface WasteType {
    type: string;
    color: string;
}

export interface LocationResponse {
    success: boolean;
    data: {
        centers: RecyclingCenter[];
        wasteTypes: WasteType[];
    };
}

export interface NearestCentersRequest {
    latitude: number;
    longitude: number;
    radius?: number;
}

export interface NearestCentersResponse {
    success: boolean;
    data: RecyclingCenter[];
}

// Get all recycling centers
export const getRecyclingCenters = async (): Promise<LocationResponse> => {
    const response = await locationApi.getCenters();
    const centers = response.data || response.data?.data || response; // Handle both demo and real API
    const centersArray = Array.isArray(centers) ? centers : [];
    return {
        success: true,
        data: {
            centers: centersArray.map((c: any) => ({
                id: c._id || c.id,
                name: c.name,
                address: c.address,
                distance: typeof c.distance === 'number' ? `${c.distance} km` : c.distance,
                types: ['plastic', 'paper', 'glass', 'metal'],
                hours: '9AM - 6PM',
                phone: '+92-21-1234567',
                isOpen: true,
                location: c.coords ? { lat: c.coords.coordinates[1], lng: c.coords.coordinates[0] } : c.location
            })),
            wasteTypes: [
                { type: 'plastic', color: '#00bcd4' },
                { type: 'paper', color: '#4caf50' },
                { type: 'glass', color: '#9c27b0' },
                { type: 'metal', color: '#ff9800' },
                { type: 'cardboard', color: '#795548' }
            ]
        }
    };
};

// Get nearest recycling centers based on user location
export const getNearestRecyclingCenters = async (params: NearestCentersRequest): Promise<NearestCentersResponse> => {
    const response = await locationApi.getCenters(params.latitude, params.longitude);
    return {
        success: true,
        data: response.data.map((c: any) => ({
            id: c._id,
            name: c.name,
            address: c.address,
            distance: `${c.distance} km`,
            types: ['plastic', 'paper', 'glass', 'metal'],
            hours: '9AM - 6PM',
            phone: '+92-21-1234567',
            isOpen: true,
            location: { lat: c.coords.coordinates[1], lng: c.coords.coordinates[0] }
        }))
    };
};

// Get waste types
export const getWasteTypes = async (): Promise<{ success: boolean; data: WasteType[] }> => {
    return {
        success: true,
        data: [
            { type: 'plastic', color: '#00bcd4' },
            { type: 'paper', color: '#4caf50' },
            { type: 'glass', color: '#9c27b0' },
            { type: 'metal', color: '#ff9800' },
            { type: 'cardboard', color: '#795548' }
        ]
    };
};