import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CURRENCIES } from '@/types';
import type { Booking, CurrencyCode, ROESnapshot } from '@/types';
import { roeService } from '@/services/roeService';

interface BookingFormProps {
  onSubmit: (booking: Omit<Booking, 'id' | 'created_at'>) => Promise<void>;
  onCancel?: () => void;
  initialData?: Partial<Booking>;
  isEditing?: boolean;
  checkQueryCode: (code: string, excludeId?: string) => Promise<boolean>;
  currentROE: ROESnapshot | null;
  monthYear: string;
}

export function BookingForm({ 
  onSubmit, 
  onCancel, 
  initialData, 
  isEditing = false,
  checkQueryCode,
  currentROE,
  monthYear
}: BookingFormProps) {
  const [formData, setFormData] = useState({
    team_member_name: initialData?.team_member_name || '',
    destination: initialData?.destination || '',
    query_code: initialData?.query_code || '',
    sp_amount: initialData?.sp_amount?.toString() || '',
    sp_currency: (initialData?.sp_currency as CurrencyCode) || 'SGD',
    profit_amount: initialData?.profit_amount?.toString() || '',
    profit_currency: (initialData?.profit_currency as CurrencyCode) || 'SGD',
    remark: initialData?.remark || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profitPercentage, setProfitPercentage] = useState(0);
  const [inrConversion, setInrConversion] = useState({ sp: 0, profit: 0 });

  // Calculate profit percentage and INR conversion
  useEffect(() => {
    const sp = parseFloat(formData.sp_amount) || 0;
    const profit = parseFloat(formData.profit_amount) || 0;
    
    if (sp > 0) {
      const percentage = roeService.calculateProfitPercentage(profit, sp);
      setProfitPercentage(percentage);
    }

    if (currentROE) {
      const spInr = roeService.convertToINR(sp, formData.sp_currency, currentROE);
      const profitInr = roeService.convertToINR(profit, formData.profit_currency, currentROE);
      setInrConversion({ sp: spInr, profit: profitInr });
    }
  }, [formData.sp_amount, formData.profit_amount, formData.sp_currency, formData.profit_currency, currentROE]);

  const validateForm = async (): Promise<boolean> => {
    const newErrors: Record<string, string> = {};

    if (!formData.team_member_name.trim()) {
      newErrors.team_member_name = 'Team member name is required';
    }

    if (!formData.destination.trim()) {
      newErrors.destination = 'Destination is required';
    }

    if (!formData.query_code.trim()) {
      newErrors.query_code = 'Query code is required';
    } else {
      // Check uniqueness
      const exists = await checkQueryCode(formData.query_code, initialData?.id);
      if (exists) {
        newErrors.query_code = 'Query code already exists';
      }
    }

    const sp = parseFloat(formData.sp_amount);
    if (isNaN(sp) || sp <= 0) {
      newErrors.sp_amount = 'Selling price must be greater than 0';
    }

    const profit = parseFloat(formData.profit_amount);
    if (isNaN(profit)) {
      newErrors.profit_amount = 'Profit is required';
    } else if (profit < 0) {
      newErrors.profit_amount = 'Profit cannot be negative';
    } else if (profit > sp) {
      newErrors.profit_amount = 'Profit cannot exceed selling price';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const isValid = await validateForm();
    if (!isValid) return;

    if (!currentROE) {
      setErrors({ submit: 'ROE rates not available. Please try again.' });
      return;
    }

    setIsSubmitting(true);

    try {
      const spAmount = parseFloat(formData.sp_amount);
      const profitAmount = parseFloat(formData.profit_amount);

      const booking: Omit<Booking, 'id' | 'created_at'> = {
        team_member_name: formData.team_member_name.trim(),
        destination: formData.destination.trim(),
        query_code: formData.query_code.trim().toUpperCase(),
        sp_amount: spAmount,
        sp_currency: formData.sp_currency,
        sp_inr_converted: roeService.convertToINR(spAmount, formData.sp_currency, currentROE),
        profit_amount: profitAmount,
        profit_currency: formData.profit_currency,
        profit_inr_converted: roeService.convertToINR(profitAmount, formData.profit_currency, currentROE),
        profit_percentage: profitPercentage,
        roe_snapshot: currentROE,
        remark: formData.remark.trim(),
        booking_date: new Date().toISOString(),
        month_year: monthYear,
      };

      await onSubmit(booking);
      
      // Reset form if not editing
      if (!isEditing) {
        setFormData({
          team_member_name: '',
          destination: '',
          query_code: '',
          sp_amount: '',
          sp_currency: 'SGD',
          profit_amount: '',
          profit_currency: 'SGD',
          remark: '',
        });
        setProfitPercentage(0);
        setInrConversion({ sp: 0, profit: 0 });
      }
    } catch (err) {
      setErrors({ submit: err instanceof Error ? err.message : 'Failed to save booking' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Booking' : 'Add New Booking'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Team Member Name */}
          <div className="space-y-2">
            <Label htmlFor="team_member_name">Team Member Name *</Label>
            <Input
              id="team_member_name"
              value={formData.team_member_name}
              onChange={(e) => handleChange('team_member_name', e.target.value)}
              placeholder="Enter team member name"
              className={errors.team_member_name ? 'border-red-500' : ''}
            />
            {errors.team_member_name && (
              <p className="text-sm text-red-500">{errors.team_member_name}</p>
            )}
          </div>

          {/* Destination */}
          <div className="space-y-2">
            <Label htmlFor="destination">Destination *</Label>
            <Input
              id="destination"
              value={formData.destination}
              onChange={(e) => handleChange('destination', e.target.value)}
              placeholder="Enter destination"
              className={errors.destination ? 'border-red-500' : ''}
            />
            {errors.destination && (
              <p className="text-sm text-red-500">{errors.destination}</p>
            )}
          </div>

          {/* Query Code */}
          <div className="space-y-2">
            <Label htmlFor="query_code">Query Code *</Label>
            <Input
              id="query_code"
              value={formData.query_code}
              onChange={(e) => handleChange('query_code', e.target.value)}
              placeholder="Enter unique query code"
              className={errors.query_code ? 'border-red-500' : ''}
              disabled={isEditing}
            />
            {errors.query_code && (
              <p className="text-sm text-red-500">{errors.query_code}</p>
            )}
          </div>

          {/* Selling Price */}
          <div className="space-y-2">
            <Label htmlFor="sp_amount">Selling Price (SP) *</Label>
            <div className="flex gap-2">
              <Input
                id="sp_amount"
                type="number"
                step="0.01"
                min="0"
                value={formData.sp_amount}
                onChange={(e) => handleChange('sp_amount', e.target.value)}
                placeholder="Enter selling price"
                className={`flex-1 ${errors.sp_amount ? 'border-red-500' : ''}`}
              />
              <Select
                value={formData.sp_currency}
                onValueChange={(value) => handleChange('sp_currency', value)}
              >
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((currency) => (
                    <SelectItem key={currency} value={currency}>
                      {currency}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {errors.sp_amount && (
              <p className="text-sm text-red-500">{errors.sp_amount}</p>
            )}
            {inrConversion.sp > 0 && (
              <p className="text-sm text-green-600">
                = ₹{inrConversion.sp.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </p>
            )}
          </div>

          {/* Profit */}
          <div className="space-y-2">
            <Label htmlFor="profit_amount">Profit *</Label>
            <div className="flex gap-2">
              <Input
                id="profit_amount"
                type="number"
                step="0.01"
                min="0"
                value={formData.profit_amount}
                onChange={(e) => handleChange('profit_amount', e.target.value)}
                placeholder="Enter profit amount"
                className={`flex-1 ${errors.profit_amount ? 'border-red-500' : ''}`}
              />
              <Select
                value={formData.profit_currency}
                onValueChange={(value) => handleChange('profit_currency', value)}
              >
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((currency) => (
                    <SelectItem key={currency} value={currency}>
                      {currency}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {errors.profit_amount && (
              <p className="text-sm text-red-500">{errors.profit_amount}</p>
            )}
            {inrConversion.profit > 0 && (
              <p className="text-sm text-green-600">
                = ₹{inrConversion.profit.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </p>
            )}
          </div>

          {/* Profit Percentage (Auto-calculated) */}
          <div className="space-y-2">
            <Label>Profit Percentage (Auto-calculated)</Label>
            <div className="p-3 bg-gray-100 rounded-md">
              <span className="text-lg font-semibold text-blue-600">
                {profitPercentage.toFixed(2)}%
              </span>
            </div>
          </div>

          {/* Remarks */}
          <div className="space-y-2">
            <Label htmlFor="remark">Remarks / Notes</Label>
            <Textarea
              id="remark"
              value={formData.remark}
              onChange={(e) => handleChange('remark', e.target.value)}
              placeholder="Enter any additional notes"
              rows={3}
            />
          </div>

          {/* Submit Error */}
          {errors.submit && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errors.submit}</AlertDescription>
            </Alert>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={isSubmitting || !currentROE}
              className="flex-1"
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? 'Update Booking' : 'Add Booking'}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>

          {!currentROE && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                ROE rates not available. Please wait or refresh the page.
              </AlertDescription>
            </Alert>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
