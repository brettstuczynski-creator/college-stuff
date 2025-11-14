/*
  # Book Haven Book Store Database Schema

  1. New Tables
    - `books`
      - `id` (uuid, primary key) - Unique identifier for each book
      - `title` (text) - Book title
      - `author` (text) - Book author
      - `price` (numeric) - Book price
      - `description` (text) - Book description
      - `image_url` (text) - URL to book cover image
      - `category` (text) - Book category/genre
      - `is_featured` (boolean) - Whether book appears on home page
      - `is_special` (boolean) - Whether book appears on specials page
      - `created_at` (timestamptz) - Record creation timestamp
    
    - `newsletter_subscribers`
      - `id` (uuid, primary key) - Unique identifier
      - `email` (text, unique) - Subscriber email address
      - `subscribed_at` (timestamptz) - Subscription timestamp

  2. Security
    - Enable RLS on both tables
    - Add policies for public read access to books
    - Add policy for public insert to newsletter subscriptions
*/

CREATE TABLE IF NOT EXISTS books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text NOT NULL,
  price numeric(10, 2) NOT NULL,
  description text DEFAULT '',
  image_url text NOT NULL,
  category text DEFAULT 'General',
  is_featured boolean DEFAULT false,
  is_special boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  subscribed_at timestamptz DEFAULT now()
);

ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view books"
  ON books
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can subscribe to newsletter"
  ON newsletter_subscribers
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can view their subscription"
  ON newsletter_subscribers
  FOR SELECT
  TO anon, authenticated
  USING (true);