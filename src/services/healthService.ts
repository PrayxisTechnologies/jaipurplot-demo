import { apiClient } from '@/services/apiClient';
import type { ApiResponse, DatabaseHealthData } from '@/types/common';
import { env } from '@/utils/env';

export async function fetchApiHealth(): Promise<ApiResponse> {
  const response = await apiClient.get<ApiResponse>('/api/health', {
    baseURL: env.apiOrigin,
  });
  return response.data;
}

export async function fetchDbHealth(): Promise<ApiResponse<DatabaseHealthData>> {
  const response = await apiClient.get<ApiResponse<DatabaseHealthData>>('/api/health/db', {
    baseURL: env.apiOrigin,
  });
  return response.data;
}
