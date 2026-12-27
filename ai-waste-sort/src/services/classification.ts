import { scanApi, classificationApi } from '../lib/api';

export interface DetectionResult {
    label: string;
    confidence: number;
    bbox: [number, number, number, number]; // [x1, y1, x2, y2]
    areaRatio?: number;
}

export interface ClassificationResult {
    detections: DetectionResult[];
    count: number;
}

export interface ClassificationRecord {
    _id: string;
    userId: string;
    imageUrl: string;
    label: string;
    confidence: number;
    createdAt: string;
    updatedAt: string;
}

// AI Classification (direct to Python model)
export const classifyImage = async (file: File | Blob, filename = 'capture.jpg'): Promise<ClassificationResult> => {
    return scanApi.scanImage(file instanceof File ? file : new File([file], filename));
};

// REST API Classification (with database storage)
export const classifyAndSaveImage = async (imageUrl: string, label: string, confidence: number): Promise<ClassificationRecord> => {
    const response = await classificationApi.saveClassification({ imageUrl, label, confidence });
    return response.data;
};

// Get user classification history
export const getUserClassifications = async (userId: string): Promise<ClassificationRecord[]> => {
    const response = await classificationApi.getHistory(userId);
    return response.data || [];
};

// Delete classification record
export const deleteClassification = async (id: string): Promise<void> => {
    // Demo mode doesn't support delete
    console.warn('Delete not supported in demo mode');
};
