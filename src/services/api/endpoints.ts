import { apiRequest } from './client';
import type { HealthResponse } from './types';
export const getLiveHealth = () => apiRequest<HealthResponse>('/health/live');
