export interface ROESnapshot {
  SGD: number;
  INR: number;
  THB: number;
  USD: number;
}

export interface Booking {
  id: string;
  team_member_name: string;
  destination: string;
  query_code: string;
  sp_amount: number;
  sp_currency: 'SGD' | 'INR' | 'THB' | 'USD';
  sp_inr_converted: number;
  profit_amount: number;
  profit_currency: 'SGD' | 'INR' | 'THB' | 'USD';
  profit_inr_converted: number;
  profit_percentage: number;
  roe_snapshot: ROESnapshot;
  remark: string;
  booking_date: string;
  created_at: string;
  month_year: string;
}

export interface TeamMemberStats {
  name: string;
  totalGMV: number;
  totalProfit: number;
  bookingCount: number;
  avgProfitMargin: number;
}

export interface DashboardStats {
  totalGMV: number;
  totalProfit: number;
  totalBookings: number;
  avgProfitMargin: number;
}

export type CurrencyCode = 'SGD' | 'INR' | 'THB' | 'USD';

export const CURRENCIES: CurrencyCode[] = ['SGD', 'INR', 'THB', 'USD'];
