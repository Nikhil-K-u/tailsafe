import { API_V1 } from './config';

// Kept in sync with tailsafe/src/app/core/constants/api.endpoints.ts
export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: `${API_V1}/auth/register`,
    LOGIN: `${API_V1}/auth/login`,
    LOGOUT: `${API_V1}/auth/logout`,
    ME: `${API_V1}/auth/me`,
  },
  AI: {
    CHAT: `${API_V1}/ai/chat`,
    CHECK_ELIGIBILITY: `${API_V1}/ai/check-eligibility`,
  },
  CLAIMS: {
    BASE: `${API_V1}/claims`,
    byId: (id: number) => `${API_V1}/claims/${id}`,
  },
  PETS: {
    BASE: `${API_V1}/pets`,
    byId: (id: number) => `${API_V1}/pets/${id}`,
  },
  PLANS: {
    BASE: `${API_V1}/plans`,
    byId: (id: number) => `${API_V1}/plans/${id}`,
  },
  POLICIES: {
    BASE: `${API_V1}/policies`,
    cancel: (id: number) => `${API_V1}/policies/${id}/cancel`,
  },
  DASHBOARD: {
    STATS: `${API_V1}/dashboard/stats`,
  },
};
