import { useState, useEffect, useCallback } from 'react';
import type { Booking, TeamMemberStats, DashboardStats } from '@/types';
import { bookingsApi } from '@/lib/supabase';

export function useBookings(monthYear?: string) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bookingsApi.getAll(monthYear);
      setBookings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  }, [monthYear]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const createBooking = async (booking: Omit<Booking, 'id' | 'created_at'>) => {
    try {
      const newBooking = await bookingsApi.create(booking);
      setBookings(prev => [newBooking, ...prev]);
      return newBooking;
    } catch (err) {
      throw err;
    }
  };

  const updateBooking = async (id: string, updates: Partial<Booking>) => {
    try {
      const updated = await bookingsApi.update(id, updates);
      setBookings(prev => prev.map(b => b.id === id ? updated : b));
      return updated;
    } catch (err) {
      throw err;
    }
  };

  const deleteBooking = async (id: string) => {
    try {
      await bookingsApi.delete(id);
      setBookings(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      throw err;
    }
  };

  const checkQueryCode = async (queryCode: string, excludeId?: string) => {
    return await bookingsApi.checkQueryCodeExists(queryCode, excludeId);
  };

  // Calculate dashboard stats
  const dashboardStats: DashboardStats = {
    totalGMV: bookings.reduce((sum, b) => sum + (b.sp_inr_converted || 0), 0),
    totalProfit: bookings.reduce((sum, b) => sum + (b.profit_inr_converted || 0), 0),
    totalBookings: bookings.length,
    avgProfitMargin: bookings.length > 0 
      ? bookings.reduce((sum, b) => sum + (b.profit_percentage || 0), 0) / bookings.length 
      : 0
  };

  // Calculate team member stats
  const teamMemberStats: TeamMemberStats[] = Object.values(
    bookings.reduce((acc, booking) => {
      const name = booking.team_member_name;
      if (!acc[name]) {
        acc[name] = {
          name,
          totalGMV: 0,
          totalProfit: 0,
          bookingCount: 0,
          avgProfitMargin: 0,
        };
      }
      acc[name].totalGMV += booking.sp_inr_converted || 0;
      acc[name].totalProfit += booking.profit_inr_converted || 0;
      acc[name].bookingCount += 1;
      acc[name].avgProfitMargin = 
        (acc[name].avgProfitMargin * (acc[name].bookingCount - 1) + (booking.profit_percentage || 0)) / 
        acc[name].bookingCount;
      return acc;
    }, {} as Record<string, TeamMemberStats>)
  );

  // Rankings
  const rankingsByGMV = [...teamMemberStats].sort((a, b) => b.totalGMV - a.totalGMV);
  const rankingsByCount = [...teamMemberStats].sort((a, b) => b.bookingCount - a.bookingCount);
  const rankingsByProfit = [...teamMemberStats].sort((a, b) => b.totalProfit - a.totalProfit);
  const rankingsByMargin = [...teamMemberStats].sort((a, b) => b.avgProfitMargin - a.avgProfitMargin);

  return {
    bookings,
    loading,
    error,
    refresh: fetchBookings,
    createBooking,
    updateBooking,
    deleteBooking,
    checkQueryCode,
    dashboardStats,
    teamMemberStats,
    rankingsByGMV,
    rankingsByCount,
    rankingsByProfit,
    rankingsByMargin,
  };
}
