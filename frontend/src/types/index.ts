export type Role = 'user' | 'admin';
export type AuctionStatus = 'active' | 'ended';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: number;
}

export interface AuctionListItem {
  id: string;
  title: string;
  description: string;
  startingPrice: number;
  currentPrice: number;
  sellerId: string;
  sellerName: string;
  status: AuctionStatus;
  mode: string;
  endsAt: number;
  winnerId: string | null;
  createdAt: number;
  image: string | null;
  bidCount: number;
}

export interface BidHistoryItem {
  id: string;
  amount: number;
  bidderName: string;
  createdAt: number;
}

export interface AuctionDetail {
  id: string;
  title: string;
  description: string;
  condition: string | null;
  startingPrice: number;
  currentPrice: number;
  sellerId: string;
  sellerName: string;
  status: AuctionStatus;
  mode: string;
  endsAt: number;
  winnerId: string | null;
  createdAt: number;
  images: string[];
  bidCount: number;
  bids: BidHistoryItem[];
}

// Admin views
export interface AdminAuction {
  id: string;
  title: string;
  status: AuctionStatus;
  startingPrice: number;
  currentPrice: number;
  endsAt: number;
  createdAt: number;
  winnerId: string | null;
  sellerName: string;
}

export interface AdminBid {
  id: string;
  amount: number;
  createdAt: number;
  auctionId: string;
  auctionTitle: string;
  bidderName: string;
}
