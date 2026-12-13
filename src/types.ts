export type EnglishLevel =
  | 'Beginner'
  | 'Intermediate'
  | 'Upper-Intermediate'
  | 'Advanced';

export interface RegistrationRecord {
  id: string;
  code: string;
  fullName: string;
  email: string;
  phone: string;
  englishLevel: EnglishLevel;
  courseDate: string;
  createdAt: string;
}

export interface CampaignStatus {
  totalInvitations: number;
  remainingInvitations: number;
  courseDate: string;
}

export interface RegisterResponse {
  registration: RegistrationRecord;
  totalInvitations: number;
  remainingInvitations: number;
  courseDate: string;
}
