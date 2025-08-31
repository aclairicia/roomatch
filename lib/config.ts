// Supabase Configuration
// TODO: Replace these with your actual Supabase project values

export const SUPABASE_CONFIG = {
  // Get these from your Supabase project settings
  url: 'https://vmiciwemejdcyzlpxekf.supabase.co', // e.g., 'https://your-project.supabase.co'
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZtaWNpd2VtZWpkY3l6bHB4ZWtmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYyNjk5MTcsImV4cCI6MjA3MTg0NTkxN30.xCWw4zY5BHrnNtZLSQ7batiopEED828tTXIGbzEyap4', // Your public anon key
};

// For production, you should use environment variables:
// export const SUPABASE_CONFIG = {
//   url: process.env.EXPO_PUBLIC_SUPABASE_URL!,
//   anonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
// };
