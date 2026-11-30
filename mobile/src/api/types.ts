// Mirrors the DTOs in backend/src/main/java/kz/roomfit.

export type Gender = 'FEMALE' | 'MALE';
export type RoommateGender = 'SAME' | 'ANY';
export type District =
  | 'ALATAU' | 'ALMALY' | 'AUEZOV' | 'BOSTANDYK' | 'ZHETYSU' | 'MEDEU' | 'NAURYZBAY' | 'TURKSIB';
export type SleepSchedule = 'EARLY' | 'MIDDLE' | 'LATE';
export type Guests = 'RARELY' | 'SOMETIMES' | 'OFTEN';
export type Cleanliness = 'RELAXED' | 'AVERAGE' | 'VERY_TIDY';
export type Smoking = 'NON_SMOKER' | 'OUTSIDE_ONLY' | 'SMOKER';
export type Noise = 'QUIET' | 'MODERATE' | 'LIVELY';
export type Pets = 'HAS_PET' | 'OK_WITH_PETS' | 'NO_PETS';
export type ListingType = 'ROOM' | 'APARTMENT';
export type ReportReason = 'FAKE_PROFILE' | 'FAKE_LISTING' | 'HARASSMENT' | 'SCAM' | 'UNSAFE' | 'OTHER';

export const DISTRICTS: District[] = [
  'ALMALY', 'BOSTANDYK', 'AUEZOV', 'MEDEU', 'ZHETYSU', 'ALATAU', 'NAURYZBAY', 'TURKSIB',
];

export interface Lifestyle {
  budgetMin: number;
  budgetMax: number;
  districts: District[];
  sleep: SleepSchedule;
  guests: Guests;
  cleanliness: Cleanliness;
  smoking: Smoking;
  noise: Noise;
  pets: Pets;
}

export interface Me {
  id: number;
  email: string;
  university: string;
  verified: boolean;
  admin: boolean;
  name: string | null;
  age: number | null;
  gender: Gender | null;
  roommateGender: RoommateGender;
  bio: string | null;
  photoUrl: string | null;
  lifestyle: Lifestyle | null;
  profileComplete: boolean;
}

export interface PublicUser {
  id: number;
  name: string;
  age: number | null;
  university: string;
  verified: boolean;
  bio: string | null;
  photoUrl: string | null;
}

export type MatchField =
  | 'budget' | 'district' | 'sleep' | 'guests' | 'cleanliness' | 'noise' | 'smoking' | 'pets' | 'university';

export interface MatchPoint {
  field: MatchField;
  code: string;
  mine: string;
  theirs: string;
  severity: 'LOW' | 'HIGH' | null;
}

export type MatchStatus = 'NEW' | 'THEY_WANT_INTRO' | 'INTRO_SENT' | 'CONNECTED';

export interface MatchCard {
  user: PublicUser;
  reasons: MatchPoint[];
  conflicts: MatchPoint[];
  status: MatchStatus;
  conversationId: number | null;
  myRating: number | null;
}

export interface Listing {
  id: number;
  title: string;
  description: string | null;
  type: ListingType;
  district: District;
  address: string | null;
  nearUniversity: string | null;
  price: number;
  rooms: number;
  availableFrom: string | null;
  photoUrls: string[];
  verified: boolean;
  active: boolean;
  createdAt: string;
  owner: PublicUser;
  mine: boolean;
}

export interface ListingForm {
  title: string;
  description?: string;
  type: ListingType;
  district: District;
  address?: string;
  nearUniversity?: string;
  price: number;
  rooms: number;
  availableFrom?: string | null;
  photoUrls: string[];
}

export interface ListingRef {
  id: number;
  title: string;
  price: number;
}

export interface ConversationSummary {
  id: number;
  other: PublicUser;
  lastMessage: string | null;
  lastMessageAt: string;
  lastFromMe: boolean;
  listing: ListingRef | null;
}

export interface ConversationDetail {
  id: number;
  origin: 'MATCH' | 'LISTING';
  other: PublicUser;
  listing: ListingRef | null;
  conflicts: MatchPoint[];
}

export interface ChatMessage {
  id: number;
  senderId: number;
  mine: boolean;
  text: string;
  createdAt: string;
}
