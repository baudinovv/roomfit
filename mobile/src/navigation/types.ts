import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  // Signed out
  Welcome: undefined;
  Email: { consent: boolean };
  Code: { email: string; consent: boolean; devCode?: string | null };
  // Onboarding and editing
  Basics: { mode: 'onboarding' | 'edit' };
  Lifestyle: { mode: 'onboarding' | 'edit' };
  // Main
  Tabs: undefined;
  Chat: { conversationId: number; title?: string };
  ListingDetail: { id: number };
  ListingForm: { id?: number };
  MyListings: undefined;
  Blocked: undefined;
  Report: { userId?: number; listingId?: number; name?: string };
};

export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;
