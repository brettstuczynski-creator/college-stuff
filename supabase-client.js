import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabaseUrl = 'https://yjscnxugniroqyaanokj.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlqc2NueHVnbmlyb3F5YWFub2tqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxOTc0NTQsImV4cCI6MjA3Nzc3MzQ1NH0.Pkh_ITiQEzOXmlrqKlDq6y-uQ8WyI4qkiK__f1E7_fU';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
