import { supabase } from './supabase';

export interface Listing {
  id: string;
  user_id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  room_type: string;
  rent_type: string;
  move_in_date: string;
  move_out_date?: string;
  utilities_cost: number;
  amenities: string[];
  images: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Join fields from profiles
  user_first_name?: string;
  user_last_name?: string;
  user_avatar?: string;
}

export interface CreateListingData {
  title: string;
  description: string;
  price: number;
  location: string;
  room_type: string;
  rent_type: string;
  move_in_date: string;
  move_out_date?: string;
  utilities_cost: number;
  amenities: string[];
  images: string[];
}

export interface UpdateListingData extends Partial<CreateListingData> {
  is_active?: boolean;
}

// Get all active listings (ordered by most recent first)
export async function getAllListings(): Promise<{ success: boolean; data?: Listing[]; error?: string }> {
  try {
    console.log('Fetching all listings...');
    
    const { data, error } = await supabase
      .from('listings')
      .select(`
        *,
        profiles:user_id (
          first_name,
          last_name,
          avatar_url
        )
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching listings:', error);
      return { success: false, error: error.message };
    }

    // Transform the data to flatten profile information
    const transformedData = data?.map(listing => ({
      ...listing,
      user_first_name: listing.profiles?.first_name,
      user_last_name: listing.profiles?.last_name,
      user_avatar: listing.profiles?.avatar_url,
      profiles: undefined, // Remove the nested object
    })) as Listing[];

    console.log(`Fetched ${transformedData?.length || 0} listings`);
    return { success: true, data: transformedData || [] };
  } catch (error) {
    console.error('Error in getAllListings:', error);
    return { success: false, error: 'Failed to fetch listings' };
  }
}

// Get user's own listings
export async function getUserListings(userId?: string): Promise<{ success: boolean; data?: Listing[]; error?: string }> {
  try {
    // If no userId provided, get current user
    if (!userId) {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        return { success: false, error: 'User not authenticated' };
      }
      userId = user.id;
    }

    console.log('Fetching user listings for:', userId);
    
    const { data, error } = await supabase
      .from('listings')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching user listings:', error);
      return { success: false, error: error.message };
    }

    console.log(`Fetched ${data?.length || 0} user listings`);
    return { success: true, data: data as Listing[] || [] };
  } catch (error) {
    console.error('Error in getUserListings:', error);
    return { success: false, error: 'Failed to fetch user listings' };
  }
}

// Create a new listing
export async function createListing(listingData: CreateListingData): Promise<{ success: boolean; data?: Listing; error?: string }> {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: 'User not authenticated' };
    }

    console.log('Creating listing:', listingData);

    const { data, error } = await supabase
      .from('listings')
      .insert({
        ...listingData,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating listing:', error);
      return { success: false, error: error.message };
    }

    console.log('Created listing:', data);
    return { success: true, data: data as Listing };
  } catch (error) {
    console.error('Error in createListing:', error);
    return { success: false, error: 'Failed to create listing' };
  }
}

// Update a listing
export async function updateListing(listingId: string, updates: UpdateListingData): Promise<{ success: boolean; data?: Listing; error?: string }> {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: 'User not authenticated' };
    }

    console.log('Updating listing:', listingId, updates);

    const { data, error } = await supabase
      .from('listings')
      .update(updates)
      .eq('id', listingId)
      .eq('user_id', user.id) // Ensure user owns the listing
      .select()
      .single();

    if (error) {
      console.error('Error updating listing:', error);
      return { success: false, error: error.message };
    }

    console.log('Updated listing:', data);
    return { success: true, data: data as Listing };
  } catch (error) {
    console.error('Error in updateListing:', error);
    return { success: false, error: 'Failed to update listing' };
  }
}

// Delete a listing (soft delete by setting is_active to false)
export async function deleteListing(listingId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: 'User not authenticated' };
    }

    console.log('Deleting listing:', listingId);

    const { error } = await supabase
      .from('listings')
      .update({ is_active: false })
      .eq('id', listingId)
      .eq('user_id', user.id); // Ensure user owns the listing

    if (error) {
      console.error('Error deleting listing:', error);
      return { success: false, error: error.message };
    }

    console.log('Deleted listing:', listingId);
    return { success: true };
  } catch (error) {
    console.error('Error in deleteListing:', error);
    return { success: false, error: 'Failed to delete listing' };
  }
}

// Get active listings count for a user
export async function getUserActiveListingsCount(userId?: string): Promise<{ success: boolean; count?: number; error?: string }> {
  try {
    // If no userId provided, get current user
    if (!userId) {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        return { success: false, error: 'User not authenticated' };
      }
      userId = user.id;
    }

    const { count, error } = await supabase
      .from('listings')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_active', true);

    if (error) {
      console.error('Error counting user listings:', error);
      return { success: false, error: error.message };
    }

    return { success: true, count: count || 0 };
  } catch (error) {
    console.error('Error in getUserActiveListingsCount:', error);
    return { success: false, error: 'Failed to count user listings' };
  }
}
