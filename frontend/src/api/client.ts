import axios, { AxiosError } from 'axios';
import type {
  AuctionDetail,
  AuctionListItem,
  AdminAuction,
  AdminBid,
  User,
} from '../types';
import { mockAuthApi, mockAuctionApi, mockBidApi, mockAdminApi } from './mock';

const TOKEN_KEY = 'hammer.token';

/**
 * Mock mode: when VITE_USE_MOCK==='true' (set for the static/GitHub Pages build),
 * all API calls are served by the in-memory mock in api/mock.ts — no backend.
 * Local `npm run dev` leaves this off, so the real backend is used unchanged.
 */
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// Relative base — Vite proxies /api to the backend in development.
export const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((cfg) => {
  const token = tokenStore.get();
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

/** Extracts a human-readable message from an API (or mock) error. */
export function apiError(err: unknown): string {
  if (err instanceof AxiosError) {
    return err.response?.data?.error ?? err.message ?? 'Something went wrong';
  }
  if (err instanceof Error && err.message) return err.message;
  return 'Something went wrong';
}

interface AuthResponse {
  token: string;
  user: User;
}

const realAuthApi = {
  register: (body: { name: string; email: string; password: string }) =>
    api.post<AuthResponse>('/auth/register', body).then((r) => r.data),
  login: (body: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', body).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get<{ user: User }>('/auth/me').then((r) => r.data.user),
};

const realAuctionApi = {
  listActive: () =>
    api.get<{ auctions: AuctionListItem[] }>('/auctions').then((r) => r.data.auctions),
  detail: (id: string) =>
    api.get<{ auction: AuctionDetail }>(`/auctions/${id}`).then((r) => r.data.auction),
  create: (form: FormData) =>
    api.post<{ auction: AuctionDetail }>('/auctions', form).then((r) => r.data.auction),
  myCreated: () =>
    api.get<{ auctions: AuctionListItem[] }>('/users/me/auctions').then((r) => r.data.auctions),
  myBids: () =>
    api.get<{ auctions: AuctionListItem[] }>('/users/me/bids').then((r) => r.data.auctions),
};

const realBidApi = {
  place: (auctionId: string, amount: number) =>
    api.post<{ auction: AuctionDetail }>('/bids', { auctionId, amount }).then((r) => r.data.auction),
};

const realAdminApi = {
  users: () => api.get<{ users: User[] }>('/admin/users').then((r) => r.data.users),
  auctions: () =>
    api.get<{ auctions: AdminAuction[] }>('/admin/auctions').then((r) => r.data.auctions),
  bids: () => api.get<{ bids: AdminBid[] }>('/admin/bids').then((r) => r.data.bids),
};

// Page code imports these names unchanged — only the implementation swaps.
export const authApi = USE_MOCK ? mockAuthApi : realAuthApi;
export const auctionApi = USE_MOCK ? mockAuctionApi : realAuctionApi;
export const bidApi = USE_MOCK ? mockBidApi : realBidApi;
export const adminApi = USE_MOCK ? mockAdminApi : realAdminApi;
