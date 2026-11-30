import { API_URL } from '../config';
import type {
  ChatMessage, ConversationDetail, ConversationSummary, District, Lifestyle, Listing, ListingForm,
  ListingType, MatchCard, MatchStatus, Me, PublicUser, ReportReason, Gender, RoommateGender,
} from './types';

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

/** Called when the server rejects the token (expired or account deleted). */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  let payload: FormData | string | undefined;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError(0, 'NETWORK', `Cannot reach the server at ${API_URL}`);
  }

  if (res.status === 401 && authToken) onUnauthorized?.();
  if (res.status === 204) return undefined as T;

  const text = await res.text();
  const data = text ? JSON.parse(text) : undefined;
  if (!res.ok) {
    throw new ApiError(res.status, data?.error ?? 'UNKNOWN', data?.message ?? `HTTP ${res.status}`);
  }
  return data as T;
}

const get = <T>(p: string) => request<T>('GET', p);
const post = <T>(p: string, b?: unknown) => request<T>('POST', p, b);
const put = <T>(p: string, b?: unknown) => request<T>('PUT', p, b);
const patch = <T>(p: string, b?: unknown) => request<T>('PATCH', p, b);
const del = <T>(p: string) => request<T>('DELETE', p);

export interface BasicsForm {
  name: string;
  age: number;
  gender: Gender;
  roommateGender: RoommateGender;
  bio?: string | null;
  photoUrl?: string | null;
}

export interface ListingFilters {
  maxPrice?: number;
  district?: District;
  type?: ListingType;
  verifiedOnly?: boolean;
}

export const api = {
  requestCode: (email: string) =>
    post<{ sent: boolean; devCode: string | null }>('/api/auth/request-code', { email }),
  verify: (email: string, code: string, consent: boolean) =>
    post<{ token: string; user: Me; isNew: boolean }>('/api/auth/verify', { email, code, consent }),

  me: () => get<Me>('/api/me'),
  updateBasics: (form: BasicsForm) => put<Me>('/api/me', form),
  updateLifestyle: (form: Lifestyle) => put<Me>('/api/me/lifestyle', form),
  deleteAccount: () => del<void>('/api/me'),

  matches: () => get<MatchCard[]>('/api/matches'),
  intro: (userId: number) =>
    post<{ status: MatchStatus; conversationId: number | null }>(`/api/matches/${userId}/intro`),
  skip: (userId: number) => post<void>(`/api/matches/${userId}/skip`),
  rate: (userId: number, rating: number) => post<void>(`/api/matches/${userId}/rating`, { rating }),

  listings: (f: ListingFilters) => {
    const q = new URLSearchParams();
    if (f.maxPrice) q.set('maxPrice', String(f.maxPrice));
    if (f.district) q.set('district', f.district);
    if (f.type) q.set('type', f.type);
    if (f.verifiedOnly) q.set('verifiedOnly', 'true');
    const qs = q.toString();
    return get<Listing[]>(`/api/listings${qs ? `?${qs}` : ''}`);
  },
  myListings: () => get<Listing[]>('/api/listings/mine'),
  listing: (id: number) => get<Listing>(`/api/listings/${id}`),
  createListing: (form: ListingForm) => post<Listing>('/api/listings', form),
  updateListing: (id: number, form: ListingForm) => put<Listing>(`/api/listings/${id}`, form),
  setListingActive: (id: number, active: boolean) => patch<void>(`/api/listings/${id}/active`, { active }),
  deleteListing: (id: number) => del<void>(`/api/listings/${id}`),
  contactOwner: (id: number) => post<{ conversationId: number }>(`/api/listings/${id}/contact`),

  conversations: () => get<ConversationSummary[]>('/api/conversations'),
  conversation: (id: number) => get<ConversationDetail>(`/api/conversations/${id}`),
  messages: (id: number, afterId = 0) =>
    get<ChatMessage[]>(`/api/conversations/${id}/messages?afterId=${afterId}`),
  send: (id: number, text: string) => post<ChatMessage>(`/api/conversations/${id}/messages`, { text }),

  report: (r: { userId?: number; listingId?: number; reason: ReportReason; comment?: string }) =>
    post<void>('/api/reports', r),
  blocked: () => get<PublicUser[]>('/api/blocks'),
  block: (userId: number) => post<void>(`/api/blocks/${userId}`),
  unblock: (userId: number) => del<void>(`/api/blocks/${userId}`),

  uploadImage: async (uri: string, mimeType?: string | null) => {
    const name = uri.split('/').pop() ?? 'photo.jpg';
    const type = mimeType ?? (name.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg');
    const form = new FormData();
    // React Native's FormData accepts { uri, name, type } for files.
    form.append('file', { uri, name, type } as unknown as Blob);
    return post<{ url: string }>('/api/files', form);
  },
};
