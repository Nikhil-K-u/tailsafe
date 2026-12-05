import { appendFile, request, setToken, type UploadFile } from './client';
import { API_ENDPOINTS as E } from './endpoints';
import type {
  Claim,
  DashboardStats,
  EligibilityResult,
  InsurancePlan,
  Pet,
  Policy,
  User,
} from '../types/models';

type AuthResponse = User & { token?: string; accessToken?: string };

async function storeTokenFrom(res: AuthResponse): Promise<User> {
  const token = res.token ?? res.accessToken;
  if (token) await setToken(token);
  return res;
}

export const authApi = {
  login: async (email: string, password: string) =>
    storeTokenFrom(await request<AuthResponse>(E.AUTH.LOGIN, { method: 'POST', body: { email, password } })),
  register: async (data: { fullName: string; email: string; phone: string; password: string }) =>
    storeTokenFrom(await request<AuthResponse>(E.AUTH.REGISTER, { method: 'POST', body: data })),
  me: () => request<User>(E.AUTH.ME),
  logout: async () => {
    try {
      await request(E.AUTH.LOGOUT, { method: 'POST', body: {} });
    } finally {
      await setToken(null);
    }
  },
};

export const dashboardApi = {
  stats: () => request<DashboardStats>(E.DASHBOARD.STATS),
};

export const petApi = {
  list: () => request<Pet[]>(E.PETS.BASE),
  get: (id: number) => request<Pet>(E.PETS.byId(id)),
  create: (pet: Partial<Pet>) => request<Pet>(E.PETS.BASE, { method: 'POST', body: pet }),
  update: (id: number, pet: Partial<Pet>) => request<Pet>(E.PETS.byId(id), { method: 'PUT', body: pet }),
  remove: (id: number) => request<void>(E.PETS.byId(id), { method: 'DELETE' }),
};

export const planApi = {
  list: () => request<InsurancePlan[]>(E.PLANS.BASE),
  get: (id: number) => request<InsurancePlan>(E.PLANS.byId(id)),
};

export const policyApi = {
  list: () => request<Policy[]>(E.POLICIES.BASE),
  subscribe: (petId: number, planId: number) =>
    request<Policy>(E.POLICIES.BASE, { method: 'POST', body: { petId, planId } }),
  cancel: (id: number) => request<void>(E.POLICIES.cancel(id), { method: 'PUT', body: {} }),
};

export type NewClaim = {
  policyId: number;
  treatmentDate: string; // YYYY-MM-DD
  vetClinicName: string;
  diagnosis: string;
  treatmentType: string;
  medications?: string;
  claimAmount: number;
  receipt: UploadFile;
};

export const claimApi = {
  list: () => request<Claim[]>(E.CLAIMS.BASE),
  get: (id: number) => request<Claim>(E.CLAIMS.byId(id)),
  submit: (c: NewClaim) => {
    // Same multipart fields as the web submit-claim component.
    const form = new FormData();
    form.append('policyId', String(c.policyId));
    form.append('treatmentDate', c.treatmentDate);
    form.append('vetClinicName', c.vetClinicName);
    form.append('diagnosis', c.diagnosis);
    form.append('treatmentType', c.treatmentType);
    form.append('medications', c.medications ?? '');
    form.append('claimAmount', String(c.claimAmount));
    appendFile(form, 'receipt', c.receipt);
    return request<Claim>(E.CLAIMS.BASE, { method: 'POST', body: form });
  },
};

export const aiApi = {
  chat: (message: string, petId?: number) =>
    request<{ response: string }>(E.AI.CHAT, {
      method: 'POST',
      body: petId != null ? { message, petId } : { message },
    }),
  checkEligibility: (file: UploadFile) => {
    const form = new FormData();
    appendFile(form, 'file', file);
    return request<EligibilityResult>(E.AI.CHECK_ELIGIBILITY, { method: 'POST', body: form });
  },
};
