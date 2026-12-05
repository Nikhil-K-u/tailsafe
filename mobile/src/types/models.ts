// Mirrors tailsafe/src/app/core/models/*.ts (Angular web app). Dates arrive as ISO strings over JSON.

export type Role = 'USER' | 'ADMIN';

export interface UserPolicy {
  id: number;
  planName: string;
  status: string;
  startDate: string;
  endDate: string;
}

export interface UserPet {
  id: number;
  name: string;
  species: string;
  breed: string;
  eligibilityStatus?: string;
  policies?: UserPolicy[];
}

export interface User {
  id: number;
  email: string;
  fullName: string;
  phone: string;
  role: Role;
  createdAt: string;
  pets?: UserPet[];
}

export type EligibilityStatus = 'ELIGIBLE' | 'NOT_ELIGIBLE' | 'PENDING';

export interface Pet {
  id: number;
  userId: number;
  name: string;
  species: string;
  breed: string;
  age: number;
  gender: string;
  medicalSummary?: string;
  preExistingConditions?: string[];
  eligibilityStatus: EligibilityStatus;
  eligibilityReason?: string;
  eligibilityCheckedAt?: string;
  createdAt: string;
}

export interface InsurancePlan {
  id: number;
  name: string;
  description: string;
  monthlyPremium: number;
  coverageLimit: number;
  deductible: number;
  isPopular: boolean;
  coverageDetails: unknown;
  isActive: boolean;
  createdAt: string;
}

export interface Policy {
  id: number;
  petId: number;
  planId: number;
  planName: string;
  petName: string;
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  startDate: string;
  endDate: string;
  createdAt: string;
  pet?: Pet;
  plan?: InsurancePlan;
}

export type ClaimStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'PROCESSING';

export interface Claim {
  id: number;
  policyId: number;
  petName: string;
  treatmentDate: string;
  vetClinicName: string;
  diagnosis: string;
  treatmentType: string;
  medications?: string;
  claimAmount: number;
  approvedAmount?: number;
  deductibleApplied?: number;
  status: ClaimStatus;
  decisionReason?: string;
  reviewedBy?: number;
  reviewedAt?: string;
  createdAt: string;
  policy?: Policy;
  userName?: string;
  userEmail?: string;
}

/** Response of POST /api/v1/ai/check-eligibility (fields used by the web add-pet flow). */
export interface EligibilityResult {
  name?: string;
  species?: string;
  breed?: string;
  age?: number;
  gender?: string;
  medicalSummary?: string;
  preExistingConditions?: string[] | string;
  eligibilityStatus?: EligibilityStatus;
  eligibilityReason?: string;
}

export interface DashboardStats {
  totalPets?: number;
  activePolicies?: number;
  totalClaims?: number;
  approvalRate?: number;
  recentActivity?: { icon: string; title: string; description: string; timestamp: string }[];
}
