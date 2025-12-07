export type Database = {
  public: {
    Tables: {
      cafeterias: {
        Row: {
          id: string;
          name: string;
          description: string;
          location: string;
          image_url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string;
          location?: string;
          image_url?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string;
          location?: string;
          image_url?: string;
          created_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          cafeteria_id: string;
          name: string;
          description: string;
          price: number;
          available: boolean;
          image_url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          cafeteria_id: string;
          name: string;
          description?: string;
          price: number;
          available?: boolean;
          image_url?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          cafeteria_id?: string;
          name?: string;
          description?: string;
          price?: number;
          available?: boolean;
          image_url?: string;
          created_at?: string;
        };
      };
      complaints_suggestions: {
        Row: {
          id: string;
          cafeteria_id: string;
          user_id: string;
          type: 'complaint' | 'suggestion';
          title: string;
          description: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          cafeteria_id: string;
          user_id: string;
          type: 'complaint' | 'suggestion';
          title: string;
          description: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          cafeteria_id?: string;
          user_id?: string;
          type?: 'complaint' | 'suggestion';
          title?: string;
          description?: string;
          created_at?: string;
        };
      };
      user_profiles: {
        Row: {
          id: string;
          email: string;
          role: 'user' | 'admin';
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          role?: 'user' | 'admin';
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          role?: 'user' | 'admin';
          created_at?: string;
        };
      };
    };
  };
};
