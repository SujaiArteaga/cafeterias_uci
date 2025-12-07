/*
  # Create UCI Cafeterias Application Schema

  1. New Tables
    - `cafeterias`
      - `id` (uuid, primary key)
      - `name` (text, cafeteria name)
      - `description` (text, cafeteria description)
      - `location` (text, location in UCI)
      - `image_url` (text, optional image)
      - `created_at` (timestamp)
    
    - `products`
      - `id` (uuid, primary key)
      - `cafeteria_id` (uuid, foreign key to cafeterias)
      - `name` (text, product name)
      - `description` (text, product description)
      - `price` (decimal, product price)
      - `available` (boolean, product availability)
      - `image_url` (text, optional image)
      - `created_at` (timestamp)
    
    - `complaints_suggestions`
      - `id` (uuid, primary key)
      - `cafeteria_id` (uuid, foreign key to cafeterias)
      - `user_id` (uuid, foreign key to auth.users)
      - `type` (text, 'complaint' or 'suggestion')
      - `title` (text, complaint/suggestion title)
      - `description` (text, detailed description)
      - `created_at` (timestamp)
    
    - `user_profiles`
      - `id` (uuid, primary key, foreign key to auth.users)
      - `email` (text, user email)
      - `role` (text, 'user' or 'admin')
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Cafeterias: All authenticated users can read
    - Products: All authenticated users can read, only admins can modify
    - Complaints/Suggestions: Users can create and read their own, admins can read all
    - User Profiles: Users can read their own profile, system can create
*/

-- Create cafeterias table
CREATE TABLE IF NOT EXISTS cafeterias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  location text DEFAULT '',
  image_url text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cafeteria_id uuid REFERENCES cafeterias(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text DEFAULT '',
  price decimal(10,2) NOT NULL DEFAULT 0,
  available boolean DEFAULT true,
  image_url text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create complaints_suggestions table
CREATE TABLE IF NOT EXISTS complaints_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cafeteria_id uuid REFERENCES cafeterias(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type text NOT NULL CHECK (type IN ('complaint', 'suggestion')),
  title text NOT NULL,
  description text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE cafeterias ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Cafeterias policies: All authenticated users can read
CREATE POLICY "Authenticated users can view cafeterias"
  ON cafeterias FOR SELECT
  TO authenticated
  USING (true);

-- Products policies: All authenticated users can read
CREATE POLICY "Authenticated users can view products"
  ON products FOR SELECT
  TO authenticated
  USING (true);

-- Products policies: Only admins can insert
CREATE POLICY "Admins can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Products policies: Only admins can update
CREATE POLICY "Admins can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Products policies: Only admins can delete
CREATE POLICY "Admins can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Complaints/Suggestions policies: Authenticated users can insert
CREATE POLICY "Authenticated users can create complaints and suggestions"
  ON complaints_suggestions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Complaints/Suggestions policies: Users can view their own
CREATE POLICY "Users can view their own complaints and suggestions"
  ON complaints_suggestions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Complaints/Suggestions policies: Admins can view all
CREATE POLICY "Admins can view all complaints and suggestions"
  ON complaints_suggestions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- User profiles policies: Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- User profiles policies: Users can insert their own profile
CREATE POLICY "Users can create own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_products_cafeteria_id ON products(cafeteria_id);
CREATE INDEX IF NOT EXISTS idx_complaints_cafeteria_id ON complaints_suggestions(cafeteria_id);
CREATE INDEX IF NOT EXISTS idx_complaints_user_id ON complaints_suggestions(user_id);

-- Insert sample cafeterias
INSERT INTO cafeterias (name, description, location, image_url) VALUES
  ('Cafetería Central', 'La cafetería principal de la UCI con amplia variedad de productos', 'Edificio Principal', 'https://images.pexels.com/photos/1307698/pexels-photo-1307698.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ('Cafetería de Residencias', 'Cafetería ubicada cerca de las residencias estudiantiles', 'Área de Residencias', 'https://images.pexels.com/photos/2788792/pexels-photo-2788792.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ('Cafetería de Postgrado', 'Cafetería del área de postgrado con ambiente tranquilo', 'Edificio de Postgrado', 'https://images.pexels.com/photos/1833769/pexels-photo-1833769.jpeg?auto=compress&cs=tinysrgb&w=800')
ON CONFLICT DO NOTHING;