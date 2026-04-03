import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Edit2, Trash2, Search, AlertTriangle } from 'lucide-react';
import type { Booking } from '@/types';
import { BookingForm } from './BookingForm';

interface BookingsTableProps {
  bookings: Booking[];
  isReadOnly: boolean;
  onUpdate: (id: string, updates: Partial<Booking>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  checkQueryCode: (code: string, excludeId?: string) => Promise<boolean>;
  currentROE: { SGD: number; INR: number; THB: number; USD: number } | null;
  monthYear: string;
}

export function BookingsTable({
  bookings,
  isReadOnly,
  onUpdate,
  onDelete,
  checkQueryCode,
  currentROE,
  monthYear,
}: BookingsTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [deletingBooking, setDeletingBooking] = useState<Booking | null>(null);

  const filteredBookings = bookings.filter(
    (booking) =>
      booking.team_member_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.query_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatINR = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleUpdate = async (updatedBooking: Omit<Booking, 'id' | 'created_at'>) => {
    if (editingBooking) {
      await onUpdate(editingBooking.id, updatedBooking);
      setEditingBooking(null);
    }
  };

  const handleDelete = async () => {
    if (deletingBooking) {
      await onDelete(deletingBooking.id);
      setDeletingBooking(null);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <CardTitle>Bookings</CardTitle>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search bookings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full sm:w-64"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {filteredBookings.length === 0 ? (
          <p className="text-center text-gray-500 py-8">
            {searchTerm ? 'No bookings match your search' : 'No bookings found'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Team Member</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Query Code</TableHead>
                  <TableHead>SP (Original)</TableHead>
                  <TableHead>SP (INR)</TableHead>
                  <TableHead>Profit (Original)</TableHead>
                  <TableHead>Profit (INR)</TableHead>
                  <TableHead>Margin %</TableHead>
                  <TableHead>Remarks</TableHead>
                  {!isReadOnly && <TableHead className="text-right">Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell>
                      {new Date(booking.booking_date).toLocaleDateString('en-IN')}
                    </TableCell>
                    <TableCell className="font-medium">{booking.team_member_name}</TableCell>
                    <TableCell>{booking.destination}</TableCell>
                    <TableCell className="font-mono text-sm">{booking.query_code}</TableCell>
                    <TableCell>
                      {booking.sp_currency} {booking.sp_amount.toLocaleString()}
                    </TableCell>
                    <TableCell className="font-semibold text-blue-600">
                      {formatINR(booking.sp_inr_converted)}
                    </TableCell>
                    <TableCell>
                      {booking.profit_currency} {booking.profit_amount.toLocaleString()}
                    </TableCell>
                    <TableCell className="font-semibold text-green-600">
                      {formatINR(booking.profit_inr_converted)}
                    </TableCell>
                    <TableCell>{booking.profit_percentage.toFixed(2)}%</TableCell>
                    <TableCell className="max-w-xs truncate">{booking.remark || '-'}</TableCell>
                    {!isReadOnly && (
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setEditingBooking(booking)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeletingBooking(booking)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Edit Dialog */}
        <Dialog open={!!editingBooking} onOpenChange={() => setEditingBooking(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Booking</DialogTitle>
            </DialogHeader>
            {editingBooking && (
              <BookingForm
                onSubmit={handleUpdate}
                onCancel={() => setEditingBooking(null)}
                initialData={editingBooking}
                isEditing={true}
                checkQueryCode={checkQueryCode}
                currentROE={currentROE}
                monthYear={monthYear}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={!!deletingBooking} onOpenChange={() => setDeletingBooking(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="h-6 w-6" />
                Confirm Delete
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this booking? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            {deletingBooking && (
              <div className="bg-gray-50 p-4 rounded-lg my-4">
                <p><strong>Query Code:</strong> {deletingBooking.query_code}</p>
                <p><strong>Team Member:</strong> {deletingBooking.team_member_name}</p>
                <p><strong>Destination:</strong> {deletingBooking.destination}</p>
                <p><strong>SP:</strong> {formatINR(deletingBooking.sp_inr_converted)}</p>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeletingBooking(null)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDelete}>
                Delete Booking
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
