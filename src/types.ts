export type NFT = {
  id: string;
  name: string;
  creator: string;
  price: string;
  change: number;
  likes: number;
  category: string;
  image: string;
  edition: number;
  available: number;
  description: string;
  version: number;
};

export type User = {
  id: string;
  name: string;
  email: string;
  avatar: string;
};

export type CartItem = {
  nft: NFT;
  quantity: number;
};

export type Wallet = {
  id: string;
  name: string;
  address: string;
  network: string;
  primary: boolean;
};

export type Order = {
  id: string;
  status: 'pending' | 'confirmed' | 'rejected';
  items: CartItem[];
  total: string;
  tx: string;
  createdAt: string;
};