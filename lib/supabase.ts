import { createClient } from '@supabase/supabase-js';
import { SUPABASE_CONFIG } from './config';

const supabaseUrl = SUPABASE_CONFIG.url;
const supabaseAnonKey = SUPABASE_CONFIG.anonKey;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Enable email verification
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Email verification functions
export const sendVerificationEmail = async (email: string) => {
  try {
    console.log('Sending OTP to email:', email);
    
    // Clear any existing session first
    await supabase.auth.signOut();
    
    // Send OTP directly - this should send a 6-digit code, not a magic link
    const { data, error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        shouldCreateUser: true,
        emailRedirectTo: undefined, // Explicitly disable redirects
        data: {
          // Add any additional metadata if needed
          signup_type: 'student_verification'
        }
      },
    });

    if (error) {
      console.error('Supabase OTP error:', error.message, error);
      return { success: false, error: error.message };
    }

    console.log('OTP sent successfully:', data);
    return { success: true, data };
  } catch (error: any) {
    console.error('Error sending verification email:', error);
    return { success: false, error: error.message || 'Failed to send verification email' };
  }
};

export const verifyEmailCode = async (email: string, token: string) => {
  try {
    console.log('Supabase verifyOtp called with:', { email, token, type: 'email' });
    
    const { data, error } = await supabase.auth.verifyOtp({
      email: email,
      token: token,
      type: 'email',
    });

    console.log('Supabase verifyOtp response:', { data, error });

    if (error) {
      console.error('Supabase verifyOtp error:', error);
      throw error;
    }

    console.log('Verification successful:', data);
    return { success: true, data };
  } catch (error: any) {
    console.error('Error verifying email code:', error);
    return { success: false, error: error.message };
  }
};

// User profile functions
export const createUserProfile = async (userId: string, profileData: {
  firstName: string;
  lastName: string;
  schoolYear: string;
  studentType: string;
  email: string;
}) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .insert([
        {
          id: userId,
          first_name: profileData.firstName,
          last_name: profileData.lastName,
          school_year: profileData.schoolYear,
          student_type: profileData.studentType,
          email: profileData.email,
          created_at: new Date().toISOString(),
        },
      ]);

    if (error) {
      throw error;
    }

    return { success: true, data };
  } catch (error: any) {
    console.error('Error creating user profile:', error);
    return { success: false, error: error.message };
  }
};

export const getUserProfile = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      throw error;
    }

    return { success: true, data };
  } catch (error: any) {
    console.error('Error getting user profile:', error);
    return { success: false, error: error.message };
  }
};
