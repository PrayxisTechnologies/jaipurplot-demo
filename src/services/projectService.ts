import axios from 'axios';
import { DEMO_MODE } from '@/config/demoMode';
import { DEMO_PROJECTS } from '@/data/demoProjects';
import { apiClient } from '@/services/apiClient';
import type { ApiResponse } from '@/types/common';
import type { PlottingProject } from '@/types/project';

export function getProjects(): PlottingProject[] {
  if (DEMO_MODE) {
    return [...DEMO_PROJECTS];
  }
  return [];
}

export async function getProjectBySlug(
  slug: string,
  signal?: AbortSignal,
): Promise<{ item: PlottingProject | null; apiMode: 'demo' | 'live' | 'placeholder' }> {
  if (DEMO_MODE) {
    const project = DEMO_PROJECTS.find((p) => p.slug === slug || p.id === slug) ?? null;
    return { item: project, apiMode: 'demo' };
  }

  try {
    const response = await apiClient.get<ApiResponse<{ project: PlottingProject | null }>>(
      `/projects/${slug}`,
      { signal },
    );
    return {
      item: response.data.data?.project ?? null,
      apiMode: 'live',
    };
  } catch (error) {
    if (axios.isCancel(error)) {
      throw error;
    }

    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return { item: null, apiMode: 'placeholder' };
    }

    throw error;
  }
}

export const fetchProjectBySlug = getProjectBySlug;
