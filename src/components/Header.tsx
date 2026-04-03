import { Plane, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ROESnapshot } from '@/types';

interface HeaderProps {
  currentMonth: string;
  roe: ROESnapshot | null;
  roeLoading: boolean;
  onRefreshROE: () => void;
}

export function Header({ currentMonth, roe, roeLoading, onRefreshROE }: HeaderProps) {
  const formatMonthYear = (monthStr: string) => {
    const [year, month] = monthStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, 1);
    return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  };

  return (
    <header className="bg-white border-b shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Plane className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">TravClan</h1>
              <p className="text-xs text-gray-500">Quotes Dashboard</p>
            </div>
          </div>

          {/* Current Month */}
          <div className="hidden md:block text-center">
            <p className="text-sm text-gray-500">Current Month</p>
            <p className="text-lg font-semibold text-blue-600">
              {formatMonthYear(currentMonth)}
            </p>
          </div>

          {/* ROE Display */}
          <div className="flex items-center gap-4">
            {roe && (
              <div className="hidden sm:block text-right">
                <p className="text-xs text-gray-500">Current ROE Rates</p>
                <div className="flex gap-3 text-sm">
                  <span className="font-medium">SGD: {roe.SGD.toFixed(2)}</span>
                  <span className="font-medium">THB: {roe.THB.toFixed(2)}</span>
                  <span className="font-medium">USD: {roe.USD.toFixed(2)}</span>
                </div>
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={onRefreshROE}
              disabled={roeLoading}
              className="text-gray-500"
            >
              <RefreshCw className={`h-4 w-4 ${roeLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
