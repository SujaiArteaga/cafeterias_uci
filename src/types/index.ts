export type UserRole = 'user' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface Cafeteria {
  id: string;
  name: string;
  description: string;
  location: string;
  image_url: string;
  created_at: string;
}

export interface Product {
  id: string;
  cafeteria_id: string;
  name: string;
  description: string;
  price: number;
  available: boolean;
  image_url: string;
  created_at: string;
}

export interface ComplaintSuggestion {
  id: string;
  cafeteria_id: string;
  user_id: string;
  type: 'complaint' | 'suggestion';
  title: string;
  description: string;
  created_at: string;
}
