import { createClient } from '@supabase/supabase-js';
import type { Booking } from '@/types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseKey);

// Bookings API
export const bookingsApi = {
  async getAll(monthYear?: string): Promise<Booking[]> {
    let query = supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (monthYear) {
      query = query.eq('month_year', monthYear);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error('Error fetching bookings:', error);
      throw error;
    }
    
    return data || [];
  },

  async getById(id: string): Promise<Booking | null> {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      console.error('Error fetching booking:', error);
      throw error;
    }
    
    return data;
  },

  async create(booking: Omit<Booking, 'id' | 'created_at'>): Promise<Booking> {
    const { data, error } = await supabase
      .from('bookings')
      .insert([booking])
      .select()
      .single();
    
    if (error) {
      console.error('Error creating booking:', error);
      throw error;
    }
    
    return data;
  },

  async update(id: string, booking: Partial<Booking>): Promise<Booking> {
    const { data, error } = await supabase
      .from('bookings')
      .update(booking)
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      console.error('Error updating booking:', error);
      throw error;
    }
    
    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('bookings')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Error deleting booking:', error);
      throw error;
    }
  },

  async checkQueryCodeExists(queryCode: string, excludeId?: string): Promise<boolean> {
    let query = supabase
      .from('bookings')
      .select('id')
      .eq('query_code', queryCode);
    
    if (excludeId) {
      query = query.neq('id', excludeId);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error('Error checking query code:', error);
      throw error;
    }
    
    return (data?.length || 0) > 0;
  }
};
