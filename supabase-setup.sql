-- TravClan Quotes Dashboard - Supabase Database Setup
-- Run this SQL in your Supabase SQL Editor

-- Create the bookings table
CREATE TABLE IF NOT EXISTS bookings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    team_member_name TEXT NOT NULL,
    destination TEXT NOT NULL,
    query_code TEXT NOT NULL UNIQUE,
    sp_amount DECIMAL(15, 2) NOT NULL,
    sp_currency TEXT NOT NULL CHECK (sp_currency IN ('SGD', 'INR', 'THB', 'USD')),
    sp_inr_converted DECIMAL(15, 2) NOT NULL,
    profit_amount DECIMAL(15, 2) NOT NULL,
    profit_currency TEXT NOT NULL CHECK (profit_currency IN ('SGD', 'INR', 'THB', 'USD')),
    profit_inr_converted DECIMAL(15, 2) NOT NULL,
    profit_percentage DECIMAL(5, 2) NOT NULL,
    roe_snapshot JSONB NOT NULL,
    remark TEXT,
    booking_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    month_year TEXT NOT NULL
);

-- Create index for faster queries by month
CREATE INDEX IF NOT EXISTS idx_bookings_month_year ON bookings(month_year);

-- Create index for team member queries
CREATE INDEX IF NOT EXISTS idx_bookings_team_member ON bookings(team_member_name);

-- Create index for query code lookups
CREATE INDEX IF NOT EXISTS idx_bookings_query_code ON bookings(query_code);

-- Enable Row Level Security
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations (for simple team access)
CREATE POLICY "Allow all operations" ON bookings
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- Create a view for monthly summaries
CREATE OR REPLACE VIEW monthly_summary AS
SELECT 
    month_year,
    COUNT(*) as total_bookings,
    SUM(sp_inr_converted) as total_gmv,
    SUM(profit_inr_converted) as total_profit,
    AVG(profit_percentage) as avg_profit_margin
FROM bookings
GROUP BY month_year
ORDER BY month_year DESC;

-- Create a view for team member performance
CREATE OR REPLACE VIEW team_member_performance AS
SELECT 
    team_member_name,
    month_year,
    COUNT(*) as booking_count,
    SUM(sp_inr_converted) as total_gmv,
    SUM(profit_inr_converted) as total_profit,
    AVG(profit_percentage) as avg_profit_margin
FROM bookings
GROUP BY team_member_name, month_year
ORDER BY month_year DESC, total_gmv DESC;
