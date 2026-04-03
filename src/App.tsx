import { useState, useEffect, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toaster, toast } from 'sonner';
import { LayoutDashboard, PlusCircle, List, BarChart3 } from 'lucide-react';

import { Header } from '@/components/Header';
import { MonthSelector } from '@/components/MonthSelector';
import { DashboardStats } from '@/components/DashboardStats';
import { Leaderboards } from '@/components/Leaderboards';
import { BookingForm } from '@/components/BookingForm';
import { BookingsTable } from '@/components/BookingsTable';

import { useBookings } from '@/hooks/useBookings';
import { useROE } from '@/hooks/useROE';
import type { Booking } from '@/types';

function App() {
  // Get current month in YYYY-MM format
  const getCurrentMonth = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  };

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const currentMonth = useMemo(() => getCurrentMonth(), []);
  const isReadOnly = selectedMonth !== currentMonth;

  const { roe, loading: roeLoading, refreshROE } = useROE();
  const {
    bookings,
    loading: bookingsLoading,
    error,
    createBooking,
    updateBooking,
    deleteBooking,
    checkQueryCode,
    dashboardStats,
    rankingsByGMV,
    rankingsByCount,
    rankingsByProfit,
    rankingsByMargin,
  } = useBookings(selectedMonth);

  // Handle errors
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleCreateBooking = async (booking: Omit<Booking, 'id' | 'created_at'>) => {
    try {
      await createBooking(booking);
      toast.success('Booking created successfully!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create booking');
      throw err;
    }
  };

  const handleUpdateBooking = async (id: string, updates: Partial<Booking>) => {
    try {
      await updateBooking(id, updates);
      toast.success('Booking updated successfully!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update booking');
      throw err;
    }
  };

  const handleDeleteBooking = async (id: string) => {
    try {
      await deleteBooking(id);
      toast.success('Booking deleted successfully!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete booking');
      throw err;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" richColors />
      
      <Header
        currentMonth={currentMonth}
        roe={roe}
        roeLoading={roeLoading}
        onRefreshROE={refreshROE}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Month Selector */}
        <div className="mb-8">
          <MonthSelector
            currentMonth={currentMonth}
            selectedMonth={selectedMonth}
            onMonthChange={setSelectedMonth}
          />
        </div>

        {/* Read-only Warning */}
        {isReadOnly && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-amber-800 text-sm">
              <strong>Read-only Mode:</strong> You are viewing data from {selectedMonth}. 
              Past months are locked and cannot be edited. Switch to the current month to add or edit bookings.
            </p>
          </div>
        )}

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid grid-cols-4 w-full max-w-2xl">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="add-booking" className="flex items-center gap-2" disabled={isReadOnly}>
              <PlusCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Add Booking</span>
            </TabsTrigger>
            <TabsTrigger value="bookings" className="flex items-center gap-2">
              <List className="h-4 w-4" />
              <span className="hidden sm:inline">Bookings</span>
            </TabsTrigger>
            <TabsTrigger value="leaderboards" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Leaderboards</span>
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            {bookingsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-500">Loading dashboard...</p>
              </div>
            ) : (
              <>
                <DashboardStats stats={dashboardStats} />
                <Leaderboards
                  rankingsByGMV={rankingsByGMV}
                  rankingsByCount={rankingsByCount}
                  rankingsByProfit={rankingsByProfit}
                  rankingsByMargin={rankingsByMargin}
                />
              </>
            )}
          </TabsContent>

          {/* Add Booking Tab */}
          <TabsContent value="add-booking">
            <div className="max-w-2xl mx-auto">
              <BookingForm
                onSubmit={handleCreateBooking}
                checkQueryCode={checkQueryCode}
                currentROE={roe}
                monthYear={selectedMonth}
              />
            </div>
          </TabsContent>

          {/* Bookings Tab */}
          <TabsContent value="bookings">
            {bookingsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-500">Loading bookings...</p>
              </div>
            ) : (
              <BookingsTable
                bookings={bookings}
                isReadOnly={isReadOnly}
                onUpdate={handleUpdateBooking}
                onDelete={handleDeleteBooking}
                checkQueryCode={checkQueryCode}
                currentROE={roe}
                monthYear={selectedMonth}
              />
            )}
          </TabsContent>

          {/* Leaderboards Tab */}
          <TabsContent value="leaderboards">
            {bookingsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-500">Loading leaderboards...</p>
              </div>
            ) : (
              <Leaderboards
                rankingsByGMV={rankingsByGMV}
                rankingsByCount={rankingsByCount}
                rankingsByProfit={rankingsByProfit}
                rankingsByMargin={rankingsByMargin}
              />
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} TravClan. All rights reserved.
            </p>
            {roe && (
              <div className="text-xs text-gray-400">
                ROE Rates: SGD {roe.SGD.toFixed(2)} | THB {roe.THB.toFixed(2)} | USD {roe.USD.toFixed(2)} | INR {roe.INR.toFixed(2)}
              </div>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
